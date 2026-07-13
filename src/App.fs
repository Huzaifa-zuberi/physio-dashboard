namespace Physio

/// The therapist's traffic-light dashboard: Elmish State, Msg, init, update, view.
/// Plain language for non-technical users; technical numbers live in a
/// collapsible "More detail" drawer. Sessions and SOAP notes are stored on the
/// therapist's computer (localStorage) — nothing leaves the machine.
module App =
    open Elmish
    open Fable.Core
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
          PatientName: string
          SoapS: string
          SoapA: string
          SoapP: string
          PainLevel: int
          PastSessions: SavedSession list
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
        | SetSoapA of string
        | SetSoapP of string
        | SetPain of int
        | SaveSession
        | CopySoap
        | DownloadSoap
        | ExportCsv
        | SetRemoteStatus of string
        | CopyPatientLink

    /// Interval between clock ticks, in ms (~15 fps).
    let private tickMs = 66.0

    /// Longest step the clocks may advance per tick. Keeps the session sane
    /// when the browser throttles timers in a hidden tab.
    let private maxStepMs = 250.0

    [<Emit("Date.now()")>]
    let private nowMs () : float = jsNative

    // ------------------------------------------------------------------
    // Stored sessions (localStorage, this computer only)
    // ------------------------------------------------------------------

    let private storageKey = "kinetrack-sessions"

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
            LastAttemptPartial = false }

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
              PatientName = ""
              SoapS = ""
              SoapA = ""
              SoapP = ""
              PainLevel = 0
              PastSessions = loadSessions ()
              CameraStarting = false
              CameraStop = None
              CameraError = None
              RoomId = ""
              RemoteStatus = "" }

        model,
        Cmd.ofEffect (fun dispatch ->
            Browser.Dom.window.setInterval ((fun () -> dispatch Tick), int tickMs)
            |> ignore)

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

    let deriveStatus (m: Model) : StatusInfo =
        let violations = m.Engine.Violations.Length
        let idleMs = m.SessionMs - m.LastMovementMs

        if not m.Running && m.SessionMs <= 0.0 then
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
              Headline = "Not going deep enough"
              Advice =
                Some
                    "The patient is not bending far enough to count the repetition. Ask if anything hurts, or make today's target easier." }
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

        sprintf
            "%s: %d of %d repetitions completed, %d attempt(s) too shallow to count. Joint range of motion %s. Pace %s. Forward-lean posture alerts: %d. Active session time %s. Measured by camera-based movement tracking."
            m.Exercise.Name
            m.Engine.RepCount
            m.Exercise.TargetReps
            m.Engine.PartialReps
            (romText m)
            pace
            m.Engine.Violations.Length
            (fmtMs m.SessionMs)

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
              ""
              "A — Assessment"
              orNone m.SoapA
              ""
              "P — Plan"
              orNone m.SoapP ]

    let private csvEscape (s: string) =
        "\"" + s.Replace("\"", "\"\"") + "\""

    let private exportCsv (m: Model) =
        let info = deriveStatus m
        let t = m.Exercise.Thresholds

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
                if spine > m.Exercise.Thresholds.MaxSpineDeviation then "bad" else "ok"
            )

    /// Push one pose sample through the kinematic pipeline and the rep engine.
    let private applySample (pose: PoseSample) (model: Model) : Model =
        let angle = jointAngle pose.Hip pose.Knee pose.Ankle
        let spine = trunkDeviation pose.Shoulder pose.Hip
        let hip = jointAngle pose.Shoulder pose.Hip pose.Knee

        skeletonTone model spine

        let frame =
            { JointAngle = angle
              SpineDeviation = spine
              TimeMs = model.SessionMs }

        let engine, events = processFrame model.Exercise.Thresholds model.Engine frame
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

        (m, events)
        ||> List.fold (fun acc ev ->
            match ev with
            | RepCompleted ->
                { acc with
                    RepTimestamps = acc.SessionMs :: acc.RepTimestamps
                    LastAttemptPartial = false }
            | PartialRepDetected -> { acc with LastAttemptPartial = true }
            | ViolationRegistered _ -> acc)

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

                match m.Source with
                | Simulated mode ->
                    let m = { m with SimTime = m.SimTime + dt / 1000.0 }
                    applySample (Simulator.sample mode m.SimTime) m, Cmd.none
                | LiveCamera
                | RemoteCamera -> m, Cmd.none

        | CameraSample lms ->
            if not (isCameraSource model.Source) then
                model, Cmd.none
            else
                match Camera.toSample lms with
                | None -> model, Cmd.none
                | Some pose when model.Running -> applySample pose model, Cmd.none
                | Some pose ->
                    // Not started yet: show live posture without counting anything.
                    let angle = jointAngle pose.Hip pose.Knee pose.Ankle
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
                freshMetrics
                    { model with
                        Exercise = ex
                        Running = false },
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
                    SoapA = ""
                    SoapP = ""
                    PainLevel = 0 },
            Cmd.none

        | SetPatientName name -> { model with PatientName = name }, Cmd.none

        | SetSoapS text -> { model with SoapS = text }, Cmd.none
        | SetSoapA text -> { model with SoapA = text }, Cmd.none
        | SetSoapP text -> { model with SoapP = text }, Cmd.none

        | SetPain level -> { model with PainLevel = level }, Cmd.none

        | SaveSession ->
            let session =
                { date = System.DateTime.Now.ToString("yyyy-MM-dd HH:mm")
                  patient = model.PatientName.Trim()
                  exercise = model.Exercise.Name
                  reps = model.Engine.RepCount
                  partials = model.Engine.PartialReps
                  violations = model.Engine.Violations.Length
                  rom = romText model
                  pain = model.PainLevel
                  duration = fmtMs model.SessionMs
                  note = soapText model }

            let sessions = session :: model.PastSessions |> List.truncate 200
            saveSessions sessions

            { model with
                PastSessions = sessions
                Running = false },
            Cmd.none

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
                            prop.value m.PatientName
                            prop.onChange (fun (text: string) -> dispatch (SetPatientName text))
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

    let private repsCard (m: Model) =
        let target = m.Exercise.TargetReps
        let reps = m.Engine.RepCount
        let progress = min 100.0 (float reps / float target * 100.0)
        let remaining = max 0 (target - reps)
        let alerts = m.Engine.Violations.Length

        card "reps-card" "Repetitions" [
            Html.div [
                prop.className "rep-hero"
                prop.children [
                    Html.span [ prop.className "hero-value"; prop.text (string reps) ]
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
                    if reps >= target then
                        "Goal reached — great session! 🎉"
                    else
                        sprintf "%d more to reach today's goal." remaining
                )
            ]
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
        let spineOver = m.CurrentSpine > m.Exercise.Thresholds.MaxSpineDeviation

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

    let private soapBlock (label: string) (hint: string) (value: string) (onChange: string -> unit) =
        Html.div [
            prop.className "soap-block"
            prop.children [
                Html.span [ prop.className "soap-label"; prop.text label ]
                Html.textarea [
                    prop.className "notes"
                    prop.placeholder hint
                    prop.value value
                    prop.onChange onChange
                ]
            ]
        ]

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
                        ]
                    ]
                    soapBlock
                        "A — Your assessment"
                        (assessSuggestion info)
                        m.SoapA
                        (fun t -> dispatch (SetSoapA t))
                    soapBlock
                        "P — Plan for next time"
                        "e.g. Increase to 12 repetitions; add a 2-second hold at the bottom."
                        m.SoapP
                        (fun t -> dispatch (SetSoapP t))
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
                ]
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

    // ---------------- therapist detail drawer ----------------

    let private detailCard (m: Model) =
        let t = m.Exercise.Thresholds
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
                                    "Knee angle %.0f° · Hip angle %.0f° · Trunk lean %.0f° (limit %.0f°) · Session range of motion %s"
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
                Html.main [
                    prop.className "grid"
                    prop.children [
                        setupCard model dispatch
                        trafficLightCard info
                        repsCard model
                        (if isCameraSource model.Source then cameraCard model dispatch else Html.none)
                        soapCard model info dispatch
                        detailCard model
                    ]
                ]
                Html.footer [
                    prop.className "foot"
                    prop.text
                        "KineTrack assists observation only — it is not a medical device and does not replace clinical judgement. All data stays on this computer."
                ]
            ]
        ]
