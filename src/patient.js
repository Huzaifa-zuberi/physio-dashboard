// Patient side of the remote camera link: opens the phone camera and streams
// it to the physiotherapist's dashboard over WebRTC (PeerJS).
// With ?mode=home it instead runs the WHOLE tracking pipeline on the phone —
// self-guided home exercise with the same scoring engine as the clinic.
import { Peer } from "peerjs";
import { startPose } from "./pose.js";
import { toSample } from "./Camera.fs.js";
import { jointAngle, trunkDeviation } from "./PoseMath.fs.js";
import { step, reset } from "./Home.fs.js";

const params = new URLSearchParams(location.search);
const room = (params.get("room") || "").trim();
const homeMode = params.get("mode") === "home";

const statusEl = document.getElementById("status");
const video = document.getElementById("preview");
const startBtn = document.getElementById("start");
const flipBtn = document.getElementById("flip");
const stopBtn = document.getElementById("stopBtn");

let stream = null;
let peer = null;
let call = null;
let facing = "environment"; // back camera first — easier to prop up

const setStatus = (text, tone) => {
  statusEl.textContent = text;
  statusEl.className = "patient-status" + (tone ? " " + tone : "");
};

const cleanup = () => {
  if (call) call.close();
  if (peer) peer.destroy();
  if (stream) stream.getTracks().forEach((t) => t.stop());
  call = null;
  peer = null;
  stream = null;
  video.srcObject = null;
};

// ---------------- home-exercise mode ----------------

const speak = (t) => {
  try {
    const u = new SpeechSynthesisUtterance(t);
    u.rate = 1.05;
    window.speechSynthesis.speak(u);
  } catch (_e) { /* no voice available */ }
};

function startHome() {
  const ex = params.get("ex") || "Exercise";
  const joint = params.get("joint") || "knee";
  const i = parseFloat(params.get("i") || "90");
  const c = parseFloat(params.get("c") || "170");
  const s = parseFloat(params.get("s") || "20");
  const h = parseFloat(params.get("h") || "0");
  const targetReps = parseInt(params.get("reps") || "10", 10);

  const stats = document.getElementById("homeStats");
  const repsEl = document.getElementById("homeReps");
  const targetEl = document.getElementById("homeTarget");
  document.getElementById("preview").hidden = true;

  startBtn.hidden = false;
  startBtn.textContent = "▶ Start my exercise";
  setStatus(`Home exercise: ${ex} — ${targetReps} repetitions. Prop the phone up, stand side-on, whole body visible.`, "");

  let lastReps = 0;
  let running = false;
  let stopPose = null;
  let lastResult = { reps: 0, partials: 0, alerts: 0 };

  const finish = (headline) => {
    running = false;
    if (stopPose) stopPose();
    stopBtn.hidden = true;
    startBtn.hidden = false;
    startBtn.textContent = "▶ Start again";
    setStatus(
      `${headline} ${lastResult.reps} repetitions, ${lastResult.partials} not deep or long enough, ${lastResult.alerts} posture alerts. Show this screen to your physiotherapist at the next visit.`,
      "ok"
    );
  };

  stopBtn.textContent = "■ Finish early";
  stopBtn.addEventListener("click", () => finish("Session ended."));

  startBtn.addEventListener("click", () => {
    if (running) return;
    running = true;
    startBtn.hidden = true;
    reset();
    setStatus("Starting camera — tap “Allow” if asked…", "");
    startPose(
      "patient-cam",
      (lms) => {
        const sample = toSample(lms);
        if (!sample || !running) return;
        const angle =
          joint === "hip"
            ? jointAngle(sample.Shoulder, sample.Hip, sample.Knee)
            : jointAngle(sample.Hip, sample.Knee, sample.Ankle);
        const spine = trunkDeviation(sample.Shoulder, sample.Hip);
        const r = step(i, c, s, h, angle, spine, performance.now());
        lastResult = r;
        repsEl.textContent = String(r.reps);
        if (r.reps !== lastReps) {
          lastReps = r.reps;
          speak(r.reps >= targetReps ? `${r.reps}. All done — well done!` : String(r.reps));
        }
        if (r.reps >= targetReps) finish("✓ Finished!");
      },
      (stop) => {
        stopPose = stop;
        stopBtn.hidden = false;
        stats.hidden = false;
        targetEl.textContent = `of ${targetReps} — the skeleton turns red if your back leans too far`;
        setStatus("Camera on — begin when ready. Reps are counted out loud.", "ok");
        speak(`Ready. ${targetReps} repetitions. Begin when ready.`);
      },
      (err) => {
        running = false;
        startBtn.hidden = false;
        setStatus("The camera couldn't start: " + err, "bad");
      }
    );
  });
}

if (homeMode) {
  startHome();
} else if (!room) {
  setStatus(
    "This link is missing its code. Ask your physiotherapist to send the link again.",
    "bad"
  );
} else {
  setStatus("Ready. Tap the button below to share your camera.", "");
  startBtn.hidden = false;
}

async function start() {
  startBtn.disabled = true;
  try {
    setStatus("Turning on your camera — tap “Allow” if your phone asks…", "");
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: facing, width: 640, height: 480 },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();

    setStatus("Connecting to your physiotherapist…", "");
    peer = new Peer();

    peer.on("open", () => {
      call = peer.call("kinetrack-" + room, stream);
      // No answer stream is expected back; connection is confirmed by ICE state.
      call.on("close", () => {
        setStatus("Sharing stopped.", "warn");
      });
      call.peerConnection.addEventListener("connectionstatechange", () => {
        const st = call.peerConnection.connectionState;
        if (st === "connected") {
          setStatus(
            "✓ Connected — your physiotherapist can see you. Follow their instructions.",
            "ok"
          );
          startBtn.hidden = true;
          flipBtn.hidden = false;
          stopBtn.hidden = false;
        } else if (st === "failed" || st === "disconnected") {
          setStatus(
            "Connection lost. Check your internet, then tap Start again.",
            "bad"
          );
          cleanup();
          startBtn.hidden = false;
          startBtn.disabled = false;
          flipBtn.hidden = true;
          stopBtn.hidden = true;
        }
      });
    });

    peer.on("error", (e) => {
      const type = e && e.type ? e.type : String(e);
      if (type === "peer-unavailable") {
        setStatus(
          "Your physiotherapist's screen isn't ready yet. Ask them to open “Patient's phone” on their dashboard, then tap Start again.",
          "bad"
        );
      } else {
        setStatus("Connection problem (" + type + "). Tap Start to try again.", "bad");
      }
      cleanup();
      startBtn.hidden = false;
      startBtn.disabled = false;
      flipBtn.hidden = true;
      stopBtn.hidden = true;
    });
  } catch (e) {
    const msg =
      e && e.name === "NotAllowedError"
        ? "Camera permission was denied. Allow the camera in your browser settings, then tap Start again."
        : "The camera couldn't start: " + (e && e.message ? e.message : String(e));
    setStatus(msg, "bad");
    cleanup();
    startBtn.disabled = false;
  }
}

if (!homeMode) startBtn.addEventListener("click", start);

flipBtn.addEventListener("click", async () => {
  facing = facing === "environment" ? "user" : "environment";
  cleanup();
  startBtn.disabled = false;
  await start();
});

if (!homeMode) stopBtn.addEventListener("click", () => {
  cleanup();
  setStatus("Sharing stopped. Tap Start to share again.", "warn");
  startBtn.hidden = false;
  startBtn.disabled = false;
  flipBtn.hidden = true;
  stopBtn.hidden = true;
});
