namespace Physio

/// Repetition state machine and form validation over incoming pose frames.
module FormEngine =

    /// Per-exercise angle thresholds, all in degrees.
    type ExerciseThresholds =
        { InflectionAngle: float // joint must flex past this (e.g. below 90° in a squat)
          CompleteAngle: float // joint must extend back past this (e.g. above 170°) to close a rep
          MaxSpineDeviation: float // trunk lean beyond this registers a form violation
          HoldSeconds: float } // time the target position must be held for the rep to count (0 = no hold)

    /// Where the patient is inside the current repetition.
    type RepState =
        | Positioned // at (or returned to) the start position, ready to move
        | IncompleteMovement // mid-rep: left the start position, rep not yet closed
        | Completed // a full repetition was registered on this frame

    type ViolationCode =
        | SpineDeviation
        | PartialRange

    let violationCode =
        function
        | SpineDeviation -> "V-SPINE-01"
        | PartialRange -> "V-ROM-02"

    let violationText =
        function
        | SpineDeviation -> "Excessive forward lean detected"
        | PartialRange -> "Movement did not reach the target depth"

    /// One recorded violation with the session-relative time it occurred.
    type Violation = { Code: ViolationCode; AtMs: float }

    /// One processed camera/simulator frame.
    type Frame =
        { JointAngle: float
          SpineDeviation: float
          TimeMs: float }

    /// Events surfaced to the UI for a single processed frame.
    type FrameEvent =
        | RepCompleted
        | PartialRepDetected
        | HoldTooShort // reached the position but didn't hold it long enough
        | ViolationRegistered of ViolationCode

    type EngineState =
        { RepState: RepState
          RepCount: int
          PartialReps: int
          Violations: Violation list // newest first
          DeepestAngle: float // deepest flexion reached in the current attempt
          HeldMs: float // time spent in the target zone during the current attempt
          LastMs: float // frame time of the previous processed frame
          SpineEpisodeActive: bool } // debounce: one violation per continuous episode

    let initial =
        { RepState = Positioned
          RepCount = 0
          PartialReps = 0
          Violations = []
          DeepestAngle = 180.0
          HeldMs = 0.0
          LastMs = 0.0
          SpineEpisodeActive = false }

    /// How far below CompleteAngle the joint must travel before the patient is
    /// considered to have left the start position (a rep attempt has begun).
    let private engagementMargin = 20.0

    /// Hysteresis factor so a spine episode must clearly recover before a new
    /// violation can be registered.
    let private spineRecoveryFactor = 0.8

    let processFrame
        (t: ExerciseThresholds)
        (state: EngineState)
        (frame: Frame)
        : EngineState * FrameEvent list =

        let mutable events: FrameEvent list = []

        // ---- Spine / posture validation, debounced per episode ----
        let s =
            if frame.SpineDeviation > t.MaxSpineDeviation then
                if state.SpineEpisodeActive then
                    state
                else
                    events <- ViolationRegistered SpineDeviation :: events
                    { state with
                        SpineEpisodeActive = true
                        Violations =
                            { Code = SpineDeviation; AtMs = frame.TimeMs } :: state.Violations }
            elif frame.SpineDeviation < t.MaxSpineDeviation * spineRecoveryFactor then
                { state with SpineEpisodeActive = false }
            else
                state

        // ---- Repetition state machine ----
        let engagement = t.CompleteAngle - engagementMargin
        let angle = frame.JointAngle

        // Time in the target zone (at/past the inflection angle) for hold checks.
        let dt = min 250.0 (max 0.0 (frame.TimeMs - s.LastMs))

        let next =
            match s.RepState with
            | Positioned when angle < engagement ->
                { s with
                    RepState = IncompleteMovement
                    DeepestAngle = angle
                    HeldMs = 0.0 }
            | Positioned -> s
            | IncompleteMovement when angle >= t.CompleteAngle ->
                if s.DeepestAngle > t.InflectionAngle then
                    events <- PartialRepDetected :: events

                    { s with
                        RepState = Positioned
                        PartialReps = s.PartialReps + 1
                        DeepestAngle = 180.0 }
                elif s.HeldMs < t.HoldSeconds * 1000.0 then
                    events <- HoldTooShort :: events

                    { s with
                        RepState = Positioned
                        PartialReps = s.PartialReps + 1
                        DeepestAngle = 180.0 }
                else
                    events <- RepCompleted :: events

                    { s with
                        RepState = Completed
                        RepCount = s.RepCount + 1
                        DeepestAngle = 180.0 }
            | IncompleteMovement ->
                { s with
                    DeepestAngle = min s.DeepestAngle angle
                    HeldMs = (if angle <= t.InflectionAngle then s.HeldMs + dt else s.HeldMs) }
            | Completed when angle < engagement ->
                { s with
                    RepState = IncompleteMovement
                    DeepestAngle = angle
                    HeldMs = 0.0 }
            | Completed -> { s with RepState = Positioned }

        { next with LastMs = frame.TimeMs }, List.rev events
