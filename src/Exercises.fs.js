import { Record } from "./fable_modules/fable-library-js.4.29.0/Types.js";
import { record_type, int32_type, string_type } from "./fable_modules/fable-library-js.4.29.0/Reflection.js";
import { ExerciseThresholds, ExerciseThresholds_$reflection } from "./FormEngine.fs.js";
import { ofArray } from "./fable_modules/fable-library-js.4.29.0/List.js";

export class Exercise extends Record {
    constructor(Id, Name, JointLabel, Muscles, Cue, Thresholds, TargetReps) {
        super();
        this.Id = Id;
        this.Name = Name;
        this.JointLabel = JointLabel;
        this.Muscles = Muscles;
        this.Cue = Cue;
        this.Thresholds = Thresholds;
        this.TargetReps = (TargetReps | 0);
    }
}

export function Exercise_$reflection() {
    return record_type("Physio.Exercises.Exercise", [], Exercise, () => [["Id", string_type], ["Name", string_type], ["JointLabel", string_type], ["Muscles", string_type], ["Cue", string_type], ["Thresholds", ExerciseThresholds_$reflection()], ["TargetReps", int32_type]]);
}

export const squat = new Exercise("squat", "Bodyweight Squat", "Knee flexion · hip → knee → ankle", "Quadriceps, glutes, hamstrings", "Sit back and down until the knee bends past the target depth, then stand fully tall.", new ExerciseThresholds(90, 170, 20), 10);

export const sitToStand = new Exercise("sit-to-stand", "Sit-to-Stand", "Knee flexion · hip → knee → ankle", "Quadriceps, glutes", "Stand up fully from the chair without using the hands, then sit back down with control.", new ExerciseThresholds(95, 165, 28), 12);

export const kneeExtension = new Exercise("knee-extension", "Seated Knee Extension", "Knee extension · hip → knee → ankle", "Quadriceps", "From sitting, straighten the knee fully, hold briefly, then lower slowly.", new ExerciseThresholds(100, 160, 30), 15);

export const lunge = new Exercise("lunge", "Forward Lunge", "Front-knee flexion · hip → knee → ankle", "Quadriceps, glutes, calf stabilisers", "Step forward and lower until the front knee reaches the target bend, keeping the torso tall.", new ExerciseThresholds(95, 168, 15), 8);

export const all = ofArray([squat, sitToStand, kneeExtension, lunge]);

