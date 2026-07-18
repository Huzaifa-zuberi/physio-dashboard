import { Union, Record } from "./fable_modules/fable-library-js.4.29.0/Types.js";
import { bool_type, list_type, int32_type, union_type, record_type, float64_type } from "./fable_modules/fable-library-js.4.29.0/Reflection.js";
import { reverse, cons, empty } from "./fable_modules/fable-library-js.4.29.0/List.js";
import { max, min } from "./fable_modules/fable-library-js.4.29.0/Double.js";

export class ExerciseThresholds extends Record {
    constructor(InflectionAngle, CompleteAngle, MaxSpineDeviation, HoldSeconds) {
        super();
        this.InflectionAngle = InflectionAngle;
        this.CompleteAngle = CompleteAngle;
        this.MaxSpineDeviation = MaxSpineDeviation;
        this.HoldSeconds = HoldSeconds;
    }
}

export function ExerciseThresholds_$reflection() {
    return record_type("Physio.FormEngine.ExerciseThresholds", [], ExerciseThresholds, () => [["InflectionAngle", float64_type], ["CompleteAngle", float64_type], ["MaxSpineDeviation", float64_type], ["HoldSeconds", float64_type]]);
}

export class RepState extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["Positioned", "IncompleteMovement", "Completed"];
    }
}

export function RepState_$reflection() {
    return union_type("Physio.FormEngine.RepState", [], RepState, () => [[], [], []]);
}

export class ViolationCode extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["SpineDeviation", "PartialRange"];
    }
}

export function ViolationCode_$reflection() {
    return union_type("Physio.FormEngine.ViolationCode", [], ViolationCode, () => [[], []]);
}

export function violationCode(_arg) {
    if (_arg.tag === 1) {
        return "V-ROM-02";
    }
    else {
        return "V-SPINE-01";
    }
}

export function violationText(_arg) {
    if (_arg.tag === 1) {
        return "Movement did not reach the target depth";
    }
    else {
        return "Excessive forward lean detected";
    }
}

export class Violation extends Record {
    constructor(Code, AtMs) {
        super();
        this.Code = Code;
        this.AtMs = AtMs;
    }
}

export function Violation_$reflection() {
    return record_type("Physio.FormEngine.Violation", [], Violation, () => [["Code", ViolationCode_$reflection()], ["AtMs", float64_type]]);
}

export class Frame extends Record {
    constructor(JointAngle, SpineDeviation, TimeMs) {
        super();
        this.JointAngle = JointAngle;
        this.SpineDeviation = SpineDeviation;
        this.TimeMs = TimeMs;
    }
}

export function Frame_$reflection() {
    return record_type("Physio.FormEngine.Frame", [], Frame, () => [["JointAngle", float64_type], ["SpineDeviation", float64_type], ["TimeMs", float64_type]]);
}

export class FrameEvent extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["RepCompleted", "PartialRepDetected", "HoldTooShort", "ViolationRegistered"];
    }
}

export function FrameEvent_$reflection() {
    return union_type("Physio.FormEngine.FrameEvent", [], FrameEvent, () => [[], [], [], [["Item", ViolationCode_$reflection()]]]);
}

export class EngineState extends Record {
    constructor(RepState, RepCount, PartialReps, Violations, DeepestAngle, HeldMs, LastMs, SpineEpisodeActive) {
        super();
        this.RepState = RepState;
        this.RepCount = (RepCount | 0);
        this.PartialReps = (PartialReps | 0);
        this.Violations = Violations;
        this.DeepestAngle = DeepestAngle;
        this.HeldMs = HeldMs;
        this.LastMs = LastMs;
        this.SpineEpisodeActive = SpineEpisodeActive;
    }
}

export function EngineState_$reflection() {
    return record_type("Physio.FormEngine.EngineState", [], EngineState, () => [["RepState", RepState_$reflection()], ["RepCount", int32_type], ["PartialReps", int32_type], ["Violations", list_type(Violation_$reflection())], ["DeepestAngle", float64_type], ["HeldMs", float64_type], ["LastMs", float64_type], ["SpineEpisodeActive", bool_type]]);
}

export const initial = new EngineState(new RepState(0, []), 0, 0, empty(), 180, 0, 0, false);

const engagementMargin = 20;

const spineRecoveryFactor = 0.8;

export function processFrame(t, state, frame) {
    let events = empty();
    let s;
    if (frame.SpineDeviation > t.MaxSpineDeviation) {
        if (state.SpineEpisodeActive) {
            s = state;
        }
        else {
            events = cons(new FrameEvent(3, [new ViolationCode(0, [])]), events);
            s = (new EngineState(state.RepState, state.RepCount, state.PartialReps, cons(new Violation(new ViolationCode(0, []), frame.TimeMs), state.Violations), state.DeepestAngle, state.HeldMs, state.LastMs, true));
        }
    }
    else {
        s = ((frame.SpineDeviation < (t.MaxSpineDeviation * spineRecoveryFactor)) ? (new EngineState(state.RepState, state.RepCount, state.PartialReps, state.Violations, state.DeepestAngle, state.HeldMs, state.LastMs, false)) : state);
    }
    const engagement = t.CompleteAngle - engagementMargin;
    const angle = frame.JointAngle;
    const dt = min(250, max(0, frame.TimeMs - s.LastMs));
    let next;
    const matchValue = s.RepState;
    switch (matchValue.tag) {
        case 1: {
            if (angle >= t.CompleteAngle) {
                if (s.DeepestAngle > t.InflectionAngle) {
                    events = cons(new FrameEvent(1, []), events);
                    next = (new EngineState(new RepState(0, []), s.RepCount, s.PartialReps + 1, s.Violations, 180, s.HeldMs, s.LastMs, s.SpineEpisodeActive));
                }
                else if (s.HeldMs < (t.HoldSeconds * 1000)) {
                    events = cons(new FrameEvent(2, []), events);
                    next = (new EngineState(new RepState(0, []), s.RepCount, s.PartialReps + 1, s.Violations, 180, s.HeldMs, s.LastMs, s.SpineEpisodeActive));
                }
                else {
                    events = cons(new FrameEvent(0, []), events);
                    next = (new EngineState(new RepState(2, []), s.RepCount + 1, s.PartialReps, s.Violations, 180, s.HeldMs, s.LastMs, s.SpineEpisodeActive));
                }
            }
            else {
                next = (new EngineState(s.RepState, s.RepCount, s.PartialReps, s.Violations, min(s.DeepestAngle, angle), (angle <= t.InflectionAngle) ? (s.HeldMs + dt) : s.HeldMs, s.LastMs, s.SpineEpisodeActive));
            }
            break;
        }
        case 2: {
            next = ((angle < engagement) ? (new EngineState(new RepState(1, []), s.RepCount, s.PartialReps, s.Violations, angle, 0, s.LastMs, s.SpineEpisodeActive)) : (new EngineState(new RepState(0, []), s.RepCount, s.PartialReps, s.Violations, s.DeepestAngle, s.HeldMs, s.LastMs, s.SpineEpisodeActive)));
            break;
        }
        default:
            next = ((angle < engagement) ? (new EngineState(new RepState(1, []), s.RepCount, s.PartialReps, s.Violations, angle, 0, s.LastMs, s.SpineEpisodeActive)) : s);
    }
    return [new EngineState(next.RepState, next.RepCount, next.PartialReps, next.Violations, next.DeepestAngle, next.HeldMs, frame.TimeMs, next.SpineEpisodeActive), reverse(events)];
}

