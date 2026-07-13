namespace Physio

/// Clinical exercise presets a therapist can pick from.
module Exercises =
    open FormEngine

    type Exercise =
        { Id: string
          Name: string
          JointLabel: string
          Muscles: string
          Cue: string
          Thresholds: ExerciseThresholds
          TargetReps: int }

    let squat =
        { Id = "squat"
          Name = "Bodyweight Squat"
          JointLabel = "Knee flexion · hip → knee → ankle"
          Muscles = "Quadriceps, glutes, hamstrings"
          Cue = "Sit back and down until the knee bends past the target depth, then stand fully tall."
          Thresholds =
            { InflectionAngle = 90.0
              CompleteAngle = 170.0
              MaxSpineDeviation = 20.0 }
          TargetReps = 10 }

    let sitToStand =
        { Id = "sit-to-stand"
          Name = "Sit-to-Stand"
          JointLabel = "Knee flexion · hip → knee → ankle"
          Muscles = "Quadriceps, glutes"
          Cue = "Stand up fully from the chair without using the hands, then sit back down with control."
          Thresholds =
            { InflectionAngle = 95.0
              CompleteAngle = 165.0
              MaxSpineDeviation = 28.0 }
          TargetReps = 12 }

    let kneeExtension =
        { Id = "knee-extension"
          Name = "Seated Knee Extension"
          JointLabel = "Knee extension · hip → knee → ankle"
          Muscles = "Quadriceps"
          Cue = "From sitting, straighten the knee fully, hold briefly, then lower slowly."
          Thresholds =
            { InflectionAngle = 100.0
              CompleteAngle = 160.0
              MaxSpineDeviation = 30.0 }
          TargetReps = 15 }

    let lunge =
        { Id = "lunge"
          Name = "Forward Lunge"
          JointLabel = "Front-knee flexion · hip → knee → ankle"
          Muscles = "Quadriceps, glutes, calf stabilisers"
          Cue = "Step forward and lower until the front knee reaches the target bend, keeping the torso tall."
          Thresholds =
            { InflectionAngle = 95.0
              CompleteAngle = 168.0
              MaxSpineDeviation = 15.0 }
          TargetReps = 8 }

    let all = [ squat; sitToStand; kneeExtension; lunge ]
