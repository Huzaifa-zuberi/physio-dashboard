import { Record, Union } from "./fable_modules/fable-library-js.4.29.0/Types.js";
import { record_type, int32_type, string_type, union_type } from "./fable_modules/fable-library-js.4.29.0/Reflection.js";
import { ExerciseThresholds, ExerciseThresholds_$reflection } from "./FormEngine.fs.js";
import { ofArray } from "./fable_modules/fable-library-js.4.29.0/List.js";

export class TrackedJoint extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["Knee", "Hip"];
    }
}

export function TrackedJoint_$reflection() {
    return union_type("Physio.Exercises.TrackedJoint", [], TrackedJoint, () => [[], []]);
}

export class Exercise extends Record {
    constructor(Id, Name, Joint, JointLabel, Muscles, Cue, Thresholds, TargetReps, Sets, RestSeconds) {
        super();
        this.Id = Id;
        this.Name = Name;
        this.Joint = Joint;
        this.JointLabel = JointLabel;
        this.Muscles = Muscles;
        this.Cue = Cue;
        this.Thresholds = Thresholds;
        this.TargetReps = (TargetReps | 0);
        this.Sets = (Sets | 0);
        this.RestSeconds = (RestSeconds | 0);
    }
}

export function Exercise_$reflection() {
    return record_type("Physio.Exercises.Exercise", [], Exercise, () => [["Id", string_type], ["Name", string_type], ["Joint", TrackedJoint_$reflection()], ["JointLabel", string_type], ["Muscles", string_type], ["Cue", string_type], ["Thresholds", ExerciseThresholds_$reflection()], ["TargetReps", int32_type], ["Sets", int32_type], ["RestSeconds", int32_type]]);
}

export const squat = new Exercise("squat", "Bodyweight Squat", new TrackedJoint(0, []), "Knee flexion · hip → knee → ankle", "Quadriceps, glutes, hamstrings", "Sit back and down until the knee bends past the target depth, then stand fully tall.", new ExerciseThresholds(90, 170, 20, 0), 10, 3, 45);

export const sitToStand = new Exercise("sit-to-stand", "Sit-to-Stand", new TrackedJoint(0, []), "Knee flexion · hip → knee → ankle", "Quadriceps, glutes", "Stand up fully from the chair without using the hands, then sit back down with control.", new ExerciseThresholds(95, 165, 28, 0), 12, 3, 45);

export const kneeExtension = new Exercise("knee-extension", "Seated Knee Extension", new TrackedJoint(0, []), "Knee extension · hip → knee → ankle", "Quadriceps", "From sitting, straighten the knee fully, hold briefly, then lower slowly.", new ExerciseThresholds(100, 160, 30, 0), 15, 3, 30);

export const lunge = new Exercise("lunge", "Forward Lunge", new TrackedJoint(0, []), "Front-knee flexion · hip → knee → ankle", "Quadriceps, glutes, calf stabilisers", "Step forward and lower until the front knee reaches the target bend, keeping the torso tall.", new ExerciseThresholds(95, 168, 15, 0), 8, 3, 45);

export const stepUp = new Exercise("step-up", "Step-Up", new TrackedJoint(0, []), "Leading-knee flexion · hip → knee → ankle", "Quadriceps, glutes", "Foot flat on the step, drive up until the leg is fully straight, then lower with control.", new ExerciseThresholds(100, 165, 25, 0), 10, 3, 45);

export const hamstringCurl = new Exercise("hamstring-curl", "Standing Hamstring Curl", new TrackedJoint(0, []), "Knee flexion · hip → knee → ankle", "Hamstrings", "Standing tall, curl the heel up toward the buttock, hold for a second, then lower slowly.", new ExerciseThresholds(90, 168, 15, 1), 12, 3, 30);

export const gluteBridge = new Exercise("glute-bridge", "Glute Bridge", new TrackedJoint(1, []), "Hip extension · shoulder → hip → knee", "Glutes, hamstrings, lower back", "Lying on the back with knees bent, lift the hips until shoulders, hips and knees form a line.", new ExerciseThresholds(140, 165, 180, 0), 12, 3, 30);

export const legRaise = new Exercise("leg-raise", "Straight-Leg Raise", new TrackedJoint(1, []), "Hip flexion · shoulder → hip → knee", "Hip flexors, quadriceps", "Lying on the back, keep the knee locked straight, lift the leg and hold, then lower slowly.", new ExerciseThresholds(140, 168, 180, 2), 10, 3, 30);

export const all = ofArray([squat, sitToStand, kneeExtension, lunge, stepUp, hamstringCurl, gluteBridge, legRaise]);

