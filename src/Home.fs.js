import { Record } from "./fable_modules/fable-library-js.4.29.0/Types.js";
import { record_type, bool_type, int32_type } from "./fable_modules/fable-library-js.4.29.0/Reflection.js";
import { Frame, ExerciseThresholds, processFrame, initial } from "./FormEngine.fs.js";
import { length } from "./fable_modules/fable-library-js.4.29.0/List.js";

export class HomeStatus extends Record {
    constructor(reps, partials, alerts, inPosition) {
        super();
        this.reps = (reps | 0);
        this.partials = (partials | 0);
        this.alerts = (alerts | 0);
        this.inPosition = inPosition;
    }
}

export function HomeStatus_$reflection() {
    return record_type("Physio.Home.HomeStatus", [], HomeStatus, () => [["reps", int32_type], ["partials", int32_type], ["alerts", int32_type], ["inPosition", bool_type]]);
}

let st = initial;

export function reset() {
    st = initial;
}

/**
 * One frame: thresholds + measured angles in, current counts out.
 */
export function step(inflection, complete, maxSpine, holdSeconds, angle, spine, timeMs) {
    const s = processFrame(new ExerciseThresholds(inflection, complete, maxSpine, holdSeconds), st, new Frame(angle, spine, timeMs))[0];
    st = s;
    return new HomeStatus(s.RepCount, s.PartialReps, length(s.Violations), angle <= inflection);
}

