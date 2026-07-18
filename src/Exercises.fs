namespace Physio

/// Clinical exercise presets a therapist can pick from.
module Exercises =
    open FormEngine

    /// Which joint angle the rep engine scores for this exercise.
    type TrackedJoint =
        | Knee // hip → knee → ankle
        | Hip // shoulder → hip → knee

    type Exercise =
        { Id: string
          Name: string
          Joint: TrackedJoint
          JointLabel: string
          Muscles: string
          Cue: string
          Thresholds: ExerciseThresholds
          TargetReps: int
          Sets: int
          RestSeconds: int }

    let squat =
        { Id = "squat"
          Name = "Bodyweight Squat"
          Joint = Knee
          JointLabel = "Knee flexion · hip → knee → ankle"
          Muscles = "Quadriceps, glutes, hamstrings"
          Cue = "Sit back and down until the knee bends past the target depth, then stand fully tall."
          Thresholds =
            { InflectionAngle = 90.0
              CompleteAngle = 170.0
              MaxSpineDeviation = 20.0
              HoldSeconds = 0.0 }
          TargetReps = 10
          Sets = 3
          RestSeconds = 45 }

    let sitToStand =
        { Id = "sit-to-stand"
          Name = "Sit-to-Stand"
          Joint = Knee
          JointLabel = "Knee flexion · hip → knee → ankle"
          Muscles = "Quadriceps, glutes"
          Cue = "Stand up fully from the chair without using the hands, then sit back down with control."
          Thresholds =
            { InflectionAngle = 95.0
              CompleteAngle = 165.0
              MaxSpineDeviation = 28.0
              HoldSeconds = 0.0 }
          TargetReps = 12
          Sets = 3
          RestSeconds = 45 }

    let kneeExtension =
        { Id = "knee-extension"
          Name = "Seated Knee Extension"
          Joint = Knee
          JointLabel = "Knee extension · hip → knee → ankle"
          Muscles = "Quadriceps"
          Cue = "From sitting, straighten the knee fully, hold briefly, then lower slowly."
          Thresholds =
            { InflectionAngle = 100.0
              CompleteAngle = 160.0
              MaxSpineDeviation = 30.0
              HoldSeconds = 0.0 }
          TargetReps = 15
          Sets = 3
          RestSeconds = 30 }

    let lunge =
        { Id = "lunge"
          Name = "Forward Lunge"
          Joint = Knee
          JointLabel = "Front-knee flexion · hip → knee → ankle"
          Muscles = "Quadriceps, glutes, calf stabilisers"
          Cue = "Step forward and lower until the front knee reaches the target bend, keeping the torso tall."
          Thresholds =
            { InflectionAngle = 95.0
              CompleteAngle = 168.0
              MaxSpineDeviation = 15.0
              HoldSeconds = 0.0 }
          TargetReps = 8
          Sets = 3
          RestSeconds = 45 }

    let stepUp =
        { Id = "step-up"
          Name = "Step-Up"
          Joint = Knee
          JointLabel = "Leading-knee flexion · hip → knee → ankle"
          Muscles = "Quadriceps, glutes"
          Cue = "Foot flat on the step, drive up until the leg is fully straight, then lower with control."
          Thresholds =
            { InflectionAngle = 100.0
              CompleteAngle = 165.0
              MaxSpineDeviation = 25.0
              HoldSeconds = 0.0 }
          TargetReps = 10
          Sets = 3
          RestSeconds = 45 }

    let hamstringCurl =
        { Id = "hamstring-curl"
          Name = "Standing Hamstring Curl"
          Joint = Knee
          JointLabel = "Knee flexion · hip → knee → ankle"
          Muscles = "Hamstrings"
          Cue = "Standing tall, curl the heel up toward the buttock, hold for a second, then lower slowly."
          Thresholds =
            { InflectionAngle = 90.0
              CompleteAngle = 168.0
              MaxSpineDeviation = 15.0
              HoldSeconds = 1.0 }
          TargetReps = 12
          Sets = 3
          RestSeconds = 30 }

    let gluteBridge =
        { Id = "glute-bridge"
          Name = "Glute Bridge"
          Joint = Hip
          JointLabel = "Hip extension · shoulder → hip → knee"
          Muscles = "Glutes, hamstrings, lower back"
          Cue = "Lying on the back with knees bent, lift the hips until shoulders, hips and knees form a line."
          Thresholds =
            { InflectionAngle = 140.0
              CompleteAngle = 165.0
              MaxSpineDeviation = 180.0 // lying down — trunk-lean check is off
              HoldSeconds = 0.0 }
          TargetReps = 12
          Sets = 3
          RestSeconds = 30 }

    let legRaise =
        { Id = "leg-raise"
          Name = "Straight-Leg Raise"
          Joint = Hip
          JointLabel = "Hip flexion · shoulder → hip → knee"
          Muscles = "Hip flexors, quadriceps"
          Cue = "Lying on the back, keep the knee locked straight, lift the leg and hold, then lower slowly."
          Thresholds =
            { InflectionAngle = 140.0
              CompleteAngle = 168.0
              MaxSpineDeviation = 180.0 // lying down — trunk-lean check is off
              HoldSeconds = 2.0 }
          TargetReps = 10
          Sets = 3
          RestSeconds = 30 }

    let all =
        [ squat
          sitToStand
          kneeExtension
          lunge
          stepUp
          hamstringCurl
          gluteBridge
          legRaise ]
