namespace Physio

/// Engine wrapper for the patient's phone (home-exercise mode): the same
/// FormEngine scores the movement, driven frame-by-frame from patient.js.
module Home =
    open FormEngine

    type HomeStatus =
        { reps: int
          partials: int
          alerts: int
          inPosition: bool }

    let mutable private st = FormEngine.initial

    let reset () = st <- FormEngine.initial

    /// One frame: thresholds + measured angles in, current counts out.
    let step
        (inflection: float)
        (complete: float)
        (maxSpine: float)
        (holdSeconds: float)
        (angle: float)
        (spine: float)
        (timeMs: float)
        : HomeStatus =
        let t =
            { InflectionAngle = inflection
              CompleteAngle = complete
              MaxSpineDeviation = maxSpine
              HoldSeconds = holdSeconds }

        let s, _ =
            processFrame
                t
                st
                { JointAngle = angle
                  SpineDeviation = spine
                  TimeMs = timeMs }

        st <- s

        { reps = s.RepCount
          partials = s.PartialReps
          alerts = s.Violations.Length
          inPosition = angle <= inflection }
