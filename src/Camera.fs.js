import { item } from "./fable_modules/fable-library-js.4.29.0/Array.js";
import { PoseSample } from "./Simulator.fs.js";

const L_SHOULDER = 11;

const R_SHOULDER = 12;

const L_HIP = 23;

const R_HIP = 24;

const L_KNEE = 25;

const R_KNEE = 26;

const L_ANKLE = 27;

const R_ANKLE = 28;

/**
 * Map a raw MediaPipe landmark array onto the pose sample the dashboard
 * tracks, automatically picking the body side the camera sees best.
 */
export function toSample(lms) {
    if ((lms == null) ? true : (lms.length < 33)) {
        return undefined;
    }
    else {
        const vis = (i) => ((item(i, lms).visibility ?? 1));
        const leftScore = (vis(L_HIP) + vis(L_KNEE)) + vis(L_ANKLE);
        const patternInput = (((vis(R_HIP) + vis(R_KNEE)) + vis(R_ANKLE)) > leftScore) ? [R_SHOULDER, R_HIP, R_KNEE, R_ANKLE] : [L_SHOULDER, L_HIP, L_KNEE, L_ANKLE];
        return new PoseSample(item(patternInput[0], lms), item(patternInput[1], lms), item(patternInput[2], lms), item(patternInput[3], lms));
    }
}

