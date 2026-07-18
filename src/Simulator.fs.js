import { Record, Union } from "./fable_modules/fable-library-js.4.29.0/Types.js";
import { record_type, union_type } from "./fable_modules/fable-library-js.4.29.0/Reflection.js";
import { Landmark, Landmark_$reflection } from "./PoseMath.fs.js";
import { min, max } from "./fable_modules/fable-library-js.4.29.0/Double.js";

export class SimMode extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["GoodForm", "ShallowDepth", "ForwardLean"];
    }
}

export function SimMode_$reflection() {
    return union_type("Physio.Simulator.SimMode", [], SimMode, () => [[], [], []]);
}

export function modeName(_arg) {
    switch (_arg.tag) {
        case 1:
            return "Shallow reps";
        case 2:
            return "Forward lean";
        default:
            return "Good form";
    }
}

export class PoseSample extends Record {
    constructor(Shoulder, Hip, Knee, Ankle) {
        super();
        this.Shoulder = Shoulder;
        this.Hip = Hip;
        this.Knee = Knee;
        this.Ankle = Ankle;
    }
}

export function PoseSample_$reflection() {
    return record_type("Physio.Simulator.PoseSample", [], PoseSample, () => [["Shoulder", Landmark_$reflection()], ["Hip", Landmark_$reflection()], ["Knee", Landmark_$reflection()], ["Ankle", Landmark_$reflection()]]);
}

const pi = 3.141592653589793;

const repPeriod = 3.2;

/**
 * Landmarks for simulation time `t` (seconds since simulation start).
 */
export function sample(mode, t) {
    const raw = (1 - Math.cos(((2 * pi) * t) / repPeriod)) / 2;
    const wobble = 0.015 * Math.sin(t * 7.3);
    const depth = max(0, min(1, ((mode.tag === 1) ? (raw * 0.55) : ((mode.tag === 2) ? raw : raw)) + (wobble * 0.3)));
    const kneeRad = ((176 - (depth * 108)) * pi) / 180;
    const ankle = new Landmark(0.52, 0.88, 0);
    const knee = new Landmark(ankle.x, ankle.y - 0.2, 0);
    const hip = new Landmark(knee.x - (0.22 * Math.sin(kneeRad)), knee.y + (0.22 * Math.cos(kneeRad)), 0);
    const leanRad = ((((mode.tag === 1) ? (5 + (depth * 6)) : ((mode.tag === 2) ? (8 + (depth * 34)) : (6 + (depth * 8)))) + (wobble * 25)) * pi) / 180;
    return new PoseSample(new Landmark(hip.x + (0.27 * Math.sin(leanRad)), hip.y - (0.27 * Math.cos(leanRad)), 0), hip, knee, ankle);
}

function sitToStandSample(t) {
    const d = (1 - Math.cos(((2 * pi) * t) / 4)) / 2;
    const kneeRad = ((168 - (d * 76)) * pi) / 180;
    const ankle = new Landmark(0.55, 0.88, 0);
    const knee = new Landmark(ankle.x, ankle.y - 0.2, 0);
    const hip = new Landmark(knee.x - (0.22 * Math.sin(kneeRad)), knee.y + (0.22 * Math.cos(kneeRad)), 0);
    const lean = ((10 + (d * 14)) * pi) / 180;
    return new PoseSample(new Landmark(hip.x + (0.27 * Math.sin(lean)), hip.y - (0.27 * Math.cos(lean)), 0), hip, knee, ankle);
}

function kneeExtensionSample(t) {
    const a = ((90 + (((1 - Math.cos(((2 * pi) * t) / 3.6)) / 2) * 78)) * pi) / 180;
    const hip = new Landmark(0.4, 0.55, 0);
    const knee = new Landmark(hip.x + 0.2, hip.y, 0);
    const ankle = new Landmark(knee.x - (0.19 * Math.cos(a)), knee.y + (0.19 * Math.sin(a)), 0);
    const lean = ((4 + (2 * Math.sin(t * 1.7))) * pi) / 180;
    return new PoseSample(new Landmark(hip.x + (0.27 * Math.sin(lean)), hip.y - (0.27 * Math.cos(lean)), 0), hip, knee, ankle);
}

function lungeSample(t) {
    const d = (1 - Math.cos(((2 * pi) * t) / 3.6)) / 2;
    const a = ((172 - (d * 80)) * pi) / 180;
    const phi = ((d * 20) * pi) / 180;
    const ankle = new Landmark(0.58, 0.88, 0);
    const knee = new Landmark(ankle.x + (0.2 * Math.sin(phi)), ankle.y - (0.2 * Math.cos(phi)), 0);
    const kax = -Math.sin(phi);
    const kay = Math.cos(phi);
    const hip = new Landmark(knee.x + (0.22 * ((kax * Math.cos(a)) - (kay * Math.sin(a)))), knee.y + (0.22 * ((kax * Math.sin(a)) + (kay * Math.cos(a)))), 0);
    const lean = ((6 + (d * 6)) * pi) / 180;
    return new PoseSample(new Landmark(hip.x + (0.27 * Math.sin(lean)), hip.y - (0.27 * Math.cos(lean)), 0), hip, knee, ankle);
}

function stepUpSample(t) {
    const d = (1 - Math.cos(((2 * pi) * t) / 3.6)) / 2;
    const kneeRad = ((168 - (d * 72)) * pi) / 180;
    const ankle = new Landmark(0.55, 0.835, 0);
    const knee = new Landmark(ankle.x, ankle.y - 0.2, 0);
    const hip = new Landmark(knee.x - (0.22 * Math.sin(kneeRad)), knee.y + (0.22 * Math.cos(kneeRad)), 0);
    const lean = ((8 + (d * 10)) * pi) / 180;
    return new PoseSample(new Landmark(hip.x + (0.27 * Math.sin(lean)), hip.y - (0.27 * Math.cos(lean)), 0), hip, knee, ankle);
}

function hamstringCurlSample(t) {
    const a = ((174 - (((1 - Math.cos(((2 * pi) * t) / 3.2)) / 2) * 112)) * pi) / 180;
    const hip = new Landmark(0.5, 0.48, 0);
    const knee = new Landmark(hip.x, hip.y + 0.2, 0);
    const ankle = new Landmark(knee.x - (0.19 * Math.sin(a)), knee.y + (0.19 * Math.cos(a)), 0);
    const lean = ((4 + (2 * Math.sin(t * 1.9))) * pi) / 180;
    return new PoseSample(new Landmark(hip.x + (0.27 * Math.sin(lean)), hip.y - (0.27 * Math.cos(lean)), 0), hip, knee, ankle);
}

function gluteBridgeSample(t) {
    const d = (1 - Math.cos(((2 * pi) * t) / 3.6)) / 2;
    return new PoseSample(new Landmark(0.28, 0.84, 0), new Landmark(0.45 + (d * 0.006), 0.85 - (d * 0.082), 0), new Landmark(0.6, 0.7, 0), new Landmark(0.64, 0.86, 0));
}

function legRaiseSample(t) {
    const theta = ((((1 - Math.cos(((2 * pi) * t) / 3.6)) / 2) * 45) * pi) / 180;
    const hip = new Landmark(0.44, 0.85, 0);
    return new PoseSample(new Landmark(0.25, 0.84, 0), hip, new Landmark(hip.x + (0.2 * Math.cos(theta)), hip.y - (0.2 * Math.sin(theta)), 0), new Landmark(hip.x + (0.38 * Math.cos(theta)), hip.y - (0.38 * Math.sin(theta)), 0));
}

/**
 * JS-friendly entry point for the coach animation: the perfect-form
 * motion for the given exercise preset at time t.
 */
export function demoSample(exerciseId, t) {
    switch (exerciseId) {
        case "sit-to-stand":
            return sitToStandSample(t);
        case "knee-extension":
            return kneeExtensionSample(t);
        case "lunge":
            return lungeSample(t);
        case "step-up":
            return stepUpSample(t);
        case "hamstring-curl":
            return hamstringCurlSample(t);
        case "glute-bridge":
            return gluteBridgeSample(t);
        case "leg-raise":
            return legRaiseSample(t);
        default:
            return sample(new SimMode(0, []), t);
    }
}

/**
 * Sit-to-Stand: starts seated (knee ~95°), stands up (~165°), sits back.
 */
export function sampleSitToStand(t) {
    const raw = (1 - Math.cos(((2 * pi) * t) / 3.6)) / 2;
    const wobble = 0.015 * Math.sin(t * 6.8);
    const depth = max(0, min(1, raw + (wobble * 0.3)));
    const kneeRad = ((165 - (depth * 70)) * pi) / 180;
    const ankle = new Landmark(0.52, 0.88, 0);
    const knee = new Landmark(ankle.x, ankle.y - 0.2, 0);
    const hip = new Landmark(knee.x - (0.22 * Math.sin(kneeRad)), knee.y + (0.22 * Math.cos(kneeRad)), 0);
    const leanRad = (((5 + (depth * 10)) + (wobble * 20)) * pi) / 180;
    return new PoseSample(new Landmark(hip.x + (0.27 * Math.sin(leanRad)), hip.y - (0.27 * Math.cos(leanRad)), 0), hip, knee, ankle);
}

/**
 * Seated Knee Extension: hip/shoulder stay still, lower leg swings.
 */
export function sampleKneeExtension(t) {
    const raw = (1 - Math.cos(((2 * pi) * t) / 3)) / 2;
    const wobble = 0.01 * Math.sin(t * 7.5);
    const kneeRad = ((100 + (max(0, min(1, raw + (wobble * 0.3))) * 60)) * pi) / 180;
    const hip = new Landmark(0.46, 0.61, 0);
    const thighAngle = (80 * pi) / 180;
    const knee = new Landmark(hip.x + (0.22 * Math.sin(thighAngle)), hip.y + (0.22 * Math.cos(thighAngle)), 0);
    const shinAngle = thighAngle + (pi - kneeRad);
    const ankle = new Landmark(knee.x + (0.2 * Math.sin(shinAngle)), knee.y + (0.2 * Math.cos(shinAngle)), 0);
    const leanRad = ((3 + (wobble * 12)) * pi) / 180;
    return new PoseSample(new Landmark(hip.x + (0.27 * Math.sin(leanRad)), hip.y - (0.27 * Math.cos(leanRad)), 0), hip, knee, ankle);
}

/**
 * Forward Lunge: step forward, front knee dips, push back up.
 */
export function sampleLunge(t) {
    const raw = (1 - Math.cos(((2 * pi) * t) / 3.8)) / 2;
    const wobble = 0.012 * Math.sin(t * 7);
    const depth = max(0, min(1, raw + (wobble * 0.3)));
    const ankle = new Landmark(0.58, 0.88, 0);
    const hip = new Landmark(0.42, 0.5 + (depth * 0.18), 0);
    const dx = ankle.x - hip.x;
    const dy = ankle.y - hip.y;
    const d = Math.sqrt((dx * dx) + (dy * dy));
    const cosAlpha = (((0.22 * 0.22) + (d * d)) - (0.2 * 0.2)) / ((2 * 0.22) * d);
    const alpha = Math.acos(max(-1, min(1, cosAlpha)));
    const thighAngle = Math.atan2(dy, dx) - alpha;
    const knee = new Landmark(hip.x + (0.22 * Math.cos(thighAngle)), hip.y + (0.22 * Math.sin(thighAngle)), 0);
    const leanRad = (((2 + (depth * 4)) + (wobble * 10)) * pi) / 180;
    return new PoseSample(new Landmark(hip.x + (0.27 * Math.sin(leanRad)), hip.y - (0.27 * Math.cos(leanRad)), 0), hip, knee, ankle);
}

