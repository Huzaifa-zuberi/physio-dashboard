import { Record, Union } from "./fable_modules/fable-library-js.4.29.0/Types.js";
import { array_type, option_type, lambda_type, unit_type, list_type, float64_type, bool_type, record_type, int32_type, string_type, union_type } from "./fable_modules/fable-library-js.4.29.0/Reflection.js";
import { SimMode, sample, SimMode_$reflection } from "./Simulator.fs.js";
import { all, squat, Exercise_$reflection } from "./Exercises.fs.js";
import { Frame, processFrame, violationText, violationCode, initial, EngineState_$reflection } from "./FormEngine.fs.js";
import { trunkDeviation, jointAngle, Landmark_$reflection } from "./PoseMath.fs.js";
import { mapIndexed, isEmpty, filter, singleton, tryFind, truncate, cons, fold, append, pairwise, map, average, reverse, length, toArray, ofArray, empty } from "./fable_modules/fable-library-js.4.29.0/List.js";
import { Cmd_none, Cmd_ofEffect } from "./fable_modules/Fable.Elmish.4.4.0/cmd.fs.js";
import { replace, join, printf, toText } from "./fable_modules/fable-library-js.4.29.0/String.js";
import { now as now_1, toString } from "./fable_modules/fable-library-js.4.29.0/Date.js";
import { saveText } from "./Report.fs.js";
import { startRemotePose, startPose, setSkeletonTone } from "./pose.js";
import { max, min } from "./fable_modules/fable-library-js.4.29.0/Double.js";
import { toSample } from "./Camera.fs.js";
import { int32ToString, createObj, equals } from "./fable_modules/fable-library-js.4.29.0/Util.js";
import { toList, iterate } from "./fable_modules/fable-library-js.4.29.0/Seq.js";
import { toArray as toArray_1 } from "./fable_modules/fable-library-js.4.29.0/Option.js";
import { createElement } from "react";
import { reactApi } from "./fable_modules/Feliz.2.9.0/./Interop.fs.js";
import { defaultOf } from "./fable_modules/Feliz.2.9.0/../.././fable_modules/fable-library-js.4.29.0/Util.js";
import { rangeDouble } from "./fable_modules/fable-library-js.4.29.0/Range.js";

export class ClinicalStatus extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["Green", "Yellow", "Red"];
    }
}

export function ClinicalStatus_$reflection() {
    return union_type("Physio.App.ClinicalStatus", [], ClinicalStatus, () => [[], [], []]);
}

export class Source extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["Simulated", "LiveCamera", "RemoteCamera"];
    }
}

export function Source_$reflection() {
    return union_type("Physio.App.Source", [], Source, () => [[["Item", SimMode_$reflection()]], [], []]);
}

export class SavedSession extends Record {
    constructor(date, patient, exercise, reps, partials, violations, rom, pain, duration, note) {
        super();
        this.date = date;
        this.patient = patient;
        this.exercise = exercise;
        this.reps = (reps | 0);
        this.partials = (partials | 0);
        this.violations = (violations | 0);
        this.rom = rom;
        this.pain = (pain | 0);
        this.duration = duration;
        this.note = note;
    }
}

export function SavedSession_$reflection() {
    return record_type("Physio.App.SavedSession", [], SavedSession, () => [["date", string_type], ["patient", string_type], ["exercise", string_type], ["reps", int32_type], ["partials", int32_type], ["violations", int32_type], ["rom", string_type], ["pain", int32_type], ["duration", string_type], ["note", string_type]]);
}

export class Model extends Record {
    constructor(Exercise, Engine, Source, Running, SimTime, SessionMs, LastTickWallMs, CurrentAngle, CurrentSpine, CurrentHip, PrevAngle, LastMovementMs, MinAngle, MaxAngle, History, RepTimestamps, LastAttemptPartial, PatientName, SoapS, SoapA, SoapP, PainLevel, PastSessions, CameraStarting, CameraStop, CameraError, RoomId, RemoteStatus) {
        super();
        this.Exercise = Exercise;
        this.Engine = Engine;
        this.Source = Source;
        this.Running = Running;
        this.SimTime = SimTime;
        this.SessionMs = SessionMs;
        this.LastTickWallMs = LastTickWallMs;
        this.CurrentAngle = CurrentAngle;
        this.CurrentSpine = CurrentSpine;
        this.CurrentHip = CurrentHip;
        this.PrevAngle = PrevAngle;
        this.LastMovementMs = LastMovementMs;
        this.MinAngle = MinAngle;
        this.MaxAngle = MaxAngle;
        this.History = History;
        this.RepTimestamps = RepTimestamps;
        this.LastAttemptPartial = LastAttemptPartial;
        this.PatientName = PatientName;
        this.SoapS = SoapS;
        this.SoapA = SoapA;
        this.SoapP = SoapP;
        this.PainLevel = (PainLevel | 0);
        this.PastSessions = PastSessions;
        this.CameraStarting = CameraStarting;
        this.CameraStop = CameraStop;
        this.CameraError = CameraError;
        this.RoomId = RoomId;
        this.RemoteStatus = RemoteStatus;
    }
}

export function Model_$reflection() {
    return record_type("Physio.App.Model", [], Model, () => [["Exercise", Exercise_$reflection()], ["Engine", EngineState_$reflection()], ["Source", Source_$reflection()], ["Running", bool_type], ["SimTime", float64_type], ["SessionMs", float64_type], ["LastTickWallMs", float64_type], ["CurrentAngle", float64_type], ["CurrentSpine", float64_type], ["CurrentHip", float64_type], ["PrevAngle", float64_type], ["LastMovementMs", float64_type], ["MinAngle", float64_type], ["MaxAngle", float64_type], ["History", list_type(float64_type)], ["RepTimestamps", list_type(float64_type)], ["LastAttemptPartial", bool_type], ["PatientName", string_type], ["SoapS", string_type], ["SoapA", string_type], ["SoapP", string_type], ["PainLevel", int32_type], ["PastSessions", list_type(SavedSession_$reflection())], ["CameraStarting", bool_type], ["CameraStop", option_type(lambda_type(unit_type, unit_type))], ["CameraError", option_type(string_type)], ["RoomId", string_type], ["RemoteStatus", string_type]]);
}

export class Msg extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["Tick", "CameraSample", "CameraReady", "CameraFailed", "StartCamera", "SelectExercise", "SetSource", "Start", "Pause", "Reset", "SetPatientName", "SetSoapS", "SetSoapA", "SetSoapP", "SetPain", "SaveSession", "CopySoap", "DownloadSoap", "ExportCsv", "SetRemoteStatus", "CopyPatientLink"];
    }
}

export function Msg_$reflection() {
    return union_type("Physio.App.Msg", [], Msg, () => [[], [["Item", array_type(Landmark_$reflection())]], [["Item", lambda_type(unit_type, unit_type)]], [["Item", string_type]], [], [["Item", string_type]], [["Item", Source_$reflection()]], [], [], [], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item", int32_type]], [], [], [], [], [["Item", string_type]], []]);
}

const tickMs = 66;

const maxStepMs = 250;

const storageKey = "kinetrack-sessions";

function loadSessions() {
    const raw = localStorage.getItem(storageKey);
    if ((raw == null) ? true : (raw === "")) {
        return empty();
    }
    else {
        try {
            return ofArray(JSON.parse(raw));
        }
        catch (matchValue) {
            return empty();
        }
    }
}

function saveSessions(sessions) {
    localStorage.setItem(storageKey, (JSON.stringify(toArray(sessions))));
}

function freshMetrics(model) {
    return new Model(model.Exercise, initial, model.Source, model.Running, 0, 0, 0, 176, 6, 170, 176, 0, 180, 0, empty(), empty(), false, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus);
}

export function init() {
    return [new Model(squat, initial, new Source(1, []), false, 0, 0, 0, 176, 6, 170, 176, 0, 180, 0, empty(), empty(), false, "", "", "", "", 0, loadSessions(), false, undefined, undefined, "", ""), Cmd_ofEffect((dispatch) => {
        window.setInterval(() => {
            dispatch(new Msg(0, []));
        }, ~~tickMs);
    })];
}

export class StatusInfo extends Record {
    constructor(Status, Headline, Advice) {
        super();
        this.Status = Status;
        this.Headline = Headline;
        this.Advice = Advice;
    }
}

export function StatusInfo_$reflection() {
    return record_type("Physio.App.StatusInfo", [], StatusInfo, () => [["Status", ClinicalStatus_$reflection()], ["Headline", string_type], ["Advice", option_type(string_type)]]);
}

export function statusName(_arg) {
    switch (_arg.tag) {
        case 1:
            return "YELLOW";
        case 2:
            return "RED";
        default:
            return "GREEN";
    }
}

export function statusClass(_arg) {
    switch (_arg.tag) {
        case 1:
            return "yellow";
        case 2:
            return "red";
        default:
            return "green";
    }
}

export function deriveStatus(m) {
    const violations = length(m.Engine.Violations) | 0;
    if (!m.Running && (m.SessionMs <= 0)) {
        return new StatusInfo(new ClinicalStatus(2, []), "Ready to begin", "Turn on the camera so you can see the patient, then press the green Start button.");
    }
    else if (violations >= 2) {
        return new StatusInfo(new ClinicalStatus(2, []), "Stop and correct the posture", "Warning: The patient keeps leaning too far forward. Pause the set and help them stand tall — chest up, back straight. Make the exercise easier if needed.");
    }
    else if ((m.Running && (m.SessionMs > 6000)) && ((m.SessionMs - m.LastMovementMs) > 8000)) {
        return new StatusInfo(new ClinicalStatus(2, []), "No movement seen", "The patient has stopped moving. Check they are okay, and check the camera can still see their whole body.");
    }
    else if (violations === 1) {
        return new StatusInfo(new ClinicalStatus(1, []), "Posture warning", "Warning: Excessive forward lean detected on the last movement. Remind the patient: chest up, back straight.");
    }
    else if (m.LastAttemptPartial) {
        return new StatusInfo(new ClinicalStatus(1, []), "Not going deep enough", "The patient is not bending far enough to count the repetition. Ask if anything hurts, or make today\'s target easier.");
    }
    else {
        return new StatusInfo(new ClinicalStatus(0, []), (m.Engine.RepCount > 0) ? "Moving well — keep going" : "Watching the movement…", undefined);
    }
}

function fmtMs(ms) {
    const total = ~~(ms / 1000) | 0;
    const arg = ~~(total / 60) | 0;
    const arg_1 = (total % 60) | 0;
    return toText(printf("%02d:%02d"))(arg)(arg_1);
}

function repTempo(m) {
    const ts = reverse(m.RepTimestamps);
    if (length(ts) < 2) {
        return undefined;
    }
    else {
        return average(map((tupledArg) => (tupledArg[1] - tupledArg[0]), pairwise(ts)), {
            GetZero: () => 0,
            Add: (x_1, y) => (x_1 + y),
            DivideByInt: (x, i) => (x / i),
        }) / 1000;
    }
}

function romText(m) {
    if (m.MaxAngle < m.MinAngle) {
        return "—";
    }
    else {
        return toText(printf("%.0f° – %.0f°"))(m.MinAngle)(m.MaxAngle);
    }
}

function stamp() {
    return toString(now_1(), "yyyy-MM-dd-HHmm");
}

function buildObjective(m) {
    let pace;
    const matchValue = repTempo(m);
    if (matchValue == null) {
        pace = "not enough repetitions to measure";
    }
    else {
        const s = matchValue;
        pace = toText(printf("about %.0f seconds per repetition"))(s);
    }
    const arg_5 = romText(m);
    const arg_7 = length(m.Engine.Violations) | 0;
    const arg_8 = fmtMs(m.SessionMs);
    return toText(printf("%s: %d of %d repetitions completed, %d attempt(s) too shallow to count. Joint range of motion %s. Pace %s. Forward-lean posture alerts: %d. Active session time %s. Measured by camera-based movement tracking."))(m.Exercise.Name)(m.Engine.RepCount)(m.Exercise.TargetReps)(m.Engine.PartialReps)(arg_5)(pace)(arg_7)(arg_8);
}

function assessSuggestion(info) {
    const matchValue = info.Status;
    switch (matchValue.tag) {
        case 1:
            return "e.g. Range or posture limited today — check pain and fatigue before progressing.";
        case 2:
            return "e.g. Form breaks down — reduce difficulty and re-teach the movement.";
        default:
            return "e.g. Good movement quality through full range; ready to progress.";
    }
}

function soapText(m) {
    let arg_1;
    const name = (m.PatientName.trim() === "") ? "—" : m.PatientName.trim();
    const orNone = (s) => {
        if (s.trim() === "") {
            return "(none recorded)";
        }
        else {
            return s.trim();
        }
    };
    return join("\n", ["SOAP NOTE — KineTrack", toText(printf("Patient: %s"))(name), (arg_1 = toString(now_1(), "yyyy-MM-dd HH:mm"), toText(printf("Date: %s"))(arg_1)), toText(printf("Exercise: %s"))(m.Exercise.Name), "", "S — Subjective", toText(printf("Pain reported: %d/10"))(m.PainLevel), orNone(m.SoapS), "", "O — Objective (measured by camera)", buildObjective(m), "", "A — Assessment", orNone(m.SoapA), "", "P — Plan", orNone(m.SoapP)]);
}

function csvEscape(s) {
    return ("\"" + replace(s, "\"", "\"\"")) + "\"";
}

function exportCsv(m) {
    let arg, arg_1, arg_2, arg_3, arg_7, arg_8, matchValue, s, arg_14, arg_19;
    const info = deriveStatus(m);
    const t = m.Exercise.Thresholds;
    const header = ofArray(["Metric,Value", (arg = toString(now_1(), "yyyy-MM-dd HH:mm"), toText(printf("Date,%s"))(arg)), (arg_1 = csvEscape(m.PatientName), toText(printf("Patient,%s"))(arg_1)), (arg_2 = csvEscape(m.Exercise.Name), toText(printf("Exercise,%s"))(arg_2)), (arg_3 = fmtMs(m.SessionMs), toText(printf("Session duration,%s"))(arg_3)), toText(printf("Repetitions,%d"))(m.Engine.RepCount), toText(printf("Target repetitions,%d"))(m.Exercise.TargetReps), toText(printf("Movements that were too shallow,%d"))(m.Engine.PartialReps), (arg_7 = (length(m.Engine.Violations) | 0), toText(printf("Posture alerts,%d"))(arg_7)), (arg_8 = csvEscape(romText(m)), toText(printf("Range of motion,%s"))(arg_8)), toText(printf("Target depth (inflection angle),%.0f"))(t.InflectionAngle), toText(printf("Full extension (complete angle),%.0f"))(t.CompleteAngle), toText(printf("Max trunk lean,%.0f"))(t.MaxSpineDeviation), (matchValue = repTempo(m), (matchValue == null) ? "Average seconds per rep,—" : ((s = matchValue, toText(printf("Average seconds per rep,%.1f"))(s)))), toText(printf("Reported pain level,%d/10"))(m.PainLevel), (arg_14 = statusName(info.Status), toText(printf("Clinical status,%s"))(arg_14)), "", "Alert time,Code,Description"]);
    const rows = map((v) => {
        const arg_15 = fmtMs(v.AtMs);
        const arg_16 = violationCode(v.Code);
        const arg_17 = csvEscape(violationText(v.Code));
        return toText(printf("%s,%s,%s"))(arg_15)(arg_16)(arg_17);
    }, reverse(m.Engine.Violations));
    saveText((arg_19 = stamp(), toText(printf("kinetrack-%s-%s.csv"))(m.Exercise.Id)(arg_19)), "text/csv", join("\n", append(header, rows)));
}

function isCameraSource(_arg) {
    switch (_arg.tag) {
        case 0:
            return false;
        default:
            return true;
    }
}

function skeletonTone(m, spine) {
    if (isCameraSource(m.Source)) {
        setSkeletonTone((spine > m.Exercise.Thresholds.MaxSpineDeviation) ? "bad" : "ok");
    }
}

function applySample(pose, model) {
    const angle = jointAngle(pose.Hip, pose.Knee, pose.Ankle);
    const spine = trunkDeviation(pose.Shoulder, pose.Hip);
    const hip = jointAngle(pose.Shoulder, pose.Hip, pose.Knee);
    skeletonTone(model, spine);
    const patternInput = processFrame(model.Exercise.Thresholds, model.Engine, new Frame(angle, spine, model.SessionMs));
    return fold((acc, ev) => {
        switch (ev.tag) {
            case 1:
                return new Model(acc.Exercise, acc.Engine, acc.Source, acc.Running, acc.SimTime, acc.SessionMs, acc.LastTickWallMs, acc.CurrentAngle, acc.CurrentSpine, acc.CurrentHip, acc.PrevAngle, acc.LastMovementMs, acc.MinAngle, acc.MaxAngle, acc.History, acc.RepTimestamps, true, acc.PatientName, acc.SoapS, acc.SoapA, acc.SoapP, acc.PainLevel, acc.PastSessions, acc.CameraStarting, acc.CameraStop, acc.CameraError, acc.RoomId, acc.RemoteStatus);
            case 2:
                return acc;
            default:
                return new Model(acc.Exercise, acc.Engine, acc.Source, acc.Running, acc.SimTime, acc.SessionMs, acc.LastTickWallMs, acc.CurrentAngle, acc.CurrentSpine, acc.CurrentHip, acc.PrevAngle, acc.LastMovementMs, acc.MinAngle, acc.MaxAngle, acc.History, cons(acc.SessionMs, acc.RepTimestamps), false, acc.PatientName, acc.SoapS, acc.SoapA, acc.SoapP, acc.PainLevel, acc.PastSessions, acc.CameraStarting, acc.CameraStop, acc.CameraError, acc.RoomId, acc.RemoteStatus);
        }
    }, new Model(model.Exercise, patternInput[0], model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, angle, spine, hip, angle, (Math.abs(angle - model.PrevAngle) > 0.4) ? model.SessionMs : model.LastMovementMs, min(model.MinAngle, angle), max(model.MaxAngle, angle), truncate(160, cons(angle, model.History)), model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), patternInput[1]);
}

export function update(msg, model) {
    let pose;
    switch (msg.tag) {
        case 1:
            if (!isCameraSource(model.Source)) {
                return [model, Cmd_none()];
            }
            else {
                const matchValue_1 = toSample(msg.fields[0]);
                if (matchValue_1 != null) {
                    if ((pose = matchValue_1, model.Running)) {
                        const pose_1 = matchValue_1;
                        return [applySample(pose_1, model), Cmd_none()];
                    }
                    else {
                        const pose_2 = matchValue_1;
                        const angle = jointAngle(pose_2.Hip, pose_2.Knee, pose_2.Ankle);
                        const spine = trunkDeviation(pose_2.Shoulder, pose_2.Hip);
                        const hip = jointAngle(pose_2.Shoulder, pose_2.Hip, pose_2.Knee);
                        skeletonTone(model, spine);
                        return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, angle, spine, hip, angle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
                    }
                }
                else {
                    return [model, Cmd_none()];
                }
            }
        case 4:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, true, model.CameraStop, undefined, model.RoomId, model.RemoteStatus), Cmd_ofEffect((dispatch) => {
                startPose("cam-slot", (lms_1) => {
                    dispatch(new Msg(1, [lms_1]));
                }, (stop) => {
                    dispatch(new Msg(2, [stop]));
                }, (err) => {
                    dispatch(new Msg(3, [err]));
                });
            })];
        case 2: {
            const stop_1 = msg.fields[0];
            if (isCameraSource(model.Source)) {
                return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, false, stop_1, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
            }
            else {
                stop_1();
                return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, false, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
            }
        }
        case 3:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, false, undefined, msg.fields[0], model.RoomId, model.RemoteStatus), Cmd_none()];
        case 5: {
            const matchValue_2 = tryFind((e) => (e.Id === msg.fields[0]), all);
            if (matchValue_2 == null) {
                return [model, Cmd_none()];
            }
            else {
                return [freshMetrics(new Model(matchValue_2, model.Engine, model.Source, false, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus)), Cmd_none()];
            }
        }
        case 6: {
            const src = msg.fields[0];
            if (equals(src, model.Source) && !equals(src, new Source(2, []))) {
                return [model, Cmd_none()];
            }
            else {
                if (!equals(src, new Source(1, [])) ? true : !equals(model.Source, new Source(1, []))) {
                    iterate((stop_2) => {
                        stop_2();
                    }, toArray_1(model.CameraStop));
                }
                const m_2 = new Model(model.Exercise, model.Engine, src, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, false, (equals(src, new Source(1, [])) && equals(model.Source, new Source(1, []))) ? model.CameraStop : undefined, undefined, model.RoomId, "");
                if (src.tag === 2) {
                    const room = Math.random().toString(36).slice(2, 8);
                    return [new Model(m_2.Exercise, m_2.Engine, m_2.Source, m_2.Running, m_2.SimTime, m_2.SessionMs, m_2.LastTickWallMs, m_2.CurrentAngle, m_2.CurrentSpine, m_2.CurrentHip, m_2.PrevAngle, m_2.LastMovementMs, m_2.MinAngle, m_2.MaxAngle, m_2.History, m_2.RepTimestamps, m_2.LastAttemptPartial, m_2.PatientName, m_2.SoapS, m_2.SoapA, m_2.SoapP, m_2.PainLevel, m_2.PastSessions, m_2.CameraStarting, m_2.CameraStop, m_2.CameraError, room, m_2.RemoteStatus), Cmd_ofEffect((dispatch_1) => {
                        startRemotePose("cam-slot", room, new URL('patient.html?room=' + room, window.location.href).toString(), (lms_2) => {
                            dispatch_1(new Msg(1, [lms_2]));
                        }, (stop_3) => {
                            dispatch_1(new Msg(2, [stop_3]));
                        }, (err_2) => {
                            dispatch_1(new Msg(3, [err_2]));
                        }, (status) => {
                            dispatch_1(new Msg(19, [status]));
                        });
                    })];
                }
                else {
                    return [m_2, Cmd_none()];
                }
            }
        }
        case 7:
            return [new Model(model.Exercise, model.Engine, model.Source, true, model.SimTime, model.SessionMs, Date.now(), model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.SessionMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 8:
            return [new Model(model.Exercise, model.Engine, model.Source, false, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 9:
            return [freshMetrics(new Model(model.Exercise, model.Engine, model.Source, false, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, "", "", "", 0, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus)), Cmd_none()];
        case 10:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, msg.fields[0], model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 11:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, msg.fields[0], model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 12:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, msg.fields[0], model.SoapP, model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 13:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, msg.fields[0], model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 14:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, msg.fields[0], model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 15: {
            const sessions = truncate(200, cons(new SavedSession(toString(now_1(), "yyyy-MM-dd HH:mm"), model.PatientName.trim(), model.Exercise.Name, model.Engine.RepCount, model.Engine.PartialReps, length(model.Engine.Violations), romText(model), model.PainLevel, fmtMs(model.SessionMs), soapText(model)), model.PastSessions));
            saveSessions(sessions);
            return [new Model(model.Exercise, model.Engine, model.Source, false, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, sessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        }
        case 16:
            return [model, Cmd_ofEffect((_arg) => {
                navigator.clipboard.writeText(soapText(model)).catch(() => {});
            })];
        case 17:
            return [model, Cmd_ofEffect((_arg_1) => {
                let arg;
                saveText((arg = stamp(), toText(printf("soap-note-%s.txt"))(arg)), "text/plain", soapText(model));
            })];
        case 18:
            return [model, Cmd_ofEffect((_arg_2) => {
                exportCsv(model);
            })];
        case 19:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, msg.fields[0]), Cmd_none()];
        case 20:
            return [model, Cmd_ofEffect((_arg_3) => {
                navigator.clipboard.writeText(new URL('patient.html?room=' + model.RoomId, window.location.href).toString()).catch(() => {});
            })];
        default:
            if (!model.Running) {
                return [model, Cmd_none()];
            }
            else {
                const now = Date.now();
                const dt = min(maxStepMs, max(0, now - model.LastTickWallMs));
                const m = new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs + dt, now, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus);
                const matchValue = m.Source;
                switch (matchValue.tag) {
                    case 1:
                    case 2:
                        return [m, Cmd_none()];
                    default: {
                        const m_1 = new Model(m.Exercise, m.Engine, m.Source, m.Running, m.SimTime + (dt / 1000), m.SessionMs, m.LastTickWallMs, m.CurrentAngle, m.CurrentSpine, m.CurrentHip, m.PrevAngle, m.LastMovementMs, m.MinAngle, m.MaxAngle, m.History, m.RepTimestamps, m.LastAttemptPartial, m.PatientName, m.SoapS, m.SoapA, m.SoapP, m.PainLevel, m.PastSessions, m.CameraStarting, m.CameraStop, m.CameraError, m.RoomId, m.RemoteStatus);
                        return [applySample(sample(matchValue.fields[0], m_1.SimTime), m_1), Cmd_none()];
                    }
                }
            }
    }
}

function sourceId(_arg) {
    switch (_arg.tag) {
        case 1:
            return "camera";
        case 2:
            return "remote";
        default:
            switch (_arg.fields[0].tag) {
                case 1:
                    return "demo-shallow";
                case 2:
                    return "demo-lean";
                default:
                    return "demo-good";
            }
    }
}

function sourceFromId(_arg) {
    switch (_arg) {
        case "demo-shallow":
            return new Source(0, [new SimMode(1, [])]);
        case "demo-lean":
            return new Source(0, [new SimMode(2, [])]);
        case "camera":
            return new Source(1, []);
        case "remote":
            return new Source(2, []);
        default:
            return new Source(0, [new SimMode(0, [])]);
    }
}

function card(extraClass, title, children) {
    let elems;
    return createElement("div", createObj(ofArray([["className", "card " + extraClass], (elems = cons(createElement("div", {
        className: "card-title",
        children: title,
    }), children), ["children", reactApi.Children.toArray(Array.from(elems))])])));
}

function setupCard(m, dispatch) {
    let elems_7, elems, elems_2, elems_1, elems_4, elems_3, elems_6, elems_5;
    return createElement("div", createObj(ofArray([["className", "card setup-card"], (elems_7 = [createElement("div", createObj(ofArray([["className", "step"], (elems = [createElement("span", {
        className: "step-label",
        children: "Patient",
    }), createElement("input", {
        className: "select",
        type: "text",
        placeholder: "Patient name",
        value: m.PatientName,
        onChange: (ev) => {
            dispatch(new Msg(10, [ev.target.value]));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(ofArray([["className", "step"], (elems_2 = [createElement("span", {
        className: "step-label",
        children: "Exercise",
    }), createElement("select", createObj(ofArray([["className", "select"], ["value", m.Exercise.Id], ["onChange", (ev_1) => {
        dispatch(new Msg(5, [ev_1.target.value]));
    }], (elems_1 = map((e) => createElement("option", {
        key: e.Id,
        value: e.Id,
        children: e.Name,
    }), all), ["children", reactApi.Children.toArray(Array.from(elems_1))])])))], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "step"], (elems_4 = [createElement("span", {
        className: "step-label",
        children: "Watch the patient with",
    }), createElement("select", createObj(ofArray([["className", "select"], ["value", sourceId(m.Source)], ["onChange", (ev_2) => {
        dispatch(new Msg(6, [sourceFromId(ev_2.target.value)]));
    }], (elems_3 = [createElement("option", {
        value: "camera",
        children: "📷 This computer\'s camera",
    }), createElement("option", {
        value: "remote",
        children: "📱 Patient\'s phone (send link)",
    }), createElement("option", {
        value: "demo-good",
        children: "Practice — perfect movement",
    }), createElement("option", {
        value: "demo-shallow",
        children: "Practice — too shallow",
    }), createElement("option", {
        value: "demo-lean",
        children: "Practice — leaning forward",
    })], ["children", reactApi.Children.toArray(Array.from(elems_3))])])))], ["children", reactApi.Children.toArray(Array.from(elems_4))])]))), createElement("div", createObj(ofArray([["className", "step grow"], (elems_6 = [createElement("span", {
        className: "step-label",
        children: "Session",
    }), createElement("div", createObj(ofArray([["className", "transport"], (elems_5 = [createElement("button", {
        className: m.Running ? "btn big pause" : "btn big go",
        children: m.Running ? "⏸ Pause" : "▶ Start",
        onClick: (_arg) => {
            dispatch(m.Running ? (new Msg(8, [])) : (new Msg(7, [])));
        },
    }), createElement("button", {
        className: "btn ghost",
        children: "Start over",
        onClick: (_arg_1) => {
            dispatch(new Msg(9, []));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_5))])])))], ["children", reactApi.Children.toArray(Array.from(elems_6))])])))], ["children", reactApi.Children.toArray(Array.from(elems_7))])])));
}

function trafficLightCard(info) {
    let elems_2, elems, elems_1, matchValue, elems_4, advice, elems_3;
    const cls = statusClass(info.Status);
    return card("traffic-card", "How is the patient doing?", ofArray([createElement("div", createObj(ofArray([["className", "traffic-body"], (elems_2 = [createElement("div", createObj(ofArray([["className", "traffic-housing"], (elems = [createElement("div", {
        className: equals(info.Status, new ClinicalStatus(2, [])) ? "light red on" : "light red",
    }), createElement("div", {
        className: equals(info.Status, new ClinicalStatus(1, [])) ? "light yellow on" : "light yellow",
    }), createElement("div", {
        className: equals(info.Status, new ClinicalStatus(0, [])) ? "light green on" : "light green",
    })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(ofArray([["className", "traffic-text"], (elems_1 = [createElement("div", {
        className: "status-name " + cls,
        children: statusName(info.Status),
    }), createElement("div", {
        className: "status-headline",
        children: info.Headline,
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])])))], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), (matchValue = info.Advice, (matchValue == null) ? createElement("div", createObj(ofArray([["className", "alert ok"], (elems_4 = [createElement("span", {
        className: "alert-icon",
        children: "✓",
    }), createElement("span", {
        children: "Movement looks good. No corrections needed.",
    })], ["children", reactApi.Children.toArray(Array.from(elems_4))])]))) : ((advice = matchValue, createElement("div", createObj(ofArray([["className", "alert " + cls], (elems_3 = [createElement("span", {
        className: "alert-icon",
        children: equals(info.Status, new ClinicalStatus(2, [])) ? "⛔" : "⚠️",
    }), createElement("span", {
        children: advice,
    })], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))))))]));
}

function repsCard(m) {
    let elems, elems_1, arg_3, arg_5, matchValue, s;
    const target = m.Exercise.TargetReps | 0;
    const reps = m.Engine.RepCount | 0;
    const progress = min(100, (reps / target) * 100);
    const remaining = max(0, target - reps) | 0;
    const alerts = length(m.Engine.Violations) | 0;
    return card("reps-card", "Repetitions", ofArray([createElement("div", createObj(ofArray([["className", "rep-hero"], (elems = [createElement("span", {
        className: "hero-value",
        children: int32ToString(reps),
    }), createElement("span", {
        className: "rep-target",
        children: toText(printf("of %d"))(target),
    })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(ofArray([["className", "progress"], (elems_1 = [createElement("div", {
        className: "progress-fill",
        style: {
            width: progress + "%",
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", {
        className: "rep-sentence",
        children: (reps >= target) ? "Goal reached — great session! 🎉" : toText(printf("%d more to reach today\'s goal."))(remaining),
    }), (m.Engine.PartialReps > 0) ? createElement("div", {
        className: "rep-sentence warn",
        children: (arg_3 = ((m.Engine.PartialReps === 1) ? "" : "s"), toText(printf("%d movement%s didn\'t go deep enough to count."))(m.Engine.PartialReps)(arg_3)),
    }) : defaultOf(), (alerts > 0) ? createElement("div", {
        className: "rep-sentence warn",
        children: (arg_5 = ((alerts === 1) ? "" : "s"), toText(printf("%d posture alert%s — leaning too far forward."))(alerts)(arg_5)),
    }) : defaultOf(), (matchValue = repTempo(m), (matchValue == null) ? defaultOf() : ((s = matchValue, createElement("div", {
        className: "rep-sentence",
        children: toText(printf("Pace: about %.0f seconds per repetition."))(s),
    })))), createElement("div", {
        className: "muscles",
        children: "Muscles working: " + m.Exercise.Muscles,
    }), createElement("div", {
        className: "cue",
        children: m.Exercise.Cue,
    })]));
}

function remoteStatusText(_arg) {
    switch (_arg) {
        case "connected":
            return "✓ Patient connected — you can start the session.";
        case "disconnected":
            return "The patient disconnected. The link is still valid — they can rejoin the same way.";
        default:
            return "Waiting for the patient to open the link on their phone…";
    }
}

function cameraCard(m, dispatch) {
    let elems_1, elems, matchValue_1, matchValue_2, matchValue_3, elems_2, elems_3, value_47;
    const spineOver = m.CurrentSpine > m.Exercise.Thresholds.MaxSpineDeviation;
    let showPosture;
    const matchValue = m.Source;
    showPosture = ((matchValue.tag === 2) ? (m.RemoteStatus === "connected") : ((matchValue.tag === 0) ? false : (m.CameraStop != null)));
    return card("camera-card", equals(m.Source, new Source(2, [])) ? "Patient\'s phone camera" : "Camera", ofArray([createElement("div", createObj(ofArray([["className", "cam-area"], (elems_1 = [createElement("div", {
        id: "cam-slot",
    }), (equals(m.Source, new Source(1, [])) && (m.CameraStop == null)) ? createElement("div", createObj(ofArray([["className", "cam-off"], (elems = [(matchValue_1 = m.CameraError, (matchValue_1 == null) ? defaultOf() : createElement("div", {
        className: "cam-error",
        children: "The camera couldn\'t start: " + matchValue_1,
    })), m.CameraStarting ? createElement("div", {
        className: "cam-hint",
        children: "Starting camera — click “Allow” if your browser asks for permission…",
    }) : createElement("button", {
        className: "btn big go",
        children: (m.CameraError != null) ? "🎥 Try the camera again" : "🎥 Turn on camera",
        onClick: (_arg) => {
            dispatch(new Msg(4, []));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems))])]))) : defaultOf()], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), equals(m.Source, new Source(2, [])) ? createElement("div", {
        className: (matchValue_2 = m.RemoteStatus, (matchValue_2 === "connected") ? "remote-status ok" : ((matchValue_2 === "disconnected") ? "remote-status warn" : "remote-status wait")),
        children: remoteStatusText(m.RemoteStatus),
    }) : defaultOf(), equals(m.Source, new Source(2, [])) ? ((matchValue_3 = m.CameraError, (matchValue_3 == null) ? defaultOf() : createElement("div", {
        className: "cam-error",
        children: ("Connection problem: " + matchValue_3) + " — pick “Patient\'s phone” again to make a fresh link.",
    }))) : defaultOf(), equals(m.Source, new Source(2, [])) ? createElement("div", createObj(ofArray([["className", "export-row link-row"], (elems_2 = [createElement("button", {
        className: "btn ghost",
        children: "📋 Copy patient link",
        onClick: (_arg_1) => {
            dispatch(new Msg(20, []));
        },
    }), createElement("span", {
        className: "remote-link-text",
        children: new URL('patient.html?room=' + m.RoomId, window.location.href).toString(),
    })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))) : defaultOf(), (equals(m.Source, new Source(2, [])) && (/^(localhost$|127\.|192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(window.location.hostname))) ? createElement("div", createObj(ofArray([["className", "alert yellow"], (elems_3 = [createElement("span", {
        className: "alert-icon",
        children: "⚠️",
    }), createElement("span", createObj(singleton((value_47 = "This copy of KineTrack is running only on this computer, so the link above works only here — a patient\'s phone cannot open it yet. Put the app online first (free — see the README: build, then drag the dist folder onto Netlify). Once online, this link automatically becomes your public web address and works on any phone.", ["children", value_47]))))], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))) : defaultOf(), showPosture ? createElement("div", {
        className: spineOver ? "posture-line over" : "posture-line ok",
        children: spineOver ? "⚠ Back is leaning too far forward" : "✓ Back is upright",
    }) : defaultOf(), createElement("div", {
        className: "friendly-caption",
        children: equals(m.Source, new Source(2, [])) ? "Send the link to the patient by WhatsApp, SMS or email — or let them scan the code with their phone. When they tap “Start sharing my camera”, their video appears here and everything works exactly like an in-clinic session." : "Place the patient side-on, whole body visible, 2–4 m from the camera. The skeleton shows what the computer sees — it turns red if the back leans too far.",
    })]));
}

function soapBlock(label, hint, value, onChange) {
    let elems;
    return createElement("div", createObj(ofArray([["className", "soap-block"], (elems = [createElement("span", {
        className: "soap-label",
        children: label,
    }), createElement("textarea", {
        className: "notes",
        placeholder: hint,
        value: value,
        onChange: (ev) => {
            onChange(ev.target.value);
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems))])])));
}

function soapCard(m, info, dispatch) {
    let elems_3, elems_1, elems, elems_2, elems_4, arg, elems_6;
    const name = m.PatientName.trim().toLocaleLowerCase();
    const history = truncate(5, filter((s) => {
        if (name === "") {
            return true;
        }
        else {
            return s.patient.toLocaleLowerCase() === name;
        }
    }, m.PastSessions));
    return card("soap-card", "SOAP note (saved on this computer)", ofArray([createElement("div", createObj(ofArray([["className", "soap-grid"], (elems_3 = [createElement("div", createObj(ofArray([["className", "soap-block"], (elems_1 = [createElement("span", {
        className: "soap-label",
        children: "S — How does the patient feel? (pain 0–10)",
    }), createElement("div", createObj(ofArray([["className", "pain-scale"], (elems = map((level) => createElement("button", {
        key: level,
        className: (m.PainLevel === level) ? "pain-btn on" : ((level >= 7) ? "pain-btn high" : "pain-btn"),
        children: int32ToString(level),
        onClick: (_arg) => {
            dispatch(new Msg(14, [level]));
        },
    }), toList(rangeDouble(0, 1, 10))), ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("textarea", {
        className: "notes",
        placeholder: "Patient\'s own words — e.g. \"Knee feels looser than last week.\"",
        value: m.SoapS,
        onChange: (ev) => {
            dispatch(new Msg(11, [ev.target.value]));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", createObj(ofArray([["className", "soap-block"], (elems_2 = [createElement("span", {
        className: "soap-label",
        children: "O — What the camera measured (written for you)",
    }), createElement("div", {
        className: "obj-box",
        children: buildObjective(m),
    })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), soapBlock("A — Your assessment", assessSuggestion(info), m.SoapA, (t_1) => {
        dispatch(new Msg(12, [t_1]));
    }), soapBlock("P — Plan for next time", "e.g. Increase to 12 repetitions; add a 2-second hold at the bottom.", m.SoapP, (t_2) => {
        dispatch(new Msg(13, [t_2]));
    })], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement("div", createObj(ofArray([["className", "export-row"], (elems_4 = [createElement("button", {
        className: "btn big go slim",
        children: "✔ Finish & save session",
        onClick: (_arg_1) => {
            dispatch(new Msg(15, []));
        },
    }), createElement("button", {
        className: "btn ghost",
        children: "📋 Copy note",
        onClick: (_arg_2) => {
            dispatch(new Msg(16, []));
        },
    }), createElement("button", {
        className: "btn ghost",
        children: "⬇ Download note",
        onClick: (_arg_3) => {
            dispatch(new Msg(17, []));
        },
    }), createElement("button", {
        className: "btn ghost",
        children: "Download data (CSV)",
        onClick: (_arg_4) => {
            dispatch(new Msg(18, []));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_4))])]))), createElement("div", {
        className: "soap-label",
        children: isEmpty(history) ? "Previous sessions: none saved yet on this computer." : ((arg = ((name === "") ? "" : (" for " + m.PatientName.trim())), toText(printf("Previous sessions%s:"))(arg))),
    }), isEmpty(history) ? defaultOf() : createElement("div", createObj(ofArray([["className", "sessions-list"], (elems_6 = mapIndexed((i, s_1) => {
        let elems_5, arg_4;
        return createElement("div", createObj(ofArray([["key", i], ["className", "session-row"], (elems_5 = [createElement("span", {
            className: "s-date",
            children: s_1.date,
        }), createElement("span", {
            className: "s-info",
            children: (arg_4 = ((s_1.violations === 1) ? "" : "s"), toText(printf("%s — %d reps · %d posture alert%s · pain %d/10 · %s"))(s_1.exercise)(s_1.reps)(s_1.violations)(arg_4)(s_1.pain)(s_1.duration)),
        })], ["children", reactApi.Children.toArray(Array.from(elems_5))])])));
    }, history), ["children", reactApi.Children.toArray(Array.from(elems_6))])])))]));
}

function detailCard(m) {
    let elems_6, elems_5, arg_4, elems, elems_1, n, d, elements, arg_9, arg_11, elems_4;
    const t = m.Exercise.Thresholds;
    const pct = (v) => max(0, min(100, (v / 180) * 100));
    const yFor = (a) => ((130 - 5) - (((max(30, min(185, a)) - 30) / 155) * (130 - 10)));
    const pts = reverse(m.History);
    return createElement("details", createObj(ofArray([["className", "card detail-card"], (elems_6 = [createElement("summary", {
        className: "detail-summary",
        children: "More detail for the therapist (angles, chart, alert log)",
    }), createElement("div", createObj(ofArray([["className", "detail-body"], (elems_5 = [createElement("p", {
        children: "Watching: " + m.Exercise.JointLabel,
    }), createElement("p", {
        children: (arg_4 = romText(m), toText(printf("Knee angle %.0f° · Hip angle %.0f° · Trunk lean %.0f° (limit %.0f°) · Session range of motion %s"))(m.CurrentAngle)(m.CurrentHip)(m.CurrentSpine)(t.MaxSpineDeviation)(arg_4)),
    }), createElement("p", {
        children: toText(printf("A repetition counts when the joint bends below %.0f° and finishes above %.0f°."))(t.InflectionAngle)(t.CompleteAngle),
    }), createElement("div", {
        className: "detail-h",
        children: "Movement right now",
    }), createElement("div", createObj(ofArray([["className", "angle-bar"], (elems = [createElement("div", {
        className: "marker inflection",
        style: {
            left: pct(t.InflectionAngle) + "%",
        },
    }), createElement("div", {
        className: "marker complete",
        style: {
            left: pct(t.CompleteAngle) + "%",
        },
    }), createElement("div", {
        className: "angle-dot",
        style: {
            left: pct(m.CurrentAngle) + "%",
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(ofArray([["className", "bar-legend"], (elems_1 = [createElement("span", {
        children: "⟵ deeper bend",
    }), createElement("span", {
        children: "standing tall ⟶",
    })], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", {
        className: "detail-h",
        children: "Movement over time",
    }), (length(pts) < 2) ? createElement("div", {
        className: "spark-empty",
        children: "The line will appear once the patient starts moving.",
    }) : ((n = (length(pts) | 0), (d = ("M " + join(" L ", mapIndexed((i, a_1) => {
        const arg_7 = (i / (n - 1)) * 560;
        const arg_8 = yFor(a_1);
        return toText(printf("%.1f,%.1f"))(arg_7)(arg_8);
    }, pts))), createElement("svg", createObj(ofArray([["viewBox", (((((0 + " ") + 0) + " ") + 560) + " ") + 130], ["className", "spark"], (elements = ofArray([createElement("path", {
        d: (arg_9 = yFor(t.CompleteAngle), toText(printf("M 0,%.1f H %.1f"))(arg_9)(560)),
        className: "guide",
    }), createElement("path", {
        d: (arg_11 = yFor(t.InflectionAngle), toText(printf("M 0,%.1f H %.1f"))(arg_11)(560)),
        className: "guide",
    }), createElement("path", {
        d: d,
        className: "trace",
    })]), ["children", reactApi.Children.toArray(Array.from(elements))])])))))), createElement("div", {
        className: "detail-h",
        children: "Posture alert log",
    }), isEmpty(m.Engine.Violations) ? createElement("div", {
        className: "empty-note",
        children: "No posture alerts recorded.",
    }) : createElement("div", createObj(ofArray([["className", "violation-list"], (elems_4 = mapIndexed((i_1, v_1) => {
        let elems_3;
        return createElement("div", createObj(ofArray([["key", i_1], ["className", "violation-row"], (elems_3 = [createElement("span", {
            className: "chip",
            children: violationCode(v_1.Code),
        }), createElement("span", {
            className: "v-text",
            children: violationText(v_1.Code),
        }), createElement("span", {
            className: "v-time",
            children: fmtMs(v_1.AtMs),
        })], ["children", reactApi.Children.toArray(Array.from(elems_3))])])));
    }, m.Engine.Violations), ["children", reactApi.Children.toArray(Array.from(elems_4))])])))], ["children", reactApi.Children.toArray(Array.from(elems_5))])])))], ["children", reactApi.Children.toArray(Array.from(elems_6))])])));
}

export function view(model, dispatch) {
    let elems_4, elems_2, elems_1, elems, elems_3, value_30;
    const info = deriveStatus(model);
    return createElement("div", createObj(ofArray([["className", "app"], (elems_4 = [createElement("header", createObj(ofArray([["className", "topbar"], (elems_2 = [createElement("div", createObj(ofArray([["className", "brand"], (elems_1 = [createElement("span", {
        className: "brand-mark",
        children: "◉",
    }), createElement("div", createObj(singleton((elems = [createElement("div", {
        className: "brand-name",
        children: "KineTrack",
    }), createElement("div", {
        className: "brand-sub",
        children: "Watches the patient move and tells you when form breaks down",
    })], ["children", reactApi.Children.toArray(Array.from(elems))]))))], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("span", {
        className: "pill " + statusClass(info.Status),
        children: statusName(info.Status),
    })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("main", createObj(ofArray([["className", "grid"], (elems_3 = [setupCard(model, dispatch), trafficLightCard(info), repsCard(model), isCameraSource(model.Source) ? cameraCard(model, dispatch) : defaultOf(), soapCard(model, info, dispatch), detailCard(model)], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement("footer", createObj(ofArray([["className", "foot"], (value_30 = "KineTrack assists observation only — it is not a medical device and does not replace clinical judgement. All data stays on this computer.", ["children", value_30])])))], ["children", reactApi.Children.toArray(Array.from(elems_4))])])));
}

