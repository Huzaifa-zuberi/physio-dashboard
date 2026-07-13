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

