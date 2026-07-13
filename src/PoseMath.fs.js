import { Record } from "./fable_modules/fable-library-js.4.29.0/Types.js";
import { record_type, float64_type } from "./fable_modules/fable-library-js.4.29.0/Reflection.js";
import { min, max } from "./fable_modules/fable-library-js.4.29.0/Double.js";

export class Landmark extends Record {
    constructor(x, y, z) {
        super();
        this.x = x;
        this.y = y;
        this.z = z;
    }
}

export function Landmark_$reflection() {
    return record_type("Physio.PoseMath.Landmark", [], Landmark, () => [["x", float64_type], ["y", float64_type], ["z", float64_type]]);
}

export function Vector_sub(a, b) {
    return new Landmark(a.x - b.x, a.y - b.y, a.z - b.z);
}

/**
 * Dot product projected onto the camera plane (2D).
 */
export function Vector_dot2D(u, v) {
    return (u.x * v.x) + (u.y * v.y);
}

export function Vector_mag2D(u) {
    return Math.sqrt((u.x * u.x) + (u.y * u.y));
}

const epsilon = 1E-09;

export function radToDeg(r) {
    return (r * 180) / 3.141592653589793;
}

/**
 * Interior joint angle at `vertex` formed by the rays vertex->a and
 * vertex->c, projected on the camera plane. Result is absolute degrees
 * in [0, 180]. Degenerate input (coincident points) yields 0, never NaN.
 */
export function jointAngle(a, vertex, c) {
    const u = Vector_sub(a, vertex);
    const v = Vector_sub(c, vertex);
    const mu = Vector_mag2D(u);
    const mv = Vector_mag2D(v);
    if ((mu < epsilon) ? true : (mv < epsilon)) {
        return 0;
    }
    else {
        const clamped = max(-1, min(1, Vector_dot2D(u, v) / (mu * mv)));
        const deg = Math.abs(radToDeg(Math.acos(clamped)));
        if (Number.isNaN(deg)) {
            return 0;
        }
        else {
            return deg;
        }
    }
}

/**
 * Deviation of the trunk line (shoulder -> hip) from vertical, in degrees.
 * 0 = perfectly upright. Uses image coordinates where y grows downward.
 */
export function trunkDeviation(shoulder, hip) {
    const dx = shoulder.x - hip.x;
    const dy = shoulder.y - hip.y;
    const m = Math.sqrt((dx * dx) + (dy * dy));
    if (m < epsilon) {
        return 0;
    }
    else {
        const cosT = max(-1, min(1, -dy / m));
        const deg = radToDeg(Math.acos(cosT));
        if (Number.isNaN(deg)) {
            return 0;
        }
        else {
            return deg;
        }
    }
}

export function midpoint(a, b) {
    return new Landmark((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}

