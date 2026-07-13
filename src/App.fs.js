import { Record, Union } from "./fable_modules/fable-library-js.4.29.0/Types.js";
import { array_type, lambda_type, unit_type, option_type, list_type, bool_type, record_type, float64_type, int32_type, string_type, union_type } from "./fable_modules/fable-library-js.4.29.0/Reflection.js";
import { SimMode, sample, SimMode_$reflection } from "./Simulator.fs.js";
import { all, squat, Exercise_$reflection } from "./Exercises.fs.js";
import { processFrame, Frame, violationText, violationCode, ExerciseThresholds, initial, EngineState_$reflection } from "./FormEngine.fs.js";
import { trunkDeviation, jointAngle, Landmark_$reflection } from "./PoseMath.fs.js";
import { tail, choose, indexed, last, head, max as max_1, min as min_1, mapIndexed, singleton, tryFind, cons, fold, append, isEmpty, filter, truncate, pairwise, map, average, reverse, length, toArray, ofArray, empty } from "./fable_modules/fable-library-js.4.29.0/List.js";
import { Cmd_none, Cmd_ofEffect } from "./fable_modules/Fable.Elmish.4.4.0/cmd.fs.js";
import { replace, join, printf, toText } from "./fable_modules/fable-library-js.4.29.0/String.js";
import { now as now_1, toString } from "./fable_modules/fable-library-js.4.29.0/Date.js";
import { saveText } from "./Report.fs.js";
import { startRemotePose, startPose, setSkeletonTone } from "./pose.js";
import { comparePrimitives, stringHash, createObj, equals, int32ToString, disposeSafe, getEnumerator } from "./fable_modules/fable-library-js.4.29.0/Util.js";
import { max, min } from "./fable_modules/fable-library-js.4.29.0/Double.js";
import { toSample } from "./Camera.fs.js";
import { collect, singleton as singleton_1, append as append_1, delay, toList, iterate } from "./fable_modules/fable-library-js.4.29.0/Seq.js";
import { toArray as toArray_1 } from "./fable_modules/fable-library-js.4.29.0/Option.js";
import { draftSoap } from "./gemini.js";
import { createElement } from "react";
import { reactApi } from "./fable_modules/Feliz.2.9.0/./Interop.fs.js";
import { List_distinct } from "./fable_modules/fable-library-js.4.29.0/Seq2.js";
import { defaultOf } from "./fable_modules/Feliz.2.9.0/../.././fable_modules/fable-library-js.4.29.0/Util.js";
import { rangeDouble } from "./fable_modules/fable-library-js.4.29.0/Range.js";
import { op_UnaryNegation_Int32 } from "./fable_modules/fable-library-js.4.29.0/Int32.js";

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
    constructor(date, patient, exercise, reps, partials, violations, rom, deepest, pain, duration, note) {
        super();
        this.date = date;
        this.patient = patient;
        this.exercise = exercise;
        this.reps = (reps | 0);
        this.partials = (partials | 0);
        this.violations = (violations | 0);
        this.rom = rom;
        this.deepest = deepest;
        this.pain = (pain | 0);
        this.duration = duration;
        this.note = note;
    }
}

export function SavedSession_$reflection() {
    return record_type("Physio.App.SavedSession", [], SavedSession, () => [["date", string_type], ["patient", string_type], ["exercise", string_type], ["reps", int32_type], ["partials", int32_type], ["violations", int32_type], ["rom", string_type], ["deepest", float64_type], ["pain", int32_type], ["duration", string_type], ["note", string_type]]);
}

export class Model extends Record {
    constructor(Exercise, Engine, Source, Running, SimTime, SessionMs, LastTickWallMs, CurrentAngle, CurrentSpine, CurrentHip, PrevAngle, LastMovementMs, MinAngle, MaxAngle, History, RepTimestamps, LastAttemptPartial, PatientName, SoapS, SoapOExtra, SoapA, SoapP, PainLevel, PastSessions, ShowSummary, VoiceOn, Calibrating, CalMsLeft, CalMin, CustomTarget, GeminiKey, KeyDraft, GeminiBusy, GeminiError, CameraStarting, CameraStop, CameraError, RoomId, RemoteStatus) {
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
        this.SoapOExtra = SoapOExtra;
        this.SoapA = SoapA;
        this.SoapP = SoapP;
        this.PainLevel = (PainLevel | 0);
        this.PastSessions = PastSessions;
        this.ShowSummary = ShowSummary;
        this.VoiceOn = VoiceOn;
        this.Calibrating = Calibrating;
        this.CalMsLeft = CalMsLeft;
        this.CalMin = CalMin;
        this.CustomTarget = CustomTarget;
        this.GeminiKey = GeminiKey;
        this.KeyDraft = KeyDraft;
        this.GeminiBusy = GeminiBusy;
        this.GeminiError = GeminiError;
        this.CameraStarting = CameraStarting;
        this.CameraStop = CameraStop;
        this.CameraError = CameraError;
        this.RoomId = RoomId;
        this.RemoteStatus = RemoteStatus;
    }
}

export function Model_$reflection() {
    return record_type("Physio.App.Model", [], Model, () => [["Exercise", Exercise_$reflection()], ["Engine", EngineState_$reflection()], ["Source", Source_$reflection()], ["Running", bool_type], ["SimTime", float64_type], ["SessionMs", float64_type], ["LastTickWallMs", float64_type], ["CurrentAngle", float64_type], ["CurrentSpine", float64_type], ["CurrentHip", float64_type], ["PrevAngle", float64_type], ["LastMovementMs", float64_type], ["MinAngle", float64_type], ["MaxAngle", float64_type], ["History", list_type(float64_type)], ["RepTimestamps", list_type(float64_type)], ["LastAttemptPartial", bool_type], ["PatientName", string_type], ["SoapS", string_type], ["SoapOExtra", string_type], ["SoapA", string_type], ["SoapP", string_type], ["PainLevel", int32_type], ["PastSessions", list_type(SavedSession_$reflection())], ["ShowSummary", bool_type], ["VoiceOn", bool_type], ["Calibrating", bool_type], ["CalMsLeft", float64_type], ["CalMin", float64_type], ["CustomTarget", option_type(float64_type)], ["GeminiKey", string_type], ["KeyDraft", string_type], ["GeminiBusy", bool_type], ["GeminiError", option_type(string_type)], ["CameraStarting", bool_type], ["CameraStop", option_type(lambda_type(unit_type, unit_type))], ["CameraError", option_type(string_type)], ["RoomId", string_type], ["RemoteStatus", string_type]]);
}

export class Msg extends Union {
    constructor(tag, fields) {
        super();
        this.tag = tag;
        this.fields = fields;
    }
    cases() {
        return ["Tick", "CameraSample", "CameraReady", "CameraFailed", "StartCamera", "SelectExercise", "SetSource", "Start", "Pause", "Reset", "SetPatientName", "SetSoapS", "SetSoapOExtra", "SetSoapA", "SetSoapP", "SetPain", "SaveSession", "CloseSummary", "CopySoap", "DownloadSoap", "ExportCsv", "SetRemoteStatus", "CopyPatientLink", "ToggleVoice", "CalibrateStart", "ClearTarget", "SetKeyDraft", "SaveGeminiKey", "ClearGeminiKey", "DraftWithAi", "AiDrafted", "AiFailed"];
    }
}

export function Msg_$reflection() {
    return union_type("Physio.App.Msg", [], Msg, () => [[], [["Item", array_type(Landmark_$reflection())]], [["Item", lambda_type(unit_type, unit_type)]], [["Item", string_type]], [], [["Item", string_type]], [["Item", Source_$reflection()]], [], [], [], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item", string_type]], [["Item", int32_type]], [], [], [], [], [], [["Item", string_type]], [], [], [], [], [["Item", string_type]], [], [], [], [["Item1", string_type], ["Item2", string_type]], [["Item", string_type]]]);
}

const tickMs = 66;

const maxStepMs = 250;

const storageKey = "kinetrack-sessions";

const geminiKeyStorage = "kinetrack-gemini-key";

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

function loadGeminiKey() {
    const k = localStorage.getItem(geminiKeyStorage);
    if (k == null) {
        return "";
    }
    else {
        return k;
    }
}

function freshMetrics(model) {
    return new Model(model.Exercise, initial, model.Source, model.Running, 0, 0, 0, 176, 6, 170, 176, 0, 180, 0, empty(), empty(), false, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, false, model.VoiceOn, false, 0, 180, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus);
}

export function init() {
    return [new Model(squat, initial, new Source(1, []), false, 0, 0, 0, 176, 6, 170, 176, 0, 180, 0, empty(), empty(), false, "", "", "", "", "", 0, loadSessions(), false, true, false, 0, 180, undefined, loadGeminiKey(), "", false, undefined, false, undefined, undefined, "", ""), Cmd_ofEffect((dispatch) => {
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

/**
 * Exercise thresholds with the per-patient calibrated target applied.
 */
export function activeThresholds(m) {
    const t = m.Exercise.Thresholds;
    const matchValue = m.CustomTarget;
    if (matchValue == null) {
        return t;
    }
    else {
        return new ExerciseThresholds(matchValue, t.CompleteAngle, t.MaxSpineDeviation);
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
        return new StatusInfo(new ClinicalStatus(1, []), "Not going deep enough", toText(printf("The patient is not bending far enough to count the repetition. Ask if anything hurts, or make today\'s target easier.")));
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
    let target;
    const matchValue_1 = m.CustomTarget;
    if (matchValue_1 == null) {
        target = "";
    }
    else {
        const a = matchValue_1;
        target = toText(printf(" Calibrated per-patient target depth: %.0f°."))(a);
    }
    const arg_6 = romText(m);
    const arg_8 = length(m.Engine.Violations) | 0;
    const arg_9 = fmtMs(m.SessionMs);
    return toText(printf("%s: %d of %d repetitions completed, %d attempt(s) too shallow to count. Joint range of motion %s. Pace %s. Forward-lean posture alerts: %d. Active session time %s.%s Measured by camera-based movement tracking."))(m.Exercise.Name)(m.Engine.RepCount)(m.Exercise.TargetReps)(m.Engine.PartialReps)(arg_6)(pace)(arg_8)(arg_9)(target);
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
    return join("\n", ["SOAP NOTE — KineTrack", toText(printf("Patient: %s"))(name), (arg_1 = toString(now_1(), "yyyy-MM-dd HH:mm"), toText(printf("Date: %s"))(arg_1)), toText(printf("Exercise: %s"))(m.Exercise.Name), "", "S — Subjective", toText(printf("Pain reported: %d/10"))(m.PainLevel), orNone(m.SoapS), "", "O — Objective (measured by camera)", buildObjective(m), (m.SoapOExtra.trim() === "") ? "" : ("Therapist\'s findings: " + m.SoapOExtra.trim()), "", "A — Assessment", orNone(m.SoapA), "", "P — Plan", orNone(m.SoapP)]);
}

function aiPayload(m) {
    let arg_6, arg_8, arg_9;
    const name = m.PatientName.trim();
    const history = map((s_1) => toText(printf("- %s: %s, %d reps (%d too shallow), %d posture alerts, pain %d/10"))(s_1.date)(s_1.exercise)(s_1.reps)(s_1.partials)(s_1.violations)(s_1.pain), truncate(4, filter((s) => {
        if (name !== "") {
            return s.patient.toLocaleLowerCase() === name.toLocaleLowerCase();
        }
        else {
            return false;
        }
    }, m.PastSessions)));
    return join("\n", ["You are assisting a licensed physiotherapist with a SOAP note. From the measured data below, draft a concise professional Assessment (2-3 sentences) and Plan (2-3 sentences with concrete next-session parameters). Use cautious clinical language, do not invent findings beyond the data, and do not diagnose. Return JSON with keys \"assessment\" and \"plan\".", "", (arg_6 = ((name === "") ? "unnamed" : name), toText(printf("Patient: %s"))(arg_6)), (arg_8 = m.SoapS.trim(), toText(printf("Subjective: pain %d/10. %s"))(m.PainLevel)(arg_8)), (arg_9 = buildObjective(m), toText(printf("Objective (camera-measured): %s"))(arg_9)), (m.SoapOExtra.trim() === "") ? "" : ("Therapist\'s own findings: " + m.SoapOExtra.trim()), isEmpty(history) ? "" : ("Previous sessions:\n" + join("\n", history))]);
}

function csvEscape(s) {
    return ("\"" + replace(s, "\"", "\"\"")) + "\"";
}

function exportCsv(m) {
    let arg, arg_1, arg_2, arg_3, arg_7, arg_8, matchValue, s, arg_14, arg_19;
    const info = deriveStatus(m);
    const t = activeThresholds(m);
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
        setSkeletonTone((spine > activeThresholds(m).MaxSpineDeviation) ? "bad" : "ok");
    }
}

function applySample(pose, model) {
    const angle = jointAngle(pose.Hip, pose.Knee, pose.Ankle);
    const spine = trunkDeviation(pose.Shoulder, pose.Hip);
    const hip = jointAngle(pose.Shoulder, pose.Hip, pose.Knee);
    skeletonTone(model, spine);
    const frame = new Frame(angle, spine, model.SessionMs);
    const patternInput = processFrame(activeThresholds(model), model.Engine, frame);
    const events = patternInput[1];
    const engine = patternInput[0];
    if (model.VoiceOn && !model.Calibrating) {
        const enumerator = getEnumerator(events);
        try {
            while (enumerator["System.Collections.IEnumerator.MoveNext"]()) {
                const ev = enumerator["System.Collections.Generic.IEnumerator`1.get_Current"]();
                switch (ev.tag) {
                    case 1: {
                        (function(t){ try { var u = new SpeechSynthesisUtterance(t); u.rate = 1.05; window.speechSynthesis.speak(u); } catch (e) {} })("Go a little deeper.");
                        break;
                    }
                    case 2: {
                        (function(t){ try { var u = new SpeechSynthesisUtterance(t); u.rate = 1.05; window.speechSynthesis.speak(u); } catch (e) {} })("Watch the back. Chest up.");
                        break;
                    }
                    default:
                        if (engine.RepCount === model.Exercise.TargetReps) {
                            (function(t){ try { var u = new SpeechSynthesisUtterance(t); u.rate = 1.05; window.speechSynthesis.speak(u); } catch (e) {} })(toText(printf("%d. Goal reached — great work!"))(engine.RepCount));
                        }
                        else {
                            (function(t){ try { var u = new SpeechSynthesisUtterance(t); u.rate = 1.05; window.speechSynthesis.speak(u); } catch (e) {} })(int32ToString(engine.RepCount));
                        }
                }
            }
        }
        finally {
            disposeSafe(enumerator);
        }
    }
    return fold((acc, ev_1) => {
        switch (ev_1.tag) {
            case 1:
                return new Model(acc.Exercise, acc.Engine, acc.Source, acc.Running, acc.SimTime, acc.SessionMs, acc.LastTickWallMs, acc.CurrentAngle, acc.CurrentSpine, acc.CurrentHip, acc.PrevAngle, acc.LastMovementMs, acc.MinAngle, acc.MaxAngle, acc.History, acc.RepTimestamps, true, acc.PatientName, acc.SoapS, acc.SoapOExtra, acc.SoapA, acc.SoapP, acc.PainLevel, acc.PastSessions, acc.ShowSummary, acc.VoiceOn, acc.Calibrating, acc.CalMsLeft, acc.CalMin, acc.CustomTarget, acc.GeminiKey, acc.KeyDraft, acc.GeminiBusy, acc.GeminiError, acc.CameraStarting, acc.CameraStop, acc.CameraError, acc.RoomId, acc.RemoteStatus);
            case 2:
                return acc;
            default:
                return new Model(acc.Exercise, acc.Engine, acc.Source, acc.Running, acc.SimTime, acc.SessionMs, acc.LastTickWallMs, acc.CurrentAngle, acc.CurrentSpine, acc.CurrentHip, acc.PrevAngle, acc.LastMovementMs, acc.MinAngle, acc.MaxAngle, acc.History, cons(acc.SessionMs, acc.RepTimestamps), false, acc.PatientName, acc.SoapS, acc.SoapOExtra, acc.SoapA, acc.SoapP, acc.PainLevel, acc.PastSessions, acc.ShowSummary, acc.VoiceOn, acc.Calibrating, acc.CalMsLeft, acc.CalMin, acc.CustomTarget, acc.GeminiKey, acc.KeyDraft, acc.GeminiBusy, acc.GeminiError, acc.CameraStarting, acc.CameraStop, acc.CameraError, acc.RoomId, acc.RemoteStatus);
        }
    }, new Model(model.Exercise, engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, angle, spine, hip, angle, (Math.abs(angle - model.PrevAngle) > 0.4) ? model.SessionMs : model.LastMovementMs, min(model.MinAngle, angle), max(model.MaxAngle, angle), truncate(160, cons(angle, model.History)), model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), events);
}

export function update(msg, model) {
    let pose, bind$0040;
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
                        return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, angle, spine, hip, angle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
                    }
                }
                else {
                    return [model, Cmd_none()];
                }
            }
        case 4:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, true, model.CameraStop, undefined, model.RoomId, model.RemoteStatus), Cmd_ofEffect((dispatch) => {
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
                return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, false, stop_1, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
            }
            else {
                stop_1();
                return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, false, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
            }
        }
        case 3:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, false, undefined, msg.fields[0], model.RoomId, model.RemoteStatus), Cmd_none()];
        case 5: {
            const matchValue_2 = tryFind((e) => (e.Id === msg.fields[0]), all);
            if (matchValue_2 == null) {
                return [model, Cmd_none()];
            }
            else {
                return [freshMetrics(new Model(matchValue_2, model.Engine, model.Source, false, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, undefined, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus)), Cmd_none()];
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
                const m_4 = new Model(model.Exercise, model.Engine, src, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, false, (equals(src, new Source(1, [])) && equals(model.Source, new Source(1, []))) ? model.CameraStop : undefined, undefined, model.RoomId, "");
                if (src.tag === 2) {
                    const room = Math.random().toString(36).slice(2, 8);
                    return [new Model(m_4.Exercise, m_4.Engine, m_4.Source, m_4.Running, m_4.SimTime, m_4.SessionMs, m_4.LastTickWallMs, m_4.CurrentAngle, m_4.CurrentSpine, m_4.CurrentHip, m_4.PrevAngle, m_4.LastMovementMs, m_4.MinAngle, m_4.MaxAngle, m_4.History, m_4.RepTimestamps, m_4.LastAttemptPartial, m_4.PatientName, m_4.SoapS, m_4.SoapOExtra, m_4.SoapA, m_4.SoapP, m_4.PainLevel, m_4.PastSessions, m_4.ShowSummary, m_4.VoiceOn, m_4.Calibrating, m_4.CalMsLeft, m_4.CalMin, m_4.CustomTarget, m_4.GeminiKey, m_4.KeyDraft, m_4.GeminiBusy, m_4.GeminiError, m_4.CameraStarting, m_4.CameraStop, m_4.CameraError, room, m_4.RemoteStatus), Cmd_ofEffect((dispatch_1) => {
                        startRemotePose("cam-slot", room, new URL('patient.html?room=' + room, window.location.href).toString(), (lms_2) => {
                            dispatch_1(new Msg(1, [lms_2]));
                        }, (stop_3) => {
                            dispatch_1(new Msg(2, [stop_3]));
                        }, (err_2) => {
                            dispatch_1(new Msg(3, [err_2]));
                        }, (status) => {
                            dispatch_1(new Msg(21, [status]));
                        });
                    })];
                }
                else {
                    return [m_4, Cmd_none()];
                }
            }
        }
        case 7:
            return [new Model(model.Exercise, model.Engine, model.Source, true, model.SimTime, model.SessionMs, Date.now(), model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.SessionMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 8:
            return [new Model(model.Exercise, model.Engine, model.Source, false, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 9:
            return [freshMetrics(new Model(model.Exercise, model.Engine, model.Source, false, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, "", "", "", "", 0, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus)), Cmd_none()];
        case 10:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, msg.fields[0], model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 11:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, msg.fields[0], model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 12:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, msg.fields[0], model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 13:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, msg.fields[0], model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 14:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, msg.fields[0], model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 15:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, msg.fields[0], model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 16: {
            const sessions = truncate(200, cons(new SavedSession(toString(now_1(), "yyyy-MM-dd HH:mm"), model.PatientName.trim(), model.Exercise.Name, model.Engine.RepCount, model.Engine.PartialReps, length(model.Engine.Violations), romText(model), (model.MaxAngle < model.MinAngle) ? Number.NaN : model.MinAngle, model.PainLevel, fmtMs(model.SessionMs), soapText(model)), model.PastSessions));
            saveSessions(sessions);
            return [new Model(model.Exercise, model.Engine, model.Source, false, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, sessions, true, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        }
        case 17:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, false, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 18:
            return [model, Cmd_ofEffect((_arg) => {
                navigator.clipboard.writeText(soapText(model)).catch(() => {});
            })];
        case 19:
            return [model, Cmd_ofEffect((_arg_1) => {
                let arg_1;
                saveText((arg_1 = stamp(), toText(printf("soap-note-%s.txt"))(arg_1)), "text/plain", soapText(model));
            })];
        case 20:
            return [model, Cmd_ofEffect((_arg_2) => {
                exportCsv(model);
            })];
        case 21:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, msg.fields[0]), Cmd_none()];
        case 22:
            return [model, Cmd_ofEffect((_arg_3) => {
                navigator.clipboard.writeText(new URL('patient.html?room=' + model.RoomId, window.location.href).toString()).catch(() => {});
            })];
        case 23:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, !model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 24: {
            if (model.VoiceOn) {
                (function(t){ try { var u = new SpeechSynthesisUtterance(t); u.rate = 1.05; window.speechSynthesis.speak(u); } catch (e) {} })("Calibration. Ask the patient to bend as deep as comfortable, three times.");
            }
            return [(bind$0040 = freshMetrics(model), new Model(bind$0040.Exercise, bind$0040.Engine, bind$0040.Source, true, bind$0040.SimTime, bind$0040.SessionMs, Date.now(), bind$0040.CurrentAngle, bind$0040.CurrentSpine, bind$0040.CurrentHip, bind$0040.PrevAngle, bind$0040.LastMovementMs, bind$0040.MinAngle, bind$0040.MaxAngle, bind$0040.History, bind$0040.RepTimestamps, bind$0040.LastAttemptPartial, bind$0040.PatientName, bind$0040.SoapS, bind$0040.SoapOExtra, bind$0040.SoapA, bind$0040.SoapP, bind$0040.PainLevel, bind$0040.PastSessions, bind$0040.ShowSummary, bind$0040.VoiceOn, true, 12000, 180, bind$0040.CustomTarget, bind$0040.GeminiKey, bind$0040.KeyDraft, bind$0040.GeminiBusy, bind$0040.GeminiError, bind$0040.CameraStarting, bind$0040.CameraStop, bind$0040.CameraError, bind$0040.RoomId, bind$0040.RemoteStatus)), Cmd_none()];
        }
        case 25:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, undefined, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 26:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, msg.fields[0], model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 27: {
            const key = model.KeyDraft.trim();
            localStorage.setItem(geminiKeyStorage, key);
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, key, "", model.GeminiBusy, undefined, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        }
        case 28: {
            localStorage.setItem(geminiKeyStorage, "");
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, "", "", model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        }
        case 29:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, true, undefined, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_ofEffect((dispatch_2) => {
                draftSoap(model.GeminiKey.trim(), aiPayload(model), (a, p) => {
                    dispatch_2(new Msg(30, [a, p]));
                }, (e_1) => {
                    dispatch_2(new Msg(31, [e_1]));
                });
            })];
        case 30:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, msg.fields[0], msg.fields[1], model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, false, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        case 31:
            return [new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs, model.LastTickWallMs, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, false, msg.fields[0], model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus), Cmd_none()];
        default:
            if (!model.Running) {
                return [model, Cmd_none()];
            }
            else {
                const now = Date.now();
                const dt = min(maxStepMs, max(0, now - model.LastTickWallMs));
                const m = new Model(model.Exercise, model.Engine, model.Source, model.Running, model.SimTime, model.SessionMs + dt, now, model.CurrentAngle, model.CurrentSpine, model.CurrentHip, model.PrevAngle, model.LastMovementMs, model.MinAngle, model.MaxAngle, model.History, model.RepTimestamps, model.LastAttemptPartial, model.PatientName, model.SoapS, model.SoapOExtra, model.SoapA, model.SoapP, model.PainLevel, model.PastSessions, model.ShowSummary, model.VoiceOn, model.Calibrating, model.CalMsLeft, model.CalMin, model.CustomTarget, model.GeminiKey, model.KeyDraft, model.GeminiBusy, model.GeminiError, model.CameraStarting, model.CameraStop, model.CameraError, model.RoomId, model.RemoteStatus);
                let m_2;
                const matchValue = m.Source;
                switch (matchValue.tag) {
                    case 1:
                    case 2: {
                        m_2 = m;
                        break;
                    }
                    default: {
                        const m_1 = new Model(m.Exercise, m.Engine, m.Source, m.Running, m.SimTime + (dt / 1000), m.SessionMs, m.LastTickWallMs, m.CurrentAngle, m.CurrentSpine, m.CurrentHip, m.PrevAngle, m.LastMovementMs, m.MinAngle, m.MaxAngle, m.History, m.RepTimestamps, m.LastAttemptPartial, m.PatientName, m.SoapS, m.SoapOExtra, m.SoapA, m.SoapP, m.PainLevel, m.PastSessions, m.ShowSummary, m.VoiceOn, m.Calibrating, m.CalMsLeft, m.CalMin, m.CustomTarget, m.GeminiKey, m.KeyDraft, m.GeminiBusy, m.GeminiError, m.CameraStarting, m.CameraStop, m.CameraError, m.RoomId, m.RemoteStatus);
                        m_2 = applySample(sample(matchValue.fields[0], m_1.SimTime), m_1);
                    }
                }
                if (m_2.Calibrating) {
                    const m_3 = new Model(m_2.Exercise, m_2.Engine, m_2.Source, m_2.Running, m_2.SimTime, m_2.SessionMs, m_2.LastTickWallMs, m_2.CurrentAngle, m_2.CurrentSpine, m_2.CurrentHip, m_2.PrevAngle, m_2.LastMovementMs, m_2.MinAngle, m_2.MaxAngle, m_2.History, m_2.RepTimestamps, m_2.LastAttemptPartial, m_2.PatientName, m_2.SoapS, m_2.SoapOExtra, m_2.SoapA, m_2.SoapP, m_2.PainLevel, m_2.PastSessions, m_2.ShowSummary, m_2.VoiceOn, m_2.Calibrating, m_2.CalMsLeft - dt, min(m_2.CalMin, m_2.CurrentAngle), m_2.CustomTarget, m_2.GeminiKey, m_2.KeyDraft, m_2.GeminiBusy, m_2.GeminiError, m_2.CameraStarting, m_2.CameraStop, m_2.CameraError, m_2.RoomId, m_2.RemoteStatus);
                    if (m_3.CalMsLeft <= 0) {
                        const target = max(60, min(140, m_3.CalMin + 8));
                        if (m_3.VoiceOn) {
                            (function(t){ try { var u = new SpeechSynthesisUtterance(t); u.rate = 1.05; window.speechSynthesis.speak(u); } catch (e) {} })(toText(printf("Target set to %.0f degrees."))(target));
                        }
                        return [freshMetrics(new Model(m_3.Exercise, m_3.Engine, m_3.Source, false, m_3.SimTime, m_3.SessionMs, m_3.LastTickWallMs, m_3.CurrentAngle, m_3.CurrentSpine, m_3.CurrentHip, m_3.PrevAngle, m_3.LastMovementMs, m_3.MinAngle, m_3.MaxAngle, m_3.History, m_3.RepTimestamps, m_3.LastAttemptPartial, m_3.PatientName, m_3.SoapS, m_3.SoapOExtra, m_3.SoapA, m_3.SoapP, m_3.PainLevel, m_3.PastSessions, m_3.ShowSummary, m_3.VoiceOn, m_3.Calibrating, m_3.CalMsLeft, m_3.CalMin, target, m_3.GeminiKey, m_3.KeyDraft, m_3.GeminiBusy, m_3.GeminiError, m_3.CameraStarting, m_3.CameraStop, m_3.CameraError, m_3.RoomId, m_3.RemoteStatus)), Cmd_none()];
                    }
                    else {
                        return [m_3, Cmd_none()];
                    }
                }
                else {
                    return [m_2, Cmd_none()];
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

function knownPatients(m) {
    return truncate(25, List_distinct(filter((p) => (p !== ""), map((s) => s.patient, m.PastSessions)), {
        Equals: (x, y) => (x === y),
        GetHashCode: stringHash,
    }));
}

function setupCard(m, dispatch) {
    let elems_8, elems_1, elems, elems_3, elems_2, elems_5, elems_4, elems_7, elems_6;
    return createElement("div", createObj(ofArray([["className", "card setup-card"], (elems_8 = [createElement("div", createObj(ofArray([["className", "step"], (elems_1 = [createElement("span", {
        className: "step-label",
        children: "Patient",
    }), createElement("input", {
        className: "select",
        type: "text",
        placeholder: "Patient name",
        list: "patient-list",
        value: m.PatientName,
        onChange: (ev) => {
            dispatch(new Msg(10, [ev.target.value]));
        },
    }), createElement("datalist", createObj(ofArray([["id", "patient-list"], (elems = map((name_4) => createElement("option", {
        key: name_4,
        value: name_4,
    }), knownPatients(m)), ["children", reactApi.Children.toArray(Array.from(elems))])])))], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), createElement("div", createObj(ofArray([["className", "step"], (elems_3 = [createElement("span", {
        className: "step-label",
        children: "Exercise",
    }), createElement("select", createObj(ofArray([["className", "select"], ["value", m.Exercise.Id], ["onChange", (ev_1) => {
        dispatch(new Msg(5, [ev_1.target.value]));
    }], (elems_2 = map((e) => createElement("option", {
        key: e.Id,
        value: e.Id,
        children: e.Name,
    }), all), ["children", reactApi.Children.toArray(Array.from(elems_2))])])))], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement("div", createObj(ofArray([["className", "step"], (elems_5 = [createElement("span", {
        className: "step-label",
        children: "Watch the patient with",
    }), createElement("select", createObj(ofArray([["className", "select"], ["value", sourceId(m.Source)], ["onChange", (ev_2) => {
        dispatch(new Msg(6, [sourceFromId(ev_2.target.value)]));
    }], (elems_4 = [createElement("option", {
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
    })], ["children", reactApi.Children.toArray(Array.from(elems_4))])])))], ["children", reactApi.Children.toArray(Array.from(elems_5))])]))), createElement("div", createObj(ofArray([["className", "step grow"], (elems_7 = [createElement("span", {
        className: "step-label",
        children: "Session",
    }), createElement("div", createObj(ofArray([["className", "transport"], (elems_6 = [createElement("button", {
        className: m.Running ? "btn big pause" : "btn big go",
        children: m.Running ? "⏸ Pause" : "▶ Start",
        onClick: (_arg) => {
            dispatch(m.Running ? (new Msg(8, [])) : (new Msg(7, [])));
        },
    }), createElement("button", {
        className: "btn ghost",
        children: "🎯 Set target",
        disabled: m.Calibrating,
        onClick: (_arg_1) => {
            dispatch(new Msg(24, []));
        },
    }), createElement("button", {
        className: "btn ghost",
        children: m.VoiceOn ? "🔊 Voice on" : "🔇 Voice off",
        onClick: (_arg_2) => {
            dispatch(new Msg(23, []));
        },
    }), createElement("button", {
        className: "btn ghost",
        children: "Start over",
        onClick: (_arg_3) => {
            dispatch(new Msg(9, []));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_6))])])))], ["children", reactApi.Children.toArray(Array.from(elems_7))])])))], ["children", reactApi.Children.toArray(Array.from(elems_8))])])));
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

function repsCard(m, dispatch) {
    let elems, elems_1, matchValue, t, elems_2, arg_4, arg_6, matchValue_1, s;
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
    }), (matchValue = m.CustomTarget, (matchValue == null) ? defaultOf() : ((t = matchValue, createElement("div", createObj(ofArray([["className", "rep-sentence"], (elems_2 = [createElement("span", {
        children: toText(printf("🎯 Personal target: bend past %.0f° (calibrated) "))(t),
    }), createElement("button", {
        className: "linkish",
        children: "clear",
        onClick: (_arg) => {
            dispatch(new Msg(25, []));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_2))])])))))), (m.Engine.PartialReps > 0) ? createElement("div", {
        className: "rep-sentence warn",
        children: (arg_4 = ((m.Engine.PartialReps === 1) ? "" : "s"), toText(printf("%d movement%s didn\'t go deep enough to count."))(m.Engine.PartialReps)(arg_4)),
    }) : defaultOf(), (alerts > 0) ? createElement("div", {
        className: "rep-sentence warn",
        children: (arg_6 = ((alerts === 1) ? "" : "s"), toText(printf("%d posture alert%s — leaning too far forward."))(alerts)(arg_6)),
    }) : defaultOf(), (matchValue_1 = repTempo(m), (matchValue_1 == null) ? defaultOf() : ((s = matchValue_1, createElement("div", {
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
    const spineOver = m.CurrentSpine > activeThresholds(m).MaxSpineDeviation;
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
            dispatch(new Msg(22, []));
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

function soapCard(m, info, dispatch) {
    let elems_5, elems_1, elems, elems_2, elems_3, elems_4, elems_8, elems_6, elems_7, matchValue, value_114, elems_9, arg, elems_11;
    const name = m.PatientName.trim().toLocaleLowerCase();
    const history = truncate(5, filter((s) => {
        if (name === "") {
            return true;
        }
        else {
            return s.patient.toLocaleLowerCase() === name;
        }
    }, m.PastSessions));
    return card("soap-card", "SOAP note (saved on this computer)", ofArray([createElement("div", createObj(ofArray([["className", "soap-grid"], (elems_5 = [createElement("div", createObj(ofArray([["className", "soap-block"], (elems_1 = [createElement("span", {
        className: "soap-label",
        children: "S — How does the patient feel? (pain 0–10)",
    }), createElement("div", createObj(ofArray([["className", "pain-scale"], (elems = map((level) => createElement("button", {
        key: level,
        className: (m.PainLevel === level) ? "pain-btn on" : ((level >= 7) ? "pain-btn high" : "pain-btn"),
        children: int32ToString(level),
        onClick: (_arg) => {
            dispatch(new Msg(15, [level]));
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
    }), createElement("textarea", {
        className: "notes slim",
        placeholder: "Add your own findings the camera can\'t see — swelling, tenderness, gait…",
        value: m.SoapOExtra,
        onChange: (ev_1) => {
            dispatch(new Msg(12, [ev_1.target.value]));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), createElement("div", createObj(ofArray([["className", "soap-block"], (elems_3 = [createElement("span", {
        className: "soap-label",
        children: "A — Your assessment",
    }), createElement("textarea", {
        className: "notes",
        placeholder: assessSuggestion(info),
        value: m.SoapA,
        onChange: (ev_2) => {
            dispatch(new Msg(13, [ev_2.target.value]));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), createElement("div", createObj(ofArray([["className", "soap-block"], (elems_4 = [createElement("span", {
        className: "soap-label",
        children: "P — Plan for next time",
    }), createElement("textarea", {
        className: "notes",
        placeholder: "e.g. Increase to 12 repetitions; add a 2-second hold at the bottom.",
        value: m.SoapP,
        onChange: (ev_3) => {
            dispatch(new Msg(14, [ev_3.target.value]));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_4))])])))], ["children", reactApi.Children.toArray(Array.from(elems_5))])]))), createElement("div", createObj(ofArray([["className", "gemini-row"], (elems_8 = [(m.GeminiKey === "") ? createElement("div", createObj(ofArray([["className", "gemini-setup"], (elems_6 = [createElement("input", {
        className: "select gemini-key",
        type: "password",
        placeholder: "Paste your Google Gemini API key to enable AI drafts",
        value: m.KeyDraft,
        onChange: (ev_4) => {
            dispatch(new Msg(26, [ev_4.target.value]));
        },
    }), createElement("button", {
        className: "btn ghost",
        children: "Save key",
        disabled: m.KeyDraft.trim() === "",
        onClick: (_arg_1) => {
            dispatch(new Msg(27, []));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_6))])]))) : createElement("div", createObj(ofArray([["className", "gemini-setup"], (elems_7 = [createElement("button", {
        className: "btn ghost ai",
        disabled: m.GeminiBusy,
        children: m.GeminiBusy ? "✨ Drafting with Gemini…" : "✨ AI draft: assessment & plan",
        onClick: (_arg_2) => {
            dispatch(new Msg(29, []));
        },
    }), createElement("button", {
        className: "linkish",
        children: "change key",
        onClick: (_arg_3) => {
            dispatch(new Msg(28, []));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_7))])]))), (matchValue = m.GeminiError, (matchValue == null) ? defaultOf() : createElement("div", {
        className: "cam-error",
        children: "AI draft failed: " + matchValue,
    })), createElement("div", createObj(ofArray([["className", "friendly-caption"], (value_114 = "The AI draft is a starting point written from the measured data — always review and edit it before saving. The key is stored only in this browser.", ["children", value_114])])))], ["children", reactApi.Children.toArray(Array.from(elems_8))])]))), createElement("div", createObj(ofArray([["className", "export-row"], (elems_9 = [createElement("button", {
        className: "btn big go slim",
        children: "✔ Finish & save session",
        onClick: (_arg_4) => {
            dispatch(new Msg(16, []));
        },
    }), createElement("button", {
        className: "btn ghost",
        children: "📋 Copy note",
        onClick: (_arg_5) => {
            dispatch(new Msg(18, []));
        },
    }), createElement("button", {
        className: "btn ghost",
        children: "⬇ Download note",
        onClick: (_arg_6) => {
            dispatch(new Msg(19, []));
        },
    }), createElement("button", {
        className: "btn ghost",
        children: "Download data (CSV)",
        onClick: (_arg_7) => {
            dispatch(new Msg(20, []));
        },
    })], ["children", reactApi.Children.toArray(Array.from(elems_9))])]))), createElement("div", {
        className: "soap-label",
        children: isEmpty(history) ? "Previous sessions: none saved yet on this computer." : ((arg = ((name === "") ? "" : (" for " + m.PatientName.trim())), toText(printf("Previous sessions%s:"))(arg))),
    }), isEmpty(history) ? defaultOf() : createElement("div", createObj(ofArray([["className", "sessions-list"], (elems_11 = mapIndexed((i, s_1) => {
        let elems_10, arg_4;
        return createElement("div", createObj(ofArray([["key", i], ["className", "session-row"], (elems_10 = [createElement("span", {
            className: "s-date",
            children: s_1.date,
        }), createElement("span", {
            className: "s-info",
            children: (arg_4 = ((s_1.violations === 1) ? "" : "s"), toText(printf("%s — %d reps · %d posture alert%s · pain %d/10 · %s"))(s_1.exercise)(s_1.reps)(s_1.violations)(arg_4)(s_1.pain)(s_1.duration)),
        })], ["children", reactApi.Children.toArray(Array.from(elems_10))])])));
    }, history), ["children", reactApi.Children.toArray(Array.from(elems_11))])])))]));
}

function chartlet(title, values, fmt) {
    let elems_2, elems, elements;
    const n = length(values) | 0;
    if (n < 2) {
        return defaultOf();
    }
    else {
        const vmin = min_1(values, {
            Compare: comparePrimitives,
        });
        const vmax = max_1(values, {
            Compare: comparePrimitives,
        });
        const range = ((vmax - vmin) < 1E-09) ? 1 : (vmax - vmin);
        const pt = (i, v) => [8 + ((i / (n - 1)) * (260 - 16)), (64 - 8) - (((v - vmin) / range) * (64 - 16))];
        const d = "M " + join(" L ", mapIndexed((i_1, v_1) => {
            const patternInput = pt(i_1, v_1);
            return toText(printf("%.1f,%.1f"))(patternInput[0])(patternInput[1]);
        }, values));
        return createElement("div", createObj(ofArray([["className", "chartlet"], (elems_2 = [createElement("div", createObj(ofArray([["className", "chartlet-head"], (elems = [createElement("span", {
            className: "soap-label",
            children: title,
        }), createElement("span", {
            className: "chartlet-delta",
            children: (fmt(head(values)) + " → ") + fmt(last(values)),
        })], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("svg", createObj(ofArray([["viewBox", (((((0 + " ") + 0) + " ") + 260) + " ") + 64], ["className", "spark"], (elements = toList(delay(() => append_1(singleton_1(createElement("path", {
            d: d,
            className: "trace",
        })), delay(() => collect((matchValue) => {
            const patternInput_1 = pt(matchValue[0], matchValue[1]);
            return singleton_1(createElement("circle", {
                cx: patternInput_1[0],
                cy: patternInput_1[1],
                r: 3.5,
                className: "dot",
            }));
        }, indexed(values)))))), ["children", reactApi.Children.toArray(Array.from(elements))])])))], ["children", reactApi.Children.toArray(Array.from(elems_2))])])));
    }
}

function progressCard(m) {
    let arg, arg_1, elems, clo_2, clo_3, clo_4, value_5;
    const name = m.PatientName.trim().toLocaleLowerCase();
    if (name === "") {
        return defaultOf();
    }
    else {
        const hist = reverse(filter((s) => (s.patient.toLocaleLowerCase() === name), m.PastSessions));
        if (length(hist) < 2) {
            return defaultOf();
        }
        else {
            const reps = map((s_1) => s_1.reps, hist);
            const pain = map((s_2) => s_2.pain, hist);
            const deep = choose((s_3) => {
                if (((typeof s_3.deepest) === "number") && !Number.isNaN(s_3.deepest)) {
                    return s_3.deepest;
                }
                else {
                    return undefined;
                }
            }, hist);
            return card("progress-card", (arg = m.PatientName.trim(), (arg_1 = (length(hist) | 0), toText(printf("Progress — %s (%d saved sessions)"))(arg)(arg_1))), ofArray([createElement("div", createObj(ofArray([["className", "charts-row"], (elems = [chartlet("Repetitions", reps, (clo_2 = toText(printf("%.0f")), clo_2)), (length(deep) >= 2) ? chartlet("Deepest bend (lower = deeper)", deep, (clo_3 = toText(printf("%.0f°")), clo_3)) : defaultOf(), chartlet("Pain (0–10)", pain, (clo_4 = toText(printf("%.0f")), clo_4))], ["children", reactApi.Children.toArray(Array.from(elems))])]))), createElement("div", createObj(ofArray([["className", "friendly-caption"], (value_5 = "Each dot is one saved session, oldest to newest. Show this to the patient — progress is the best motivator.", ["children", value_5])])))]));
        }
    }
}

function summaryOverlay(m, dispatch) {
    let elems_3, elems_2, elems_1, p, delta, arg_3, arg_8;
    if (!m.ShowSummary) {
        return defaultOf();
    }
    else {
        const matchValue = m.PastSessions;
        if (!isEmpty(matchValue)) {
            const current = head(matchValue);
            const prev = tryFind((s) => {
                if (s.patient === current.patient) {
                    return s.exercise === current.exercise;
                }
                else {
                    return false;
                }
            }, tail(matchValue));
            const stat = (value, label) => {
                let elems;
                return createElement("div", createObj(ofArray([["className", "sum-stat"], (elems = [createElement("span", {
                    className: "sum-value",
                    children: value,
                }), createElement("span", {
                    className: "mini-label",
                    children: label,
                })], ["children", reactApi.Children.toArray(Array.from(elems))])])));
            };
            const deepestText = (((typeof current.deepest) === "number") && !Number.isNaN(current.deepest)) ? toText(printf("%.0f°"))(current.deepest) : "—";
            return createElement("div", createObj(ofArray([["className", "overlay"], (elems_3 = [createElement("div", createObj(ofArray([["className", "card summary-card"], (elems_2 = [createElement("div", {
                className: "card-title",
                children: "Session saved ✓",
            }), createElement("div", createObj(ofArray([["className", "sum-grid"], (elems_1 = [stat(int32ToString(current.reps), "repetitions"), stat(deepestText, "deepest bend"), stat(int32ToString(current.violations), "posture alerts"), stat(toText(printf("%d/10"))(current.pain), "pain"), stat(current.duration, "duration")], ["children", reactApi.Children.toArray(Array.from(elems_1))])]))), (prev == null) ? createElement("div", {
                className: "rep-sentence",
                children: "First saved session for this patient and exercise — the baseline for progress tracking.",
            }) : ((p = prev, (delta = ((current.reps - p.reps) | 0), createElement("div", {
                className: (delta >= 0) ? "rep-sentence good" : "rep-sentence warn",
                children: (delta > 0) ? ((arg_3 = ((delta === 1) ? "" : "s"), toText(printf("▲ %d more rep%s than last time (%s: %d reps, pain %d/10). Show the patient!"))(delta)(arg_3)(p.date)(p.reps)(p.pain))) : ((delta === 0) ? toText(printf("Same reps as last time (%s). Consistency counts."))(p.date) : ((arg_8 = (op_UnaryNegation_Int32(delta) | 0), toText(printf("▼ %d fewer reps than last time (%s: %d reps). Worth asking why — fatigue, pain, or a harder target?"))(arg_8)(p.date)(p.reps)))),
            })))), createElement("button", {
                className: "btn big go slim",
                children: "Done",
                onClick: (_arg) => {
                    dispatch(new Msg(17, []));
                },
            })], ["children", reactApi.Children.toArray(Array.from(elems_2))])])))], ["children", reactApi.Children.toArray(Array.from(elems_3))])])));
        }
        else {
            return defaultOf();
        }
    }
}

function detailCard(m) {
    let elems_6, elems_5, arg_4, elems, elems_1, n, d, elements, arg_9, arg_11, elems_4;
    const t = activeThresholds(m);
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
    let elems_4, elems_2, elems_1, elems, arg, elems_3, value_34;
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
    })], ["children", reactApi.Children.toArray(Array.from(elems_2))])]))), model.Calibrating ? createElement("div", {
        className: "toast",
        children: (arg = Math.ceil(model.CalMsLeft / 1000), toText(printf("🎯 Calibrating — ask the patient to bend as deep as comfortable, 3 times. %.0f s left…"))(arg)),
    }) : defaultOf(), createElement("main", createObj(ofArray([["className", "grid"], (elems_3 = [setupCard(model, dispatch), trafficLightCard(info), repsCard(model, dispatch), isCameraSource(model.Source) ? cameraCard(model, dispatch) : defaultOf(), progressCard(model), soapCard(model, info, dispatch), detailCard(model)], ["children", reactApi.Children.toArray(Array.from(elems_3))])]))), summaryOverlay(model, dispatch), createElement("footer", createObj(ofArray([["className", "foot"], (value_34 = "KineTrack assists observation only — it is not a medical device and does not replace clinical judgement. All data stays on this computer.", ["children", value_34])])))], ["children", reactApi.Children.toArray(Array.from(elems_4))])])));
}

