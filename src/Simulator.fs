namespace Physio

/// Synthetic patient generator. Produces real landmark coordinates so the
/// entire pipeline (PoseMath -> FormEngine) is exercised exactly as it would
/// be with a live camera feed.
module Simulator =
    open PoseMath

    type SimMode =
        | GoodForm
        | ShallowDepth
        | ForwardLean

    let modeName =
        function
        | GoodForm -> "Good form"
        | ShallowDepth -> "Shallow reps"
        | ForwardLean -> "Forward lean"

    /// The minimal landmark set the dashboard tracks.
    type PoseSample =
        { Shoulder: Landmark
          Hip: Landmark
          Knee: Landmark
          Ankle: Landmark }

    let private pi = System.Math.PI

    /// One synthetic squat cycle every `repPeriod` seconds.
    let private repPeriod = 3.2

    /// Landmarks for simulation time `t` (seconds since simulation start).
    let sample (mode: SimMode) (t: float) : PoseSample =
        let raw = (1.0 - cos (2.0 * pi * t / repPeriod)) / 2.0 // 0 -> 1 -> 0 depth cycle
        let wobble = 0.015 * sin (t * 7.3) // small human jitter

        let depth =
            let d =
                match mode with
                | GoodForm -> raw
                | ShallowDepth -> raw * 0.55
                | ForwardLean -> raw
            max 0.0 (min 1.0 (d + wobble * 0.3))

        // Knee interior angle: ~176° standing down to ~68° at full depth.
        let kneeAngle = 176.0 - depth * 108.0
        let kneeRad = kneeAngle * pi / 180.0

        let shinLen = 0.20
        let thighLen = 0.22
        let trunkLen = 0.27

        let ankle = { x = 0.52; y = 0.88; z = 0.0 }
        let knee = { x = ankle.x; y = ankle.y - shinLen; z = 0.0 }

        // Hip placed so the interior angle between knee->ankle (straight down)
        // and knee->hip equals kneeAngle; the patient "sits back" as they flex.
        let hip =
            { x = knee.x - thighLen * sin kneeRad
              y = knee.y + thighLen * cos kneeRad
              z = 0.0 }

        let baseLean =
            match mode with
            | GoodForm -> 6.0 + depth * 8.0
            | ShallowDepth -> 5.0 + depth * 6.0
            | ForwardLean -> 8.0 + depth * 34.0

        let leanRad = (baseLean + wobble * 25.0) * pi / 180.0

        let shoulder =
            { x = hip.x + trunkLen * sin leanRad
              y = hip.y - trunkLen * cos leanRad
              z = 0.0 }

        { Shoulder = shoulder
          Hip = hip
          Knee = knee
          Ankle = ankle }
