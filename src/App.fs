namespace Physio

/// The therapist's traffic-light dashboard: Elmish State, Msg, init, update, view.
/// Plain language for non-technical users; technical numbers live in a
/// collapsible "More detail" drawer. Sessions and SOAP notes are stored on the
/// therapist's computer (localStorage) — nothing leaves the machine except
/// optional AI drafting via the therapist's own Gemini API key.
module App =
    open Elmish
    open Fable.Core
    open Fable.Core.JsInterop
    open Feliz
    open PoseMath
    open FormEngine
    open Exercises
    open Simulator

    // ------------------------------------------------------------------
    // State
    // ------------------------------------------------------------------

    type ClinicalStatus =
        | Green
        | Yellow
        | Red

    type Source =
        | Simulated of SimMode
        | LiveCamera
        | RemoteCamera // the patient's phone, connected through a shared link

    /// One finished session as stored on this computer.
    type SavedSession =
        { date: string
          patient: string
          exercise: string
          reps: int
          partials: int
          violations: int
          rom: string
          deepest: float
          pain: int
          duration: string
          note: string }

    type Model =
        { Exercise: Exercise
          Engine: EngineState
          Source: Source
          Running: bool
          SimTime: float // seconds, simulator clock
          SessionMs: float // ms, session clock
          LastTickWallMs: float // wall-clock time of the previous tick
          CurrentAngle: float
          CurrentSpine: float
          CurrentHip: float
          PrevAngle: float
          LastMovementMs: float // session time of the last significant movement
          MinAngle: float // session range of motion
          MaxAngle: float
          History: float list // newest-first angle trace for the chart
          RepTimestamps: float list // session time of each completed rep, newest first
          LastAttemptPartial: bool
          CurrentSet: int
          DoneReps: int // reps banked from completed sets
          Resting: bool
          RestMsLeft: float
          Side: string // "auto" | "left" | "right" tracked body side
          PatientName: string
          SoapS: string
          SoapOExtra: string // therapist's own objective findings
          SoapA: string
          SoapP: string
          PainLevel: int
          PastSessions: SavedSession list
          ShowSummary: bool
          VoiceOn: bool
          Calibrating: bool
          CalMsLeft: float
          CalMin: float
          CustomTarget: float option // per-patient calibrated target depth
          GeminiKey: string
          KeyDraft: string
          GeminiBusy: bool
          GeminiError: string option
          CameraStarting: bool
          CameraStop: (unit -> unit) option
          CameraError: string option
          RoomId: string // current patient-invite code
          RemoteStatus: string } // "waiting" | "connected" | "disconnected" | ""

    type Msg =
        | Tick
        | CameraSample of Landmark[]
        | CameraReady of (unit -> unit)
        | CameraFailed of string
        | StartCamera
        | SelectExercise of string
        | SetSource of Source
        | Start
        | Pause
        | Reset
        | SetPatientName of string
        | SetSoapS of string
        | SetSoapOExtra of string
        | SetSoapA of string
        | SetSoapP of string
        | SetPain of int
        | SaveSession
        | CloseSummary
        | CopySoap
        | DownloadSoap
        | ExportCsv
        | SetRemoteStatus of string
        | CopyPatientLink
        | SetSide of string
        | CopyHomeLink
        | PrintReport
        | BackupData
        | RestoreData
        | RestoredData of string
        | ToggleVoice
        | CalibrateStart
        | ClearTarget
        | SetKeyDraft of string
        | SaveGeminiKey
        | ClearGeminiKey
        | DraftWithAi
        | AiDrafted of string * string
        | AiFailed of string

    /// Interval between clock ticks, in ms (~15 fps).
    let private tickMs = 66.0

    /// Longest step the clocks may advance per tick. Keeps the session sane
    /// when the browser throttles timers in a hidden tab.
    let private maxStepMs = 250.0

    [<Emit("Date.now()")>]
    let private nowMs () : float = jsNative

    /// Starts the "how it should look" coach animation (demo.js, rAF-driven,
    /// rendered from the same compiled F# engine that scores the patient).
    [<Import("startDemo", "./demo.js")>]
    let private startDemo (canvasId: string) : unit = jsNative

    /// Tells the coach animation which exercise to demonstrate.
    [<Import("setDemoExercise", "./demo.js")>]
    let private setDemoExercise (id: string) (inflection: float) (complete: float) : unit = jsNative

    let private syncDemo (ex: Exercise) =
        setDemoExercise ex.Id ex.Thresholds.InflectionAngle ex.Thresholds.CompleteAngle

    // ------------------------------------------------------------------
    // Stored data (localStorage, this computer only)
    // ------------------------------------------------------------------

    let private storageKey = "kinetrack-sessions"
    let private geminiKeyStorage = "kinetrack-gemini-key"

    let private loadSessions () : SavedSession list =
        let raw = Report.storageGet storageKey

        if isNull raw || raw = "" then
            []
        else
            try
                Report.parseJson raw |> unbox<SavedSession[]> |> Array.toList
            with _ ->
                []

    let private saveSessions (sessions: SavedSession list) =
        Report.storageSet storageKey (Report.toJson (List.toArray sessions))

    let private loadGeminiKey () =
        let k = Report.storageGet geminiKeyStorage
        if isNull k then "" else k

    // ------------------------------------------------------------------
    // Init
    // ------------------------------------------------------------------

    let private freshMetrics (model: Model) =
        { model with
            Engine = FormEngine.initial
            SimTime = 0.0
            SessionMs = 0.0
            LastTickWallMs = 0.0
            CurrentAngle = 176.0
            CurrentSpine = 6.0
            CurrentHip = 170.0
            PrevAngle = 176.0
            LastMovementMs = 0.0
            MinAngle = 180.0
            MaxAngle = 0.0
            History = []
            RepTimestamps = []
            LastAttemptPartial = false
            CurrentSet = 1
            DoneReps = 0
            Resting = false
            RestMsLeft = 0.0
            ShowSummary = false
            Calibrating = false
            CalMsLeft = 0.0
            CalMin = 180.0 }

    let init () =
        let model =
            { Exercise = Exercises.squat
              Engine = FormEngine.initial
              Source = LiveCamera
              Running = false
              SimTime = 0.0
              SessionMs = 0.0
              LastTickWallMs = 0.0
              CurrentAngle = 176.0
              CurrentSpine = 6.0
              CurrentHip = 170.0
              PrevAngle = 176.0
              LastMovementMs = 0.0
              MinAngle = 180.0
              MaxAngle = 0.0
              History = []
              RepTimestamps = []
              LastAttemptPartial = false
              CurrentSet = 1
              DoneReps = 0
              Resting = false
              RestMsLeft = 0.0
              Side = "auto"
              PatientName = ""
              SoapS = ""
              SoapOExtra = ""
              SoapA = ""
              SoapP = ""
              PainLevel = 0
              PastSessions = loadSessions ()
              ShowSummary = false
              VoiceOn = true
              Calibrating = false
              CalMsLeft = 0.0
              CalMin = 180.0
              CustomTarget = None
              GeminiKey = loadGeminiKey ()
              KeyDraft = ""
              GeminiBusy = false
              GeminiError = None
              CameraStarting = false
              CameraStop = None
              CameraError = None
              RoomId = ""
              RemoteStatus = "" }

        model,
        Cmd.ofEffect (fun dispatch ->
            Browser.Dom.window.setInterval ((fun () -> dispatch Tick), int tickMs)
            |> ignore

            syncDemo model.Exercise
            startDemo "demo-canvas")

    // ------------------------------------------------------------------
    // Clinical status derivation (plain language)
    // ------------------------------------------------------------------

    type StatusInfo =
        { Status: ClinicalStatus
          Headline: string
          Advice: string option }

    let statusName =
        function
        | Green -> "GREEN"
        | Yellow -> "YELLOW"
        | Red -> "RED"

    let statusClass =
        function
        | Green -> "green"
        | Yellow -> "yellow"
        | Red -> "red"

    /// Exercise thresholds with the per-patient calibrated target applied.
    let activeThresholds (m: Model) =
        let t = m.Exercise.Thresholds

        match m.CustomTarget with
        | Some a -> { t with InflectionAngle = a }
        | None -> t

    let deriveStatus (m: Model) : StatusInfo =
        let violations = m.Engine.Violations.Length
        let idleMs = m.SessionMs - m.LastMovementMs

        if m.Resting then
            { Status = Green
              Headline = "Rest break"
              Advice = Some "Let the patient recover — the next set starts automatically." }
        elif not m.Running && m.SessionMs <= 0.0 then
            { Status = Red
              Headline = "Ready to begin"
              Advice =
                Some
                    "Turn on the camera so you can see the patient, then press the green Start button." }
        elif violations >= 2 then
            { Status = Red
              Headline = "Stop and correct the posture"
              Advice =
                Some
                    "Warning: The patient keeps leaning too far forward. Pause the set and help them stand tall — chest up, back straight. Make the exercise easier if needed." }
        elif m.Running && m.SessionMs > 6000.0 && idleMs > 8000.0 then
            { Status = Red
              Headline = "No movement seen"
              Advice =
                Some
                    "The patient has stopped moving. Check they are okay, and check the camera can still see their whole body." }
        elif violations = 1 then
            { Status = Yellow
              Headline = "Posture warning"
              Advice =
                Some
                    "Warning: Excessive forward lean detected on the last movement. Remind the patient: chest up, back straight." }
        elif m.LastAttemptPartial then
            { Status = Yellow
              Headline = "Repetition didn't count"
              Advice =
                Some
                    "The last movement didn't count — either not deep enough, or the position wasn't held long enough. Ask if anything hurts, or make today's target easier." }
        else
            { Status = Green
              Headline =
                (if m.Engine.RepCount > 0 then
                     "Moving well — keep going"
                 else
                     "Watching the movement…")
              Advice = None }

    // ------------------------------------------------------------------
    // Derived metrics
    // ------------------------------------------------------------------

    let private fmtMs (ms: float) =
        let total = int (ms / 1000.0)
        sprintf "%02d:%02d" (total / 60) (total % 60)

    /// Average seconds per completed repetition, when at least two reps exist.
    let private repTempo (m: Model) : float option =
        let ts = List.rev m.RepTimestamps

        if List.length ts < 2 then
            None
        else
            ts
            |> List.pairwise
            |> List.map (fun (a, b) -> b - a)
            |> List.average
            |> fun avg -> Some(avg / 1000.0)

    let private totalReps (m: Model) = m.DoneReps + m.Engine.RepCount

    let private romText (m: Model) =
        if m.MaxAngle < m.MinAngle then
            "—"
        else
            sprintf "%.0f° – %.0f°" m.MinAngle m.MaxAngle

    let private stamp () =
        System.DateTime.Now.ToString("yyyy-MM-dd-HHmm")

    // ------------------------------------------------------------------
    // SOAP note
    // ------------------------------------------------------------------

    /// The Objective section, written automatically from what the camera measured.
    let private buildObjective (m: Model) =
        let pace =
            match repTempo m with
            | Some s -> sprintf "about %.0f seconds per repetition" s
            | None -> "not enough repetitions to measure"

        let target =
            match m.CustomTarget with
            | Some a -> sprintf " Calibrated per-patient target depth: %.0f°." a
            | None -> ""

        sprintf
            "%s: %d repetitions total (set %d of %d, target %d per set), %d attempt(s) too shallow or not held long enough. Joint range of motion %s. Pace %s. Forward-lean posture alerts: %d. Active session time %s.%s Measured by camera-based movement tracking."
            m.Exercise.Name
            (totalReps m)
            m.CurrentSet
            m.Exercise.Sets
            m.Exercise.TargetReps
            m.Engine.PartialReps
            (romText m)
            pace
            m.Engine.Violations.Length
            (fmtMs m.SessionMs)
            target

    let private assessSuggestion (info: StatusInfo) =
        match info.Status with
        | Green -> "e.g. Good movement quality through full range; ready to progress."
        | Yellow -> "e.g. Range or posture limited today — check pain and fatigue before progressing."
        | Red -> "e.g. Form breaks down — reduce difficulty and re-teach the movement."

    let private soapText (m: Model) =
        let name =
            if m.PatientName.Trim() = "" then "—" else m.PatientName.Trim()

        let orNone (s: string) =
            if s.Trim() = "" then "(none recorded)" else s.Trim()

        String.concat
            "\n"
            [ "SOAP NOTE — KineTrack"
              sprintf "Patient: %s" name
              sprintf "Date: %s" (System.DateTime.Now.ToString("yyyy-MM-dd HH:mm"))
              sprintf "Exercise: %s" m.Exercise.Name
              ""
              "S — Subjective"
              sprintf "Pain reported: %d/10" m.PainLevel
              orNone m.SoapS
              ""
              "O — Objective (measured by camera)"
              buildObjective m
              (if m.SoapOExtra.Trim() = "" then
                   ""
               else
                   "Therapist's findings: " + m.SoapOExtra.Trim())
              ""
              "A — Assessment"
              orNone m.SoapA
              ""
              "P — Plan"
              orNone m.SoapP ]

    /// Prompt for the Gemini draft: session data plus recent history.
    let private aiPayload (m: Model) =
        let name = m.PatientName.Trim()

        let history =
            m.PastSessions
            |> List.filter (fun s -> name <> "" && s.patient.ToLower() = name.ToLower())
            |> List.truncate 4
            |> List.map (fun s ->
                sprintf
                    "- %s: %s, %d reps (%d too shallow), %d posture alerts, pain %d/10"
                    s.date
                    s.exercise
                    s.reps
                    s.partials
                    s.violations
                    s.pain)

        String.concat
            "\n"
            [ "You are assisting a licensed physiotherapist with a SOAP note. From the measured data below, draft a concise professional Assessment (2-3 sentences) and Plan (2-3 sentences with concrete next-session parameters). Use cautious clinical language, do not invent findings beyond the data, and do not diagnose. Return JSON with keys \"assessment\" and \"plan\"."
              ""
              sprintf "Patient: %s" (if name = "" then "unnamed" else name)
              sprintf "Subjective: pain %d/10. %s" m.PainLevel (m.SoapS.Trim())
              sprintf "Objective (camera-measured): %s" (buildObjective m)
              (if m.SoapOExtra.Trim() = "" then
                   ""
               else
                   "Therapist's own findings: " + m.SoapOExtra.Trim())
              (if history.IsEmpty then
                   ""
               else
                   "Previous sessions:\n" + String.concat "\n" history) ]

    let private csvEscape (s: string) =
        "\"" + s.Replace("\"", "\"\"") + "\""

    let private exportCsv (m: Model) =
        let info = deriveStatus m
        let t = activeThresholds m

        let header =
            [ "Metric,Value"
              sprintf "Date,%s" (System.DateTime.Now.ToString("yyyy-MM-dd HH:mm"))
              sprintf "Patient,%s" (csvEscape m.PatientName)
              sprintf "Exercise,%s" (csvEscape m.Exercise.Name)
              sprintf "Session duration,%s" (fmtMs m.SessionMs)
              sprintf "Repetitions,%d" m.Engine.RepCount
              sprintf "Target repetitions,%d" m.Exercise.TargetReps
              sprintf "Movements that were too shallow,%d" m.Engine.PartialReps
              sprintf "Posture alerts,%d" m.Engine.Violations.Length
              sprintf "Range of motion,%s" (csvEscape (romText m))
              sprintf "Target depth (inflection angle),%.0f" t.InflectionAngle
              sprintf "Full extension (complete angle),%.0f" t.CompleteAngle
              sprintf "Max trunk lean,%.0f" t.MaxSpineDeviation
              (match repTempo m with
               | Some s -> sprintf "Average seconds per rep,%.1f" s
               | None -> "Average seconds per rep,—")
              sprintf "Reported pain level,%d/10" m.PainLevel
              sprintf "Clinical status,%s" (statusName info.Status)
              ""
              "Alert time,Code,Description" ]

        let rows =
            m.Engine.Violations
            |> List.rev
            |> List.map (fun v ->
                sprintf "%s,%s,%s" (fmtMs v.AtMs) (violationCode v.Code) (csvEscape (violationText v.Code)))

        Report.saveText
            (sprintf "kinetrack-%s-%s.csv" m.Exercise.Id (stamp ()))
            "text/csv"
            (String.concat "\n" (header @ rows))

    // ------------------------------------------------------------------
    // Update
    // ------------------------------------------------------------------

    let private isCameraSource =
        function
        | LiveCamera
        | RemoteCamera -> true
        | Simulated _ -> false

    let private skeletonTone (m: Model) (spine: float) =
        if isCameraSource m.Source then
            Camera.setSkeletonTone (
                if spine > (activeThresholds m).MaxSpineDeviation then "bad" else "ok"
            )

    /// Angle of the joint this exercise scores.
    let private scoredAngle (ex: Exercise) (pose: PoseSample) =
        match ex.Joint with
        | TrackedJoint.Knee -> jointAngle pose.Hip pose.Knee pose.Ankle
        | TrackedJoint.Hip -> jointAngle pose.Shoulder pose.Hip pose.Knee

    /// Push one pose sample through the kinematic pipeline and the rep engine.
    let private applySample (pose: PoseSample) (model: Model) : Model =
        let angle = scoredAngle model.Exercise pose
        let spine = trunkDeviation pose.Shoulder pose.Hip
        let hip = jointAngle pose.Shoulder pose.Hip pose.Knee

        skeletonTone model spine

        let frame =
            { JointAngle = angle
              SpineDeviation = spine
              TimeMs = model.SessionMs }

        let engine, events = processFrame (activeThresholds model) model.Engine frame

        // Spoken coaching, so the therapist can watch the patient, not the screen.
        if model.VoiceOn && not model.Calibrating then
            for ev in events do
                match ev with
                | RepCompleted ->
                    if engine.RepCount = model.Exercise.TargetReps then
                        Report.speak (sprintf "%d. Set done — great work!" engine.RepCount)
                    else
                        Report.speak (string engine.RepCount)
                | PartialRepDetected -> Report.speak "Go a little deeper."
                | HoldTooShort -> Report.speak "Hold it a little longer."
                | ViolationRegistered _ -> Report.speak "Watch the back. Chest up."

        let moved = abs (angle - model.PrevAngle) > 0.4

        let m =
            { model with
                Engine = engine
                CurrentAngle = angle
                CurrentSpine = spine
                CurrentHip = hip
                PrevAngle = angle
                LastMovementMs = (if moved then model.SessionMs else model.LastMovementMs)
                MinAngle = min model.MinAngle angle
                MaxAngle = max model.MaxAngle angle
                History = angle :: model.History |> List.truncate 160 }

        let folded =
            (m, events)
            ||> List.fold (fun acc ev ->
                match ev with
                | RepCompleted ->
                    { acc with
                        RepTimestamps = acc.SessionMs :: acc.RepTimestamps
                        LastAttemptPartial = false }
                | PartialRepDetected
                | HoldTooShort -> { acc with LastAttemptPartial = true }
                | ViolationRegistered _ -> acc)

        // Set finished? Bank the reps and start the automatic rest break.
        if folded.Engine.RepCount >= folded.Exercise.TargetReps
           && folded.CurrentSet < folded.Exercise.Sets then
            { folded with
                Resting = true
                RestMsLeft = float folded.Exercise.RestSeconds * 1000.0
                DoneReps = folded.DoneReps + folded.Engine.RepCount
                Engine = FormEngine.initial }
        else
            folded

    let update (msg: Msg) (model: Model) : Model * Cmd<Msg> =
        match msg with
        | Tick ->
            if not model.Running then
                model, Cmd.none
            else
                let now = nowMs ()
                let dt = min maxStepMs (max 0.0 (now - model.LastTickWallMs))

                let m =
                    { model with
                        SessionMs = model.SessionMs + dt
                        LastTickWallMs = now }

                // Automatic rest between sets: count down, then resume.
                let m =
                    if m.Resting then
                        let left = m.RestMsLeft - dt

                        if left <= 0.0 then
                            if m.VoiceOn then Report.speak "Rest over. Next set — go!"

                            { m with
                                Resting = false
                                RestMsLeft = 0.0
                                CurrentSet = m.CurrentSet + 1
                                // fresh idle clock so the rest itself never
                                // triggers a false "no movement" alert
                                LastMovementMs = m.SessionMs }
                        else
                            { m with RestMsLeft = left }
                    else
                        m

                let m =
                    if m.Resting then
                        m
                    else
                        match m.Source with
                        | Simulated mode ->
                            let m = { m with SimTime = m.SimTime + dt / 1000.0 }
                            applySample (Simulator.sample mode m.SimTime) m
                        | LiveCamera
                        | RemoteCamera -> m

                if m.Calibrating then
                    let m =
                        { m with
                            CalMsLeft = m.CalMsLeft - dt
                            CalMin = min m.CalMin m.CurrentAngle }

                    if m.CalMsLeft <= 0.0 then
                        let target = max 60.0 (min 140.0 (m.CalMin + 8.0))

                        if m.VoiceOn then
                            Report.speak (sprintf "Target set to %.0f degrees." target)

                        freshMetrics
                            { m with
                                CustomTarget = Some target
                                Running = false },
                        Cmd.none
                    else
                        m, Cmd.none
                else
                    m, Cmd.none

        | CameraSample lms ->
            if not (isCameraSource model.Source) then
                model, Cmd.none
            else
                match Camera.toSampleSide model.Side lms with
                | None -> model, Cmd.none
                | Some pose when model.Running && not model.Resting -> applySample pose model, Cmd.none
                | Some pose ->
                    // Not started yet: show live posture without counting anything.
                    let angle = scoredAngle model.Exercise pose
                    let spine = trunkDeviation pose.Shoulder pose.Hip
                    let hip = jointAngle pose.Shoulder pose.Hip pose.Knee
                    skeletonTone model spine

                    { model with
                        CurrentAngle = angle
                        CurrentSpine = spine
                        CurrentHip = hip
                        PrevAngle = angle },
                    Cmd.none

        | StartCamera ->
            { model with
                CameraStarting = true
                CameraError = None },
            Cmd.ofEffect (fun dispatch ->
                Camera.startPose
                    "cam-slot"
                    (fun lms -> dispatch (CameraSample lms))
                    (fun stop -> dispatch (CameraReady stop))
                    (fun err -> dispatch (CameraFailed err)))

        | CameraReady stop ->
            if isCameraSource model.Source then
                { model with
                    CameraStop = Some stop
                    CameraStarting = false },
                Cmd.none
            else
                stop ()
                { model with CameraStarting = false }, Cmd.none

        | CameraFailed err ->
            { model with
                CameraStarting = false
                CameraStop = None
                CameraError = Some err },
            Cmd.none

        | SelectExercise id ->
            match Exercises.all |> List.tryFind (fun e -> e.Id = id) with
            | Some ex ->
                syncDemo ex

                freshMetrics
                    { model with
                        Exercise = ex
                        Running = false
                        CustomTarget = None },
                Cmd.none
            | None -> model, Cmd.none

        | SetSource src ->
            // Re-selecting the patient link restarts the invite; everything
            // else ignores a same-source click.
            if src = model.Source && src <> RemoteCamera then
                model, Cmd.none
            else
                // Leaving local-camera mode (or restarting remote) releases the source.
                if src <> LiveCamera || model.Source <> LiveCamera then
                    model.CameraStop |> Option.iter (fun stop -> stop ())

                let keepLocal = src = LiveCamera && model.Source = LiveCamera

                let m =
                    { model with
                        Source = src
                        CameraStop = (if keepLocal then model.CameraStop else None)
                        CameraStarting = false
                        CameraError = None
                        RemoteStatus = "" }

                match src with
                | RemoteCamera ->
                    let room = Camera.newRoomId ()

                    { m with RoomId = room },
                    Cmd.ofEffect (fun dispatch ->
                        Camera.startRemotePose
                            "cam-slot"
                            room
                            (Camera.patientLink room)
                            (fun lms -> dispatch (CameraSample lms))
                            (fun stop -> dispatch (CameraReady stop))
                            (fun err -> dispatch (CameraFailed err))
                            (fun status -> dispatch (SetRemoteStatus status)))
                | _ -> m, Cmd.none

        | Start ->
            { model with
                Running = true
                LastMovementMs = model.SessionMs
                LastTickWallMs = nowMs () },
            Cmd.none

        | Pause -> { model with Running = false }, Cmd.none

        | Reset ->
            freshMetrics
                { model with
                    Running = false
                    SoapS = ""
                    SoapOExtra = ""
                    SoapA = ""
                    SoapP = ""
                    PainLevel = 0 },
            Cmd.none

        | SetPatientName name -> { model with PatientName = name }, Cmd.none

        | SetSoapS text -> { model with SoapS = text }, Cmd.none
        | SetSoapOExtra text -> { model with SoapOExtra = text }, Cmd.none
        | SetSoapA text -> { model with SoapA = text }, Cmd.none
        | SetSoapP text -> { model with SoapP = text }, Cmd.none

        | SetPain level -> { model with PainLevel = level }, Cmd.none

        | SaveSession ->
            let session =
                { date = System.DateTime.Now.ToString("yyyy-MM-dd HH:mm")
                  patient = model.PatientName.Trim()
                  exercise = model.Exercise.Name
                  reps = totalReps model
                  partials = model.Engine.PartialReps
                  violations = model.Engine.Violations.Length
                  rom = romText model
                  deepest = (if model.MaxAngle < model.MinAngle then nan else model.MinAngle)
                  pain = model.PainLevel
                  duration = fmtMs model.SessionMs
                  note = soapText model }

            let sessions = session :: model.PastSessions |> List.truncate 200
            saveSessions sessions

            { model with
                PastSessions = sessions
                Running = false
                ShowSummary = true },
            Cmd.none

        | CloseSummary -> { model with ShowSummary = false }, Cmd.none

        | CopySoap -> model, Cmd.ofEffect (fun _ -> Report.clipboardWrite (soapText model))

        | DownloadSoap ->
            model,
            Cmd.ofEffect (fun _ ->
                Report.saveText
                    (sprintf "soap-note-%s.txt" (stamp ()))
                    "text/plain"
                    (soapText model))

        | ExportCsv -> model, Cmd.ofEffect (fun _ -> exportCsv model)

        | SetRemoteStatus status -> { model with RemoteStatus = status }, Cmd.none

        | CopyPatientLink ->
            model,
            Cmd.ofEffect (fun _ -> Report.clipboardWrite (Camera.patientLink model.RoomId))

        | SetSide side -> { model with Side = side }, Cmd.none

        | CopyHomeLink ->
            let t = activeThresholds model
            let joint = (match model.Exercise.Joint with TrackedJoint.Hip -> "hip" | _ -> "knee")

            model,
            Cmd.ofEffect (fun _ ->
                Report.clipboardWrite (
                    Camera.homeLink
                        model.Exercise.Name
                        joint
                        t.InflectionAngle
                        t.CompleteAngle
                        t.MaxSpineDeviation
                        t.HoldSeconds
                        model.Exercise.TargetReps
                ))

        | PrintReport -> model, Cmd.ofEffect (fun _ -> Report.printPage ())

        | BackupData ->
            model,
            Cmd.ofEffect (fun _ ->
                let raw = Report.storageGet storageKey

                Report.saveText
                    (sprintf "kinetrack-backup-%s.json" (stamp ()))
                    "application/json"
                    (if isNull raw || raw = "" then "[]" else raw))

        | RestoreData ->
            model,
            Cmd.ofEffect (fun dispatch -> Report.pickTextFile (fun text -> dispatch (RestoredData text)))

        | RestoredData text ->
            try
                let sessions =
                    Report.parseJson text
                    |> unbox<SavedSession[]>
                    |> Array.toList
                    // Accept only entries that look like real session records.
                    |> List.filter (fun s ->
                        jsTypeof (box s.date) = "string"
                        && jsTypeof (box s.reps) = "number"
                        && jsTypeof (box s.patient) = "string")

                if sessions.IsEmpty then
                    model, Cmd.none
                else
                    Report.storageSet storageKey (Report.toJson (List.toArray sessions))
                    { model with PastSessions = sessions }, Cmd.none
            with _ ->
                model, Cmd.none

        | ToggleVoice -> { model with VoiceOn = not model.VoiceOn }, Cmd.none

        | CalibrateStart ->
            if model.VoiceOn then
                Report.speak "Calibration. Ask the patient to bend as deep as comfortable, three times."

            { freshMetrics model with
                Calibrating = true
                CalMsLeft = 12000.0
                CalMin = 180.0
                Running = true
                LastTickWallMs = nowMs () },
            Cmd.none

        | ClearTarget -> { model with CustomTarget = None }, Cmd.none

        | SetKeyDraft text -> { model with KeyDraft = text }, Cmd.none

        | SaveGeminiKey ->
            let key = model.KeyDraft.Trim()
            Report.storageSet geminiKeyStorage key

            { model with
                GeminiKey = key
                KeyDraft = ""
                GeminiError = None },
            Cmd.none

        | ClearGeminiKey ->
            Report.storageSet geminiKeyStorage ""

            { model with
                GeminiKey = ""
                KeyDraft = "" },
            Cmd.none

        | DraftWithAi ->
            { model with
                GeminiBusy = true
                GeminiError = None },
            Cmd.ofEffect (fun dispatch ->
                Ai.draftSoap
                    (model.GeminiKey.Trim())
                    (aiPayload model)
                    (System.Action<string, string>(fun a p -> dispatch (AiDrafted(a, p))))
                    (System.Action<string>(fun e -> dispatch (AiFailed e))))

        | AiDrafted (assessment, plan) ->
            { model with
                SoapA = assessment
                SoapP = plan
                GeminiBusy = false },
            Cmd.none

        | AiFailed err ->
            { model with
                GeminiBusy = false
                GeminiError = Some err },
            Cmd.none

    // ------------------------------------------------------------------
    // View helpers
    // ------------------------------------------------------------------

    let private sourceId =
        function
        | Simulated GoodForm -> "demo-good"
        | Simulated ShallowDepth -> "demo-shallow"
        | Simulated ForwardLean -> "demo-lean"
        | LiveCamera -> "camera"
        | RemoteCamera -> "remote"

    let private sourceFromId =
        function
        | "demo-shallow" -> Simulated ShallowDepth
        | "demo-lean" -> Simulated ForwardLean
        | "camera" -> LiveCamera
        | "remote" -> RemoteCamera
        | _ -> Simulated GoodForm

    let private card (extraClass: string) (title: string) (children: ReactElement list) =
        Html.div [
            prop.className ("card " + extraClass)
            prop.children (Html.div [ prop.className "card-title"; prop.text title ] :: children)
        ]

    let private knownPatients (m: Model) =
        m.PastSessions
        |> List.map (fun s -> s.patient)
        |> List.filter (fun p -> p <> "")
        |> List.distinct
        |> List.truncate 25

    // ------------------------------------------------------------------
    // View
    // ------------------------------------------------------------------

    let private setupCard (m: Model) (dispatch: Msg -> unit) =
        Html.div [
            prop.className "card setup-card"
            prop.children [
                Html.div [
                    prop.className "step"
                    prop.children [
                        Html.span [ prop.className "step-label"; prop.text "Patient" ]
                        Html.input [
                            prop.className "select"
                            prop.type'.text
                            prop.placeholder "Patient name"
                            prop.custom ("list", "patient-list")
                            prop.value m.PatientName
                            prop.onChange (fun (text: string) -> dispatch (SetPatientName text))
                        ]
                        Html.datalist [
                            prop.id "patient-list"
                            prop.children (
                                knownPatients m
                                |> List.map (fun name -> Html.option [ prop.key name; prop.value name ])
                            )
                        ]
                    ]
                ]
                Html.div [
                    prop.className "step"
                    prop.children [
                        Html.span [ prop.className "step-label"; prop.text "Exercise" ]
                        Html.select [
                            prop.className "select"
                            prop.value m.Exercise.Id
                            prop.onChange (fun (id: string) -> dispatch (SelectExercise id))
                            prop.children (
                                Exercises.all
                                |> List.map (fun e ->
                                    Html.option [ prop.key e.Id; prop.value e.Id; prop.text e.Name ])
                            )
                        ]
                    ]
                ]
                Html.div [
                    prop.className "step"
                    prop.children [
                        Html.span [ prop.className "step-label"; prop.text "Watch the patient with" ]
                        Html.select [
                            prop.className "select"
                            prop.value (sourceId m.Source)
                            prop.onChange (fun (id: string) -> dispatch (SetSource(sourceFromId id)))
                            prop.children [
                                Html.option [ prop.value "camera"; prop.text "📷 This computer's camera" ]
                                Html.option [ prop.value "remote"; prop.text "📱 Patient's phone (send link)" ]
                                Html.option [ prop.value "demo-good"; prop.text "Practice — perfect movement" ]
                                Html.option [ prop.value "demo-shallow"; prop.text "Practice — too shallow" ]
                                Html.option [ prop.value "demo-lean"; prop.text "Practice — leaning forward" ]
                            ]
                        ]
                    ]
                ]
                Html.div [
                    prop.className "step grow"
                    prop.children [
                        Html.span [ prop.className "step-label"; prop.text "Session" ]
                        Html.div [
                            prop.className "transport"
                            prop.children [
                                Html.button [
                                    prop.className (if m.Running then "btn big pause" else "btn big go")
                                    prop.text (if m.Running then "⏸ Pause" else "▶ Start")
                                    prop.onClick (fun _ -> dispatch (if m.Running then Pause else Start))
                                ]
                                Html.button [
                                    prop.className "btn ghost"
                                    prop.text "🎯 Set target"
                                    prop.disabled m.Calibrating
                                    prop.onClick (fun _ -> dispatch CalibrateStart)
                                ]
                                Html.button [
                                    prop.className "btn ghost"
                                    prop.text (if m.VoiceOn then "🔊 Voice on" else "🔇 Voice off")
                                    prop.onClick (fun _ -> dispatch ToggleVoice)
                                ]
                                Html.button [
                                    prop.className "btn ghost"
                                    prop.text "Start over"
                                    prop.onClick (fun _ -> dispatch Reset)
                                ]
                            ]
                        ]
                    ]
                ]
            ]
        ]

    let private trafficLightCard (info: StatusInfo) =
        let cls = statusClass info.Status

        card "traffic-card" "How is the patient doing?" [
            Html.div [
                prop.className "traffic-body"
                prop.children [
                    Html.div [
                        prop.className "traffic-housing"
                        prop.children [
                            Html.div [ prop.className (if info.Status = Red then "light red on" else "light red") ]
                            Html.div [ prop.className (if info.Status = Yellow then "light yellow on" else "light yellow") ]
                            Html.div [ prop.className (if info.Status = Green then "light green on" else "light green") ]
                        ]
                    ]
                    Html.div [
                        prop.className "traffic-text"
                        prop.children [
                            Html.div [ prop.className ("status-name " + cls); prop.text (statusName info.Status) ]
                            Html.div [ prop.className "status-headline"; prop.text info.Headline ]
                        ]
                    ]
                ]
            ]
            (match info.Advice with
             | Some advice ->
                 Html.div [
                     prop.className ("alert " + cls)
                     prop.children [
                         Html.span [
                             prop.className "alert-icon"
                             prop.text (if info.Status = Red then "⛔" else "⚠️")
                         ]
                         Html.span [ prop.text advice ]
                     ]
                 ]
             | None ->
                 Html.div [
                     prop.className "alert ok"
                     prop.children [
                         Html.span [ prop.className "alert-icon"; prop.text "✓" ]
                         Html.span [ prop.text "Movement looks good. No corrections needed." ]
                     ]
                 ])
        ]

    let private repsCard (m: Model) (dispatch: Msg -> unit) =
        let target = m.Exercise.TargetReps
        let reps = m.Engine.RepCount
        let progress = min 100.0 (float reps / float target * 100.0)
        let remaining = max 0 (target - reps)
        let alerts = m.Engine.Violations.Length

        card "reps-card" "Repetitions" [
            Html.div [
                prop.className "rep-hero"
                prop.children [
                    // Keyed on the count so React remounts it and the pop
                    // animation replays on every completed rep.
                    Html.span [ prop.key (string reps); prop.className "hero-value pop"; prop.text (string reps) ]
                    Html.span [ prop.className "rep-target"; prop.text (sprintf "of %d" target) ]
                ]
            ]
            Html.div [
                prop.className "progress"
                prop.children [
                    Html.div [
                        prop.className "progress-fill"
                        prop.style [ style.width (length.percent progress) ]
                    ]
                ]
            ]
            Html.div [
                prop.className "rep-sentence"
                prop.text (
                    sprintf
                        "Set %d of %d · %d reps total · time %s"
                        m.CurrentSet
                        m.Exercise.Sets
                        (totalReps m)
                        (fmtMs m.SessionMs)
                )
            ]
            (if m.Resting then
                 Html.div [
                     prop.className "rep-sentence good"
                     prop.text (sprintf "😮‍💨 Resting — next set starts in %.0f s" (ceil (m.RestMsLeft / 1000.0)))
                 ]
             else
                 Html.none)
            Html.div [
                prop.className "rep-sentence"
                prop.text (
                    if m.CurrentSet >= m.Exercise.Sets && reps >= target then
                        "All sets done — great session! 🎉"
                    else
                        sprintf "%d more in this set." remaining
                )
            ]
            (match m.CustomTarget with
             | Some t ->
                 Html.div [
                     prop.className "rep-sentence"
                     prop.children [
                         Html.span [ prop.text (sprintf "🎯 Personal target: bend past %.0f° (calibrated) " t) ]
                         Html.button [
                             prop.className "linkish"
                             prop.text "clear"
                             prop.onClick (fun _ -> dispatch ClearTarget)
                         ]
                     ]
                 ]
             | None -> Html.none)
            (if m.Engine.PartialReps > 0 then
                 Html.div [
                     prop.className "rep-sentence warn"
                     prop.text (
                         sprintf
                             "%d movement%s didn't go deep enough to count."
                             m.Engine.PartialReps
                             (if m.Engine.PartialReps = 1 then "" else "s")
                     )
                 ]
             else
                 Html.none)
            (if alerts > 0 then
                 Html.div [
                     prop.className "rep-sentence warn"
                     prop.text (
                         sprintf
                             "%d posture alert%s — leaning too far forward."
                             alerts
                             (if alerts = 1 then "" else "s")
                     )
                 ]
             else
                 Html.none)
            (match repTempo m with
             | Some s ->
                 Html.div [
                     prop.className "rep-sentence"
                     prop.text (sprintf "Pace: about %.0f seconds per repetition." s)
                 ]
             | None -> Html.none)
            Html.div [
                prop.className "muscles"
                prop.text ("Muscles working: " + m.Exercise.Muscles)
            ]
            Html.div [ prop.className "cue"; prop.text m.Exercise.Cue ]
        ]

    let private remoteStatusText =
        function
        | "connected" -> "✓ Patient connected — you can start the session."
        | "disconnected" -> "The patient disconnected. The link is still valid — they can rejoin the same way."
        | _ -> "Waiting for the patient to open the link on their phone…"

    let private cameraCard (m: Model) (dispatch: Msg -> unit) =
        let spineOver = m.CurrentSpine > (activeThresholds m).MaxSpineDeviation

        let showPosture =
            match m.Source with
            | LiveCamera -> m.CameraStop.IsSome
            | RemoteCamera -> m.RemoteStatus = "connected"
            | Simulated _ -> false

        let title =
            if m.Source = RemoteCamera then "Patient's phone camera" else "Camera"

        card "camera-card" title [
            Html.div [
                prop.className "cam-area"
                prop.children [
                    // pose.js attaches the video + skeleton (and the QR invite,
                    // in remote mode) inside this div; React never renders
                    // anything into it.
                    Html.div [ prop.id "cam-slot" ]
                    (if m.Source = LiveCamera && m.CameraStop.IsNone then
                         Html.div [
                             prop.className "cam-off"
                             prop.children [
                                 (match m.CameraError with
                                  | Some err ->
                                      Html.div [
                                          prop.className "cam-error"
                                          prop.text ("The camera couldn't start: " + err)
                                      ]
                                  | None -> Html.none)
                                 (if m.CameraStarting then
                                      Html.div [
                                          prop.className "cam-hint"
                                          prop.text
                                              "Starting camera — click “Allow” if your browser asks for permission…"
                                      ]
                                  else
                                      Html.button [
                                          prop.className "btn big go"
                                          prop.text (
                                              if m.CameraError.IsSome then
                                                  "🎥 Try the camera again"
                                              else
                                                  "🎥 Turn on camera"
                                          )
                                          prop.onClick (fun _ -> dispatch StartCamera)
                                      ])
                             ]
                         ]
                     else
                         Html.none)
                ]
            ]
            (if m.Source = RemoteCamera then
                 Html.div [
                     prop.className (
                         match m.RemoteStatus with
                         | "connected" -> "remote-status ok"
                         | "disconnected" -> "remote-status warn"
                         | _ -> "remote-status wait"
                     )
                     prop.text (remoteStatusText m.RemoteStatus)
                 ]
             else
                 Html.none)
            (if m.Source = RemoteCamera then
                 (match m.CameraError with
                  | Some err ->
                      Html.div [
                          prop.className "cam-error"
                          prop.text (
                              "Connection problem: "
                              + err
                              + " — pick “Patient's phone” again to make a fresh link."
                          )
                      ]
                  | None -> Html.none)
             else
                 Html.none)
            (if m.Source = RemoteCamera then
                 Html.div [
                     prop.className "export-row link-row"
                     prop.children [
                         Html.button [
                             prop.className "btn ghost"
                             prop.text "📋 Copy patient link"
                             prop.onClick (fun _ -> dispatch CopyPatientLink)
                         ]
                         Html.span [
                             prop.className "remote-link-text"
                             prop.text (Camera.patientLink m.RoomId)
                         ]
                     ]
                 ]
             else
                 Html.none)
            (if m.Source = RemoteCamera && Camera.isLocalOnly () then
                 Html.div [
                     prop.className "alert yellow"
                     prop.children [
                         Html.span [ prop.className "alert-icon"; prop.text "⚠️" ]
                         Html.span [
                             prop.text
                                 "This copy of KineTrack is running only on this computer, so the link above works only here — a patient's phone cannot open it yet. Put the app online first (free — see the README: build, then drag the dist folder onto Netlify). Once online, this link automatically becomes your public web address and works on any phone."
                         ]
                     ]
                 ]
             else
                 Html.none)
            (if showPosture then
                 Html.div [
                     prop.className (if spineOver then "posture-line over" else "posture-line ok")
                     prop.text (
                         if spineOver then
                             "⚠ Back is leaning too far forward"
                         else
                             "✓ Back is upright"
                     )
                 ]
             else
                 Html.none)
            Html.div [
                prop.className "export-row link-row"
                prop.children [
                    Html.span [ prop.className "mini-label"; prop.text "Tracked side (e.g. the operated leg):" ]
                    Html.select [
                        prop.className "select side-select"
                        prop.value m.Side
                        prop.onChange (fun (s: string) -> dispatch (SetSide s))
                        prop.children [
                            Html.option [ prop.value "auto"; prop.text "Auto (best visible)" ]
                            Html.option [ prop.value "left"; prop.text "Left" ]
                            Html.option [ prop.value "right"; prop.text "Right" ]
                        ]
                    ]
                ]
            ]
            Html.div [
                prop.className "friendly-caption"
                prop.text (
                    if m.Source = RemoteCamera then
                        "Send the link to the patient by WhatsApp, SMS or email — or let them scan the code with their phone. When they tap “Start sharing my camera”, their video appears here and everything works exactly like an in-clinic session."
                    else
                        "Place the patient side-on, whole body visible, 2–4 m from the camera. The skeleton shows what the computer sees — it turns red if the back leans too far."
                )
            ]
        ]

    // ---------------- SOAP note ----------------

    let private soapCard (m: Model) (info: StatusInfo) (dispatch: Msg -> unit) =
        let name = m.PatientName.Trim().ToLower()

        let history =
            m.PastSessions
            |> List.filter (fun s -> name = "" || s.patient.ToLower() = name)
            |> List.truncate 5

        card "soap-card" "SOAP note (saved on this computer)" [
            Html.div [
                prop.className "soap-grid"
                prop.children [
                    Html.div [
                        prop.className "soap-block"
                        prop.children [
                            Html.span [
                                prop.className "soap-label"
                                prop.text "S — How does the patient feel? (pain 0–10)"
                            ]
                            Html.div [
                                prop.className "pain-scale"
                                prop.children (
                                    [ 0..10 ]
                                    |> List.map (fun level ->
                                        Html.button [
                                            prop.key level
                                            prop.className (
                                                if m.PainLevel = level then "pain-btn on"
                                                elif level >= 7 then "pain-btn high"
                                                else "pain-btn"
                                            )
                                            prop.text (string level)
                                            prop.onClick (fun _ -> dispatch (SetPain level))
                                        ])
                                )
                            ]
                            Html.textarea [
                                prop.className "notes"
                                prop.placeholder "Patient's own words — e.g. \"Knee feels looser than last week.\""
                                prop.value m.SoapS
                                prop.onChange (fun (t: string) -> dispatch (SetSoapS t))
                            ]
                        ]
                    ]
                    Html.div [
                        prop.className "soap-block"
                        prop.children [
                            Html.span [
                                prop.className "soap-label"
                                prop.text "O — What the camera measured (written for you)"
                            ]
                            Html.div [ prop.className "obj-box"; prop.text (buildObjective m) ]
                            Html.textarea [
                                prop.className "notes slim"
                                prop.placeholder
                                    "Add your own findings the camera can't see — swelling, tenderness, gait…"
                                prop.value m.SoapOExtra
                                prop.onChange (fun (t: string) -> dispatch (SetSoapOExtra t))
                            ]
                        ]
                    ]
                    Html.div [
                        prop.className "soap-block"
                        prop.children [
                            Html.span [ prop.className "soap-label"; prop.text "A — Your assessment" ]
                            Html.textarea [
                                prop.className "notes"
                                prop.placeholder (assessSuggestion info)
                                prop.value m.SoapA
                                prop.onChange (fun (t: string) -> dispatch (SetSoapA t))
                            ]
                        ]
                    ]
                    Html.div [
                        prop.className "soap-block"
                        prop.children [
                            Html.span [ prop.className "soap-label"; prop.text "P — Plan for next time" ]
                            Html.textarea [
                                prop.className "notes"
                                prop.placeholder "e.g. Increase to 12 repetitions; add a 2-second hold at the bottom."
                                prop.value m.SoapP
                                prop.onChange (fun (t: string) -> dispatch (SetSoapP t))
                            ]
                        ]
                    ]
                ]
            ]
            Html.div [
                prop.className "gemini-row"
                prop.children [
                    (if m.GeminiKey = "" then
                         Html.div [
                             prop.className "gemini-setup"
                             prop.children [
                                 Html.input [
                                     prop.className "select gemini-key"
                                     prop.type'.password
                                     prop.placeholder "Paste your Google Gemini API key to enable AI drafts"
                                     prop.value m.KeyDraft
                                     prop.onChange (fun (t: string) -> dispatch (SetKeyDraft t))
                                 ]
                                 Html.button [
                                     prop.className "btn ghost"
                                     prop.text "Save key"
                                     prop.disabled (m.KeyDraft.Trim() = "")
                                     prop.onClick (fun _ -> dispatch SaveGeminiKey)
                                 ]
                             ]
                         ]
                     else
                         Html.div [
                             prop.className "gemini-setup"
                             prop.children [
                                 Html.button [
                                     prop.className "btn ghost ai"
                                     prop.disabled m.GeminiBusy
                                     prop.text (
                                         if m.GeminiBusy then
                                             "✨ Drafting with Gemini…"
                                         else
                                             "✨ AI draft: assessment & plan"
                                     )
                                     prop.onClick (fun _ -> dispatch DraftWithAi)
                                 ]
                                 Html.button [
                                     prop.className "linkish"
                                     prop.text "change key"
                                     prop.onClick (fun _ -> dispatch ClearGeminiKey)
                                 ]
                             ]
                         ])
                    (match m.GeminiError with
                     | Some err -> Html.div [ prop.className "cam-error"; prop.text ("AI draft failed: " + err) ]
                     | None -> Html.none)
                    Html.div [
                        prop.className "friendly-caption"
                        prop.text
                            "The AI draft is a starting point written from the measured data — always review and edit it before saving. The key is stored only in this browser."
                    ]
                ]
            ]
            Html.div [
                prop.className "export-row"
                prop.children [
                    Html.button [
                        prop.className "btn big go slim"
                        prop.text "✔ Finish & save session"
                        prop.onClick (fun _ -> dispatch SaveSession)
                    ]
                    Html.button [
                        prop.className "btn ghost"
                        prop.text "📋 Copy note"
                        prop.onClick (fun _ -> dispatch CopySoap)
                    ]
                    Html.button [
                        prop.className "btn ghost"
                        prop.text "⬇ Download note"
                        prop.onClick (fun _ -> dispatch DownloadSoap)
                    ]
                    Html.button [
                        prop.className "btn ghost"
                        prop.text "Download data (CSV)"
                        prop.onClick (fun _ -> dispatch ExportCsv)
                    ]
                    Html.button [
                        prop.className "btn ghost"
                        prop.text "🖨 Print report"
                        prop.onClick (fun _ -> dispatch PrintReport)
                    ]
                    Html.button [
                        prop.className "btn ghost"
                        prop.text "📱 Copy home-exercise link"
                        prop.onClick (fun _ -> dispatch CopyHomeLink)
                    ]
                    Html.button [
                        prop.className "btn ghost"
                        prop.text "Backup records"
                        prop.onClick (fun _ -> dispatch BackupData)
                    ]
                    Html.button [
                        prop.className "btn ghost"
                        prop.text "Restore records"
                        prop.onClick (fun _ -> dispatch RestoreData)
                    ]
                ]
            ]
            Html.div [
                prop.className "friendly-caption"
                prop.text
                    "The home-exercise link opens on the patient's phone and coaches them through this exercise by themselves — reps counted out loud, same scoring engine. It works once the app is online (see the README), just like the live phone link. Backup saves all patient records to a file; Restore loads them on another computer."
            ]
            Html.div [
                prop.className "soap-label"
                prop.text (
                    if List.isEmpty history then
                        "Previous sessions: none saved yet on this computer."
                    else
                        sprintf
                            "Previous sessions%s:"
                            (if name = "" then "" else " for " + m.PatientName.Trim())
                )
            ]
            (if List.isEmpty history then
                 Html.none
             else
                 Html.div [
                     prop.className "sessions-list"
                     prop.children (
                         history
                         |> List.mapi (fun i s ->
                             Html.div [
                                 prop.key i
                                 prop.className "session-row"
                                 prop.children [
                                     Html.span [ prop.className "s-date"; prop.text s.date ]
                                     Html.span [
                                         prop.className "s-info"
                                         prop.text (
                                             sprintf
                                                 "%s — %d reps · %d posture alert%s · pain %d/10 · %s"
                                                 s.exercise
                                                 s.reps
                                                 s.violations
                                                 (if s.violations = 1 then "" else "s")
                                                 s.pain
                                                 s.duration
                                         )
                                     ]
                                 ]
                             ])
                     )
                 ])
        ]

    // ---------------- progress charts ----------------

    let private chartlet (title: string) (values: float list) (fmt: float -> string) =
        let n = List.length values

        if n < 2 then
            Html.none
        else
            let w = 260.0
            let h = 64.0
            let vmin = List.min values
            let vmax = List.max values
            let range = if vmax - vmin < 1e-9 then 1.0 else vmax - vmin

            let pt i v =
                (8.0 + float i / float (n - 1) * (w - 16.0),
                 h - 8.0 - (v - vmin) / range * (h - 16.0))

            let d =
                values
                |> List.mapi (fun i v ->
                    let (x, y) = pt i v
                    sprintf "%.1f,%.1f" x y)
                |> String.concat " L "
                |> fun body -> "M " + body

            Html.div [
                prop.className "chartlet"
                prop.children [
                    Html.div [
                        prop.className "chartlet-head"
                        prop.children [
                            Html.span [ prop.className "soap-label"; prop.text title ]
                            Html.span [
                                prop.className "chartlet-delta"
                                prop.text (fmt (List.head values) + " → " + fmt (List.last values))
                            ]
                        ]
                    ]
                    Svg.svg [
                        svg.viewBox (0, 0, 260, 64)
                        svg.className "spark"
                        svg.children [
                            yield Svg.path [ svg.d d; svg.className "trace" ]
                            for i, v in List.indexed values do
                                let (x, y) = pt i v
                                yield Svg.circle [ svg.cx x; svg.cy y; svg.r 3.5; svg.className "dot" ]
                        ]
                    ]
                ]
            ]

    let private progressCard (m: Model) =
        let name = m.PatientName.Trim().ToLower()

        if name = "" then
            Html.none
        else
            let hist =
                m.PastSessions
                |> List.filter (fun s -> s.patient.ToLower() = name)
                |> List.rev // chronological, oldest first

            if List.length hist < 2 then
                Html.none
            else
                let reps = hist |> List.map (fun s -> float s.reps)
                let pain = hist |> List.map (fun s -> float s.pain)

                let deep =
                    hist
                    |> List.choose (fun s ->
                        if jsTypeof (box s.deepest) = "number"
                           && not (System.Double.IsNaN s.deepest) then
                            Some s.deepest
                        else
                            None)

                card
                    "progress-card"
                    (sprintf "Progress — %s (%d saved sessions)" (m.PatientName.Trim()) (List.length hist))
                    [ Html.div [
                          prop.className "charts-row"
                          prop.children [
                              chartlet "Repetitions" reps (sprintf "%.0f")
                              (if List.length deep >= 2 then
                                   chartlet "Deepest bend (lower = deeper)" deep (sprintf "%.0f°")
                               else
                                   Html.none)
                              chartlet "Pain (0–10)" pain (sprintf "%.0f")
                          ]
                      ]
                      Html.div [
                          prop.className "friendly-caption"
                          prop.text "Each dot is one saved session, oldest to newest. Show this to the patient — progress is the best motivator."
                      ] ]

    // ---------------- coach demo animation ----------------

    let private demoCaption (ex: Exercise) =
        match ex.Id with
        | "sit-to-stand" ->
            "The figure demonstrates a perfect sit-to-stand: rise fully without using the hands, then sit back with control. The message changes exactly when a real rep would count."
        | "knee-extension" ->
            "The figure demonstrates a seated knee extension: straighten the knee fully, hold briefly, then lower slowly. The message changes exactly when a real rep would count."
        | "lunge" ->
            "The figure demonstrates a forward lunge: step forward and lower the front knee, keeping the torso tall, then push back up. The message changes exactly when a real rep would count."
        | "squat" ->
            "The figure demonstrates a perfect squat: bend deep with the chest up, then stand fully tall. The message changes exactly when a real rep would count."
        | _ ->
            "The figure demonstrates the perfect movement, drawn by the same engine that scores the patient. "
            + ex.Cue
            + " The message changes exactly when a real rep would count."

    let private demoCard (m: Model) =
        card "demo-card" (sprintf "How it should look — %s" m.Exercise.Name) [
            Html.div [
                prop.className "demo-wrap"
                prop.children [
                    Html.canvas [
                        prop.id "demo-canvas"
                        prop.width 300
                        prop.height 320
                        prop.className "demo-canvas"
                    ]
                ]
            ]
            Html.div [
                prop.className "friendly-caption"
                prop.text (demoCaption m.Exercise)
            ]
        ]

    // ---------------- session summary overlay ----------------

    let private summaryOverlay (m: Model) (dispatch: Msg -> unit) =
        if not m.ShowSummary then
            Html.none
        else
            match m.PastSessions with
            | [] -> Html.none
            | current :: rest ->
                let prev =
                    rest
                    |> List.tryFind (fun s -> s.patient = current.patient && s.exercise = current.exercise)

                let stat (value: string) (label: string) =
                    Html.div [
                        prop.className "sum-stat"
                        prop.children [
                            Html.span [ prop.className "sum-value"; prop.text value ]
                            Html.span [ prop.className "mini-label"; prop.text label ]
                        ]
                    ]

                let deepestText =
                    if jsTypeof (box current.deepest) = "number"
                       && not (System.Double.IsNaN current.deepest) then
                        sprintf "%.0f°" current.deepest
                    else
                        "—"

                Html.div [
                    prop.className "overlay"
                    prop.children [
                        Html.div [
                            prop.className "card summary-card"
                            prop.children [
                                Html.div [ prop.className "card-title"; prop.text "Session saved ✓" ]
                                Html.div [
                                    prop.className "sum-grid"
                                    prop.children [
                                        stat (string current.reps) "repetitions"
                                        stat deepestText "deepest bend"
                                        stat (string current.violations) "posture alerts"
                                        stat (sprintf "%d/10" current.pain) "pain"
                                        stat current.duration "duration"
                                    ]
                                ]
                                (match prev with
                                 | Some p ->
                                     let delta = current.reps - p.reps

                                     Html.div [
                                         prop.className (if delta >= 0 then "rep-sentence good" else "rep-sentence warn")
                                         prop.text (
                                             if delta > 0 then
                                                 sprintf
                                                     "▲ %d more rep%s than last time (%s: %d reps, pain %d/10). Show the patient!"
                                                     delta
                                                     (if delta = 1 then "" else "s")
                                                     p.date
                                                     p.reps
                                                     p.pain
                                             elif delta = 0 then
                                                 sprintf "Same reps as last time (%s). Consistency counts." p.date
                                             else
                                                 sprintf
                                                     "▼ %d fewer reps than last time (%s: %d reps). Worth asking why — fatigue, pain, or a harder target?"
                                                     (-delta)
                                                     p.date
                                                     p.reps
                                         )
                                     ]
                                 | None ->
                                     Html.div [
                                         prop.className "rep-sentence"
                                         prop.text "First saved session for this patient and exercise — the baseline for progress tracking."
                                     ])
                                Html.button [
                                    prop.className "btn big go slim"
                                    prop.text "Done"
                                    prop.onClick (fun _ -> dispatch CloseSummary)
                                ]
                            ]
                        ]
                    ]
                ]

    // ---------------- therapist detail drawer ----------------

    let private detailCard (m: Model) =
        let t = activeThresholds m
        let pct (v: float) = max 0.0 (min 100.0 (v / 180.0 * 100.0))
        let w = 560.0
        let h = 130.0

        let yFor (a: float) =
            let clamped = max 30.0 (min 185.0 a)
            h - 5.0 - (clamped - 30.0) / 155.0 * (h - 10.0)

        let pts = m.History |> List.rev

        Html.details [
            prop.className "card detail-card"
            prop.children [
                Html.summary [
                    prop.className "detail-summary"
                    prop.text "More detail for the therapist (angles, chart, alert log)"
                ]
                Html.div [
                    prop.className "detail-body"
                    prop.children [
                        Html.p [ prop.text ("Watching: " + m.Exercise.JointLabel) ]
                        Html.p [
                            prop.text (
                                sprintf
                                    "Tracked joint %.0f° · Hip angle %.0f° · Trunk lean %.0f° (limit %.0f°) · Session range of motion %s"
                                    m.CurrentAngle
                                    m.CurrentHip
                                    m.CurrentSpine
                                    t.MaxSpineDeviation
                                    (romText m)
                            )
                        ]
                        Html.p [
                            prop.text (
                                sprintf
                                    "A repetition counts when the joint bends below %.0f° and finishes above %.0f°."
                                    t.InflectionAngle
                                    t.CompleteAngle
                            )
                        ]
                        Html.div [ prop.className "detail-h"; prop.text "Movement right now" ]
                        Html.div [
                            prop.className "angle-bar"
                            prop.children [
                                Html.div [
                                    prop.className "marker inflection"
                                    prop.style [ style.left (length.percent (pct t.InflectionAngle)) ]
                                ]
                                Html.div [
                                    prop.className "marker complete"
                                    prop.style [ style.left (length.percent (pct t.CompleteAngle)) ]
                                ]
                                Html.div [
                                    prop.className "angle-dot"
                                    prop.style [ style.left (length.percent (pct m.CurrentAngle)) ]
                                ]
                            ]
                        ]
                        Html.div [
                            prop.className "bar-legend"
                            prop.children [
                                Html.span [ prop.text "⟵ deeper bend" ]
                                Html.span [ prop.text "standing tall ⟶" ]
                            ]
                        ]
                        Html.div [ prop.className "detail-h"; prop.text "Movement over time" ]
                        (if List.length pts < 2 then
                             Html.div [
                                 prop.className "spark-empty"
                                 prop.text "The line will appear once the patient starts moving."
                             ]
                         else
                             let n = List.length pts

                             let d =
                                 pts
                                 |> List.mapi (fun i a ->
                                     sprintf "%.1f,%.1f" (float i / float (n - 1) * w) (yFor a))
                                 |> String.concat " L "
                                 |> fun body -> "M " + body

                             Svg.svg [
                                 svg.viewBox (0, 0, 560, 130)
                                 svg.className "spark"
                                 svg.children [
                                     Svg.path [
                                         svg.d (sprintf "M 0,%.1f H %.1f" (yFor t.CompleteAngle) w)
                                         svg.className "guide"
                                     ]
                                     Svg.path [
                                         svg.d (sprintf "M 0,%.1f H %.1f" (yFor t.InflectionAngle) w)
                                         svg.className "guide"
                                     ]
                                     Svg.path [ svg.d d; svg.className "trace" ]
                                 ]
                             ])
                        Html.div [ prop.className "detail-h"; prop.text "Posture alert log" ]
                        (if List.isEmpty m.Engine.Violations then
                             Html.div [ prop.className "empty-note"; prop.text "No posture alerts recorded." ]
                         else
                             Html.div [
                                 prop.className "violation-list"
                                 prop.children (
                                     m.Engine.Violations
                                     |> List.mapi (fun i v ->
                                         Html.div [
                                             prop.key i
                                             prop.className "violation-row"
                                             prop.children [
                                                 Html.span [ prop.className "chip"; prop.text (violationCode v.Code) ]
                                                 Html.span [ prop.className "v-text"; prop.text (violationText v.Code) ]
                                                 Html.span [ prop.className "v-time"; prop.text (fmtMs v.AtMs) ]
                                             ]
                                         ])
                                 )
                             ])
                    ]
                ]
            ]
        ]

    let view (model: Model) (dispatch: Msg -> unit) =
        let info = deriveStatus model

        Html.div [
            prop.className "app"
            prop.children [
                Html.header [
                    prop.className "topbar"
                    prop.children [
                        Html.div [
                            prop.className "brand"
                            prop.children [
                                Html.span [ prop.className "brand-mark"; prop.text "◉" ]
                                Html.div [
                                    prop.children [
                                        Html.div [ prop.className "brand-name"; prop.text "KineTrack" ]
                                        Html.div [
                                            prop.className "brand-sub"
                                            prop.text "Watches the patient move and tells you when form breaks down"
                                        ]
                                    ]
                                ]
                            ]
                        ]
                        Html.span [
                            prop.className ("pill " + statusClass info.Status)
                            prop.text (statusName info.Status)
                        ]
                    ]
                ]
                (if model.Calibrating then
                     Html.div [
                         prop.className "toast"
                         prop.text (
                             sprintf
                                 "🎯 Calibrating — ask the patient to bend as deep as comfortable, 3 times. %.0f s left…"
                                 (ceil (model.CalMsLeft / 1000.0))
                         )
                     ]
                 else
                     Html.none)
                Html.main [
                    prop.className "grid"
                    prop.children [
                        setupCard model dispatch
                        trafficLightCard info
                        repsCard model dispatch
                        (if isCameraSource model.Source then cameraCard model dispatch else Html.none)
                        demoCard model
                        progressCard model
                        soapCard model info dispatch
                        detailCard model
                    ]
                ]
                summaryOverlay model dispatch
                // Print-only sheet: browsers render just this when printing.
                Html.div [
                    prop.className "print-sheet"
                    prop.children [
                        Html.pre [ prop.text (soapText model) ]
                        Html.pre [
                            prop.text (
                                "\nPrevious sessions:\n"
                                + (model.PastSessions
                                   |> List.truncate 8
                                   |> List.map (fun s ->
                                       sprintf
                                           "%s — %s — %d reps · %d alerts · pain %d/10 · %s"
                                           s.date
                                           s.exercise
                                           s.reps
                                           s.violations
                                           s.pain
                                           s.duration)
                                   |> String.concat "\n")
                            )
                        ]
                    ]
                ]
                Html.footer [
                    prop.className "foot"
                    prop.text
                        "KineTrack assists observation only — it is not a medical device and does not replace clinical judgement. All data stays on this computer."
                ]
            ]
        ]
