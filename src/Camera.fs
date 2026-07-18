namespace Physio

/// Live webcam pose tracking via the MediaPipe bridge in pose.js.
module Camera =
    open Fable.Core
    open PoseMath
    open Simulator

    /// Calling this releases the camera, the RAF loop and the landmarker.
    type StopCamera = unit -> unit

    /// startPose(slotId, onFrame, onReady, onError):
    /// streams 33 normalized landmarks per rendered video frame and draws a
    /// live skeleton overlay inside the slot element.
    [<Import("startPose", "./pose.js")>]
    let startPose
        (slotId: string)
        (onFrame: Landmark[] -> unit)
        (onReady: StopCamera -> unit)
        (onError: string -> unit)
        : unit =
        jsNative

    /// startRemotePose(slotId, roomId, patientUrl, onFrame, onReady, onError, onStatus):
    /// listens for the patient's phone camera over WebRTC. Shows a QR code +
    /// link inside the slot until the patient connects, then streams landmarks
    /// exactly like the local camera. onStatus receives "waiting" |
    /// "connected" | "disconnected".
    [<Import("startRemotePose", "./pose.js")>]
    let startRemotePose
        (slotId: string)
        (roomId: string)
        (patientUrl: string)
        (onFrame: Landmark[] -> unit)
        (onReady: StopCamera -> unit)
        (onError: string -> unit)
        (onStatus: string -> unit)
        : unit =
        jsNative

    /// Recolors the skeleton overlay: "ok" (green), "warn" (amber), "bad" (red).
    [<Import("setSkeletonTone", "./pose.js")>]
    let setSkeletonTone (tone: string) : unit = jsNative

    /// URL of the self-guided home-exercise page for the patient's phone.
    [<Emit("new URL('patient.html?mode=home&ex=' + encodeURIComponent($0) + '&joint=' + $1 + '&i=' + $2 + '&c=' + $3 + '&s=' + $4 + '&h=' + $5 + '&reps=' + $6, window.location.href).toString()")>]
    let homeLink
        (name: string)
        (joint: string)
        (inflection: float)
        (complete: float)
        (maxSpine: float)
        (hold: float)
        (reps: int)
        : string =
        jsNative

    /// Short, easy-to-read room code for a patient invite.
    [<Emit("Math.random().toString(36).slice(2, 8)")>]
    let newRoomId () : string = jsNative

    /// Absolute URL of the patient page for a room, based on where the app runs.
    [<Emit("new URL('patient.html?room=' + $0, window.location.href).toString()")>]
    let patientLink (roomId: string) : string = jsNative

    /// True when the app is running on an address a patient's phone cannot
    /// reach (localhost or a private LAN IP), so the invite link won't work
    /// outside this machine.
    [<Emit("/^(localhost$|127\\.|192\\.168\\.|10\\.|172\\.(1[6-9]|2[0-9]|3[01])\\.)/.test(window.location.hostname)")>]
    let isLocalOnly () : bool = jsNative

    /// MediaPipe attaches a per-landmark confidence; absent means fully visible.
    [<Emit("($0.visibility ?? 1)")>]
    let private visibility (lm: Landmark) : float = jsNative

    // BlazePose landmark indices.
    let private L_SHOULDER = 11
    let private R_SHOULDER = 12
    let private L_HIP = 23
    let private R_HIP = 24
    let private L_KNEE = 25
    let private R_KNEE = 26
    let private L_ANKLE = 27
    let private R_ANKLE = 28

    /// Map a raw MediaPipe landmark array onto the pose sample the dashboard
    /// tracks, automatically picking the body side the camera sees best.
    let toSample (lms: Landmark[]) : PoseSample option =
        if isNull (box lms) || lms.Length < 33 then
            None
        else
            let vis i = visibility lms.[i]
            let leftScore = vis L_HIP + vis L_KNEE + vis L_ANKLE
            let rightScore = vis R_HIP + vis R_KNEE + vis R_ANKLE

            let shoulderI, hipI, kneeI, ankleI =
                if rightScore > leftScore then
                    R_SHOULDER, R_HIP, R_KNEE, R_ANKLE
                else
                    L_SHOULDER, L_HIP, L_KNEE, L_ANKLE

            Some
                { Shoulder = lms.[shoulderI]
                  Hip = lms.[hipI]
                  Knee = lms.[kneeI]
                  Ankle = lms.[ankleI] }

    /// Force a specific body side ("left"/"right"), or "auto" to pick the
    /// side the camera sees best.
    let toSampleSide (side: string) (lms: Landmark[]) : PoseSample option =
        if isNull (box lms) || lms.Length < 33 then
            None
        else
            match side with
            | "left" ->
                Some
                    { Shoulder = lms.[L_SHOULDER]
                      Hip = lms.[L_HIP]
                      Knee = lms.[L_KNEE]
                      Ankle = lms.[L_ANKLE] }
            | "right" ->
                Some
                    { Shoulder = lms.[R_SHOULDER]
                      Hip = lms.[R_HIP]
                      Knee = lms.[R_KNEE]
                      Ankle = lms.[R_ANKLE] }
            | _ -> toSample lms
