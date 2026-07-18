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

    // ------------------------------------------------------------------
    // Perfect-form demo motions, one per exercise preset. These drive the
    // "how it should look" coach animation with the same landmark math the
    // engine scores, so demo and scoring can never disagree.
    // ------------------------------------------------------------------

    /// Rising from a chair and sitting back down: knee 168° ↔ 92°,
    /// with the natural forward lean of a stand-up.
    let private sitToStandSample (t: float) : PoseSample =
        let period = 4.0
        let d = (1.0 - cos (2.0 * pi * t / period)) / 2.0
        let kneeAngle = 168.0 - d * 76.0
        let kneeRad = kneeAngle * pi / 180.0
        let ankle = { x = 0.55; y = 0.88; z = 0.0 }
        let knee = { x = ankle.x; y = ankle.y - 0.20; z = 0.0 }

        let hip =
            { x = knee.x - 0.22 * sin kneeRad
              y = knee.y + 0.22 * cos kneeRad
              z = 0.0 }

        let lean = (10.0 + d * 14.0) * pi / 180.0

        let shoulder =
            { x = hip.x + 0.27 * sin lean
              y = hip.y - 0.27 * cos lean
              z = 0.0 }

        { Shoulder = shoulder
          Hip = hip
          Knee = knee
          Ankle = ankle }

    /// Seated on a bench, straightening the knee: 90° ↔ 168°,
    /// thigh horizontal, trunk upright.
    let private kneeExtensionSample (t: float) : PoseSample =
        let period = 3.6
        let d = (1.0 - cos (2.0 * pi * t / period)) / 2.0
        let kneeAngle = 90.0 + d * 78.0
        let a = kneeAngle * pi / 180.0
        let hip = { x = 0.40; y = 0.55; z = 0.0 }
        let knee = { x = hip.x + 0.20; y = hip.y; z = 0.0 }

        // Shin swings from straight down (90°) to nearly forward (168°),
        // keeping the interior knee angle exactly `kneeAngle`.
        let ankle =
            { x = knee.x - 0.19 * cos a
              y = knee.y + 0.19 * sin a
              z = 0.0 }

        let lean = (4.0 + 2.0 * sin (t * 1.7)) * pi / 180.0

        let shoulder =
            { x = hip.x + 0.27 * sin lean
              y = hip.y - 0.27 * cos lean
              z = 0.0 }

        { Shoulder = shoulder
          Hip = hip
          Knee = knee
          Ankle = ankle }

    /// Forward lunge on the front leg: knee 172° ↔ 92°, shin tilting
    /// forward while the torso stays tall.
    let private lungeSample (t: float) : PoseSample =
        let period = 3.6
        let d = (1.0 - cos (2.0 * pi * t / period)) / 2.0
        let kneeAngle = 172.0 - d * 80.0
        let a = kneeAngle * pi / 180.0
        let phi = d * 20.0 * pi / 180.0
        let ankle = { x = 0.58; y = 0.88; z = 0.0 }

        let knee =
            { x = ankle.x + 0.20 * sin phi
              y = ankle.y - 0.20 * cos phi
              z = 0.0 }

        // Rotate the knee->ankle direction by the interior angle to place the hip.
        let kax = -sin phi
        let kay = cos phi
        let hx = kax * cos a - kay * sin a
        let hy = kax * sin a + kay * cos a

        let hip =
            { x = knee.x + 0.22 * hx
              y = knee.y + 0.22 * hy
              z = 0.0 }

        let lean = (6.0 + d * 6.0) * pi / 180.0

        let shoulder =
            { x = hip.x + 0.27 * sin lean
              y = hip.y - 0.27 * cos lean
              z = 0.0 }

        { Shoulder = shoulder
          Hip = hip
          Knee = knee
          Ankle = ankle }

    /// Standing on a step, driving up to full extension: knee 168° ↔ 96°.
    let private stepUpSample (t: float) : PoseSample =
        let period = 3.6
        let d = (1.0 - cos (2.0 * pi * t / period)) / 2.0
        let kneeAngle = 168.0 - d * 72.0
        let kneeRad = kneeAngle * pi / 180.0
        let ankle = { x = 0.55; y = 0.835; z = 0.0 } // foot up on the step
        let knee = { x = ankle.x; y = ankle.y - 0.20; z = 0.0 }

        let hip =
            { x = knee.x - 0.22 * sin kneeRad
              y = knee.y + 0.22 * cos kneeRad
              z = 0.0 }

        let lean = (8.0 + d * 10.0) * pi / 180.0

        let shoulder =
            { x = hip.x + 0.27 * sin lean
              y = hip.y - 0.27 * cos lean
              z = 0.0 }

        { Shoulder = shoulder
          Hip = hip
          Knee = knee
          Ankle = ankle }

    /// Standing tall, curling the heel toward the buttock: knee 174° ↔ 62°.
    let private hamstringCurlSample (t: float) : PoseSample =
        let period = 3.2
        let d = (1.0 - cos (2.0 * pi * t / period)) / 2.0
        let kneeAngle = 174.0 - d * 112.0
        let a = kneeAngle * pi / 180.0
        let hip = { x = 0.50; y = 0.48; z = 0.0 }
        let knee = { x = hip.x; y = hip.y + 0.20; z = 0.0 } // thigh stays vertical

        // Shin swings back and up while the interior knee angle equals `kneeAngle`.
        let ankle =
            { x = knee.x - 0.19 * sin a
              y = knee.y + 0.19 * cos a
              z = 0.0 }

        let lean = (4.0 + 2.0 * sin (t * 1.9)) * pi / 180.0

        let shoulder =
            { x = hip.x + 0.27 * sin lean
              y = hip.y - 0.27 * cos lean
              z = 0.0 }

        { Shoulder = shoulder
          Hip = hip
          Knee = knee
          Ankle = ankle }

    /// Lying on the back, lifting the hips into a bridge line.
    let private gluteBridgeSample (t: float) : PoseSample =
        let period = 3.6
        let d = (1.0 - cos (2.0 * pi * t / period)) / 2.0
        let shoulder = { x = 0.28; y = 0.84; z = 0.0 }
        let knee = { x = 0.60; y = 0.70; z = 0.0 } // knees bent, feet planted
        let ankle = { x = 0.64; y = 0.86; z = 0.0 }

        // Hip rises from the floor toward the shoulder-knee line.
        let hip =
            { x = 0.45 + d * 0.006
              y = 0.85 - d * 0.082
              z = 0.0 }

        { Shoulder = shoulder
          Hip = hip
          Knee = knee
          Ankle = ankle }

    /// Lying on the back, raising one straight leg: leg 0° ↔ 45° off the floor.
    let private legRaiseSample (t: float) : PoseSample =
        let period = 3.6
        let d = (1.0 - cos (2.0 * pi * t / period)) / 2.0
        let theta = d * 45.0 * pi / 180.0
        let shoulder = { x = 0.25; y = 0.84; z = 0.0 }
        let hip = { x = 0.44; y = 0.85; z = 0.0 }

        let knee =
            { x = hip.x + 0.20 * cos theta
              y = hip.y - 0.20 * sin theta
              z = 0.0 }

        let ankle =
            { x = hip.x + 0.38 * cos theta
              y = hip.y - 0.38 * sin theta
              z = 0.0 }

        { Shoulder = shoulder
          Hip = hip
          Knee = knee
          Ankle = ankle }

    /// JS-friendly entry point for the coach animation: the perfect-form
    /// motion for the given exercise preset at time t.
    let demoSample (exerciseId: string) (t: float) : PoseSample =
        match exerciseId with
        | "sit-to-stand" -> sitToStandSample t
        | "knee-extension" -> kneeExtensionSample t
        | "lunge" -> lungeSample t
        | "step-up" -> stepUpSample t
        | "hamstring-curl" -> hamstringCurlSample t
        | "glute-bridge" -> gluteBridgeSample t
        | "leg-raise" -> legRaiseSample t
        | _ -> sample GoodForm t

    /// Sit-to-Stand: starts seated (knee ~95°), stands up (~165°), sits back.
    let sampleSitToStand (t: float) : PoseSample =
        let raw = (1.0 - cos (2.0 * pi * t / 3.6)) / 2.0
        let wobble = 0.015 * sin (t * 6.8)
        let depth = max 0.0 (min 1.0 (raw + wobble * 0.3))

        // Knee: ~165° standing, ~95° seated
        let kneeAngle = 165.0 - depth * 70.0
        let kneeRad = kneeAngle * pi / 180.0

        let shinLen = 0.20
        let thighLen = 0.22
        let trunkLen = 0.27

        let ankle = { x = 0.52; y = 0.88; z = 0.0 }
        let knee = { x = ankle.x; y = ankle.y - shinLen; z = 0.0 }
        let hip =
            { x = knee.x - thighLen * sin kneeRad
              y = knee.y + thighLen * cos kneeRad
              z = 0.0 }

        let leanRad = (5.0 + depth * 10.0 + wobble * 20.0) * pi / 180.0

        let shoulder =
            { x = hip.x + trunkLen * sin leanRad
              y = hip.y - trunkLen * cos leanRad
              z = 0.0 }

        { Shoulder = shoulder; Hip = hip; Knee = knee; Ankle = ankle }

    /// Seated Knee Extension: hip/shoulder stay still, lower leg swings.
    let sampleKneeExtension (t: float) : PoseSample =
        let raw = (1.0 - cos (2.0 * pi * t / 3.0)) / 2.0
        let wobble = 0.010 * sin (t * 7.5)
        let depth = max 0.0 (min 1.0 (raw + wobble * 0.3))

        // When depth=0: knee bent ~100°; depth=1: knee straight ~160°
        let kneeAngle = 100.0 + depth * 60.0
        let kneeRad = kneeAngle * pi / 180.0

        let shinLen = 0.20
        let thighLen = 0.22
        let trunkLen = 0.27

        // Fixed seated position: hip at a seated height
        let hip = { x = 0.46; y = 0.61; z = 0.0 }
        // Thigh goes mostly forward from hip
        let thighAngle = 80.0 * pi / 180.0
        let knee =
            { x = hip.x + thighLen * sin thighAngle
              y = hip.y + thighLen * cos thighAngle
              z = 0.0 }
        // Shin angle relative to thigh direction
        let shinAngle = thighAngle + (pi - kneeRad)
        let ankle =
            { x = knee.x + shinLen * sin shinAngle
              y = knee.y + shinLen * cos shinAngle
              z = 0.0 }

        // Upright trunk
        let leanRad = (3.0 + wobble * 12.0) * pi / 180.0
        let shoulder =
            { x = hip.x + trunkLen * sin leanRad
              y = hip.y - trunkLen * cos leanRad
              z = 0.0 }

        { Shoulder = shoulder; Hip = hip; Knee = knee; Ankle = ankle }

    /// Forward Lunge: step forward, front knee dips, push back up.
    let sampleLunge (t: float) : PoseSample =
        let raw = (1.0 - cos (2.0 * pi * t / 3.8)) / 2.0
        let wobble = 0.012 * sin (t * 7.0)
        let depth = max 0.0 (min 1.0 (raw + wobble * 0.3))

        let shinLen = 0.20
        let thighLen = 0.22
        let trunkLen = 0.27

        let ankle = { x = 0.58; y = 0.88; z = 0.0 }
        // Hip drops straight down from 0.50 to 0.68
        let hip = { x = 0.42; y = 0.50 + depth * 0.18; z = 0.0 }
        
        let dx = ankle.x - hip.x
        let dy = ankle.y - hip.y
        let d = sqrt(dx*dx + dy*dy)
        let cosAlpha = (thighLen*thighLen + d*d - shinLen*shinLen) / (2.0 * thighLen * d)
        let alpha = acos (max -1.0 (min 1.0 cosAlpha))
        let baseAngle = atan2 dy dx
        let thighAngle = baseAngle - alpha
        
        let knee = 
            { x = hip.x + thighLen * cos thighAngle
              y = hip.y + thighLen * sin thighAngle
              z = 0.0 }

        // Trunk stays very upright in a good lunge
        let leanRad = (2.0 + depth * 4.0 + wobble * 10.0) * pi / 180.0

        let shoulder =
            { x = hip.x + trunkLen * sin leanRad
              y = hip.y - trunkLen * cos leanRad
              z = 0.0 }

        { Shoulder = shoulder; Hip = hip; Knee = knee; Ankle = ankle }
