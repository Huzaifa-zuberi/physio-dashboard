// MediaPipe pose bridge for the F# app — two video sources, one pipeline:
//   startPose(...)       – the doctor's local webcam
//   startRemotePose(...) – the patient's phone camera via WebRTC (PeerJS)
// Both attach a video + skeleton overlay inside the slot element and stream
// 33 landmarks per frame back to F#.
import { FilesetResolver, PoseLandmarker } from "@mediapipe/tasks-vision";
import { Peer } from "peerjs";
import QRCode from "qrcode";

const WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

// Skeleton tone is driven from F#: green while posture is good, red on a
// posture violation, amber for warnings.
const TONES = { ok: "#0ca30c", warn: "#fab219", bad: "#d03b3b" };
let currentTone = "ok";

export function setSkeletonTone(tone) {
  if (TONES[tone]) currentTone = tone;
}

// BlazePose landmark pairs to draw as bones.
const BONES = [
  [11, 12],
  [11, 13], [13, 15],
  [12, 14], [14, 16],
  [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27],
  [24, 26], [26, 28],
  [27, 31], [28, 32],
];

const DOTS = [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];

// ---------- shared pieces ----------

function makeUi() {
  const wrap = document.createElement("div");
  wrap.className = "cam-wrap";

  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.autoplay = true;
  video.className = "cam-video";

  const canvas = document.createElement("canvas");
  canvas.className = "cam-canvas";

  const status = document.createElement("div");
  status.className = "cam-status";

  wrap.appendChild(video);
  wrap.appendChild(canvas);
  wrap.appendChild(status);

  const setStatus = (text) => {
    status.textContent = text || "";
    status.style.display = text ? "block" : "none";
  };

  return { wrap, video, canvas, setStatus };
}

async function loadLandmarker() {
  const vision = await FilesetResolver.forVisionTasks(WASM_URL);
  const options = (delegate) => ({
    baseOptions: { modelAssetPath: MODEL_URL, delegate },
    runningMode: "VIDEO",
    numPoses: 1,
  });
  try {
    return await PoseLandmarker.createFromOptions(vision, options("GPU"));
  } catch (_gpuErr) {
    return await PoseLandmarker.createFromOptions(vision, options("CPU"));
  }
}

function drawSkeleton(video, canvas, lms) {
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w || !h) return;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, w, h);
  if (!lms) return;

  ctx.strokeStyle = TONES[currentTone];
  ctx.lineWidth = Math.max(3, w / 200);
  ctx.lineCap = "round";

  for (const [a, b] of BONES) {
    ctx.beginPath();
    ctx.moveTo(lms[a].x * w, lms[a].y * h);
    ctx.lineTo(lms[b].x * w, lms[b].y * h);
    ctx.stroke();
  }

  ctx.fillStyle = "#ffffff";
  for (const i of DOTS) {
    ctx.beginPath();
    ctx.arc(lms[i].x * w, lms[i].y * h, Math.max(4, w / 160), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(lms[0].x * w, lms[0].y * h, Math.max(10, w / 60), 0, Math.PI * 2);
  ctx.stroke();
}

// ---------- doctor's local webcam ----------

export function startPose(slotId, onFrame, onReady, onError) {
  let stopped = false;
  let rafId = 0;
  let stream = null;
  let landmarker = null;
  const ui = makeUi();

  const stop = () => {
    stopped = true;
    cancelAnimationFrame(rafId);
    if (stream) stream.getTracks().forEach((t) => t.stop());
    if (landmarker) landmarker.close();
    if (ui.wrap.parentNode) ui.wrap.parentNode.removeChild(ui.wrap);
  };

  (async () => {
    try {
      // Camera first — the patient appears on screen right away.
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
      });
      if (stopped) {
        stop();
        return;
      }
      ui.video.srcObject = stream;
      await ui.video.play();
      const slot = document.getElementById(slotId);
      if (slot) slot.appendChild(ui.wrap);
      ui.setStatus("Camera on. Loading movement tracking…");

      landmarker = await loadLandmarker();
      if (stopped) {
        stop();
        return;
      }
      ui.setStatus(null);
      onReady(stop);

      let lastTime = -1;
      const loop = () => {
        if (stopped) return;
        if (ui.video.currentTime !== lastTime) {
          lastTime = ui.video.currentTime;
          const res = landmarker.detectForVideo(ui.video, performance.now());
          if (res.landmarks && res.landmarks.length > 0) {
            const lms = res.landmarks[0];
            drawSkeleton(ui.video, ui.canvas, lms);
            onFrame(
              lms.map((l) => ({ x: l.x, y: l.y, z: l.z, visibility: l.visibility }))
            );
          } else {
            drawSkeleton(ui.video, ui.canvas, null);
          }
        }
        rafId = requestAnimationFrame(loop);
      };
      loop();
    } catch (e) {
      stop();
      const msg =
        e && e.name === "NotAllowedError"
          ? "camera permission was denied — click the camera icon in the address bar to allow it"
          : e && e.message
            ? e.message
            : String(e);
      onError(msg);
    }
  })();
}

// ---------- patient's phone camera over WebRTC ----------

export function startRemotePose(
  slotId,
  roomId,
  patientUrl,
  onFrame,
  onReady,
  onError,
  onStatus
) {
  let stopped = false;
  let rafId = 0;
  let landmarker = null;
  let peer = null;
  let activeCall = null;
  const ui = makeUi();
  const slot = document.getElementById(slotId);

  // Waiting panel: QR code + the link itself.
  const waiting = document.createElement("div");
  waiting.className = "remote-wait";
  const hint = document.createElement("div");
  hint.className = "cam-hint";
  hint.textContent = "Ask the patient to scan this code with their phone camera:";
  const qrCanvas = document.createElement("canvas");
  qrCanvas.className = "remote-qr";
  const linkText = document.createElement("div");
  linkText.className = "remote-link";
  linkText.textContent = patientUrl;
  waiting.appendChild(hint);
  waiting.appendChild(qrCanvas);
  waiting.appendChild(linkText);
  if (slot) slot.appendChild(waiting);
  QRCode.toCanvas(qrCanvas, patientUrl, {
    width: 210,
    margin: 1,
    color: { dark: "#0d0d0d", light: "#ffffff" },
  }).catch(() => {});

  const stop = () => {
    stopped = true;
    cancelAnimationFrame(rafId);
    if (activeCall) activeCall.close();
    if (peer) peer.destroy();
    if (landmarker) landmarker.close();
    if (waiting.parentNode) waiting.parentNode.removeChild(waiting);
    if (ui.wrap.parentNode) ui.wrap.parentNode.removeChild(ui.wrap);
  };

  const showWaiting = () => {
    if (ui.wrap.parentNode) ui.wrap.parentNode.removeChild(ui.wrap);
    if (slot && !waiting.parentNode) slot.appendChild(waiting);
  };

  const runLoop = () => {
    let lastTime = -1;
    const loop = () => {
      if (stopped) return;
      if (ui.video.currentTime !== lastTime && ui.video.videoWidth > 0) {
        lastTime = ui.video.currentTime;
        const res = landmarker.detectForVideo(ui.video, performance.now());
        if (res.landmarks && res.landmarks.length > 0) {
          const lms = res.landmarks[0];
          drawSkeleton(ui.video, ui.canvas, lms);
          onFrame(
            lms.map((l) => ({ x: l.x, y: l.y, z: l.z, visibility: l.visibility }))
          );
        } else {
          drawSkeleton(ui.video, ui.canvas, null);
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    loop();
  };

  try {
    onStatus("waiting");
    peer = new Peer("kinetrack-" + roomId);

    peer.on("error", (e) => {
      if (stopped) return;
      const type = e && e.type ? e.type : String(e);
      // Transient network errors shouldn't kill the invite.
      if (type === "peer-unavailable") return;
      onError(type);
    });

    peer.on("call", (call) => {
      if (stopped) return;
      if (activeCall) activeCall.close();
      activeCall = call;
      call.answer(); // receive-only: the doctor sends no video back
      call.on("stream", async (stream) => {
        if (stopped) return;
        try {
          ui.video.srcObject = stream;
          await ui.video.play();
          if (waiting.parentNode) waiting.parentNode.removeChild(waiting);
          if (slot && !ui.wrap.parentNode) slot.appendChild(ui.wrap);
          ui.setStatus("Patient connected. Loading movement tracking…");
          if (!landmarker) landmarker = await loadLandmarker();
          if (stopped) return;
          ui.setStatus(null);
          onStatus("connected");
          runLoop();
        } catch (e) {
          onError(e && e.message ? e.message : String(e));
        }
      });
      call.on("close", () => {
        if (stopped) return;
        cancelAnimationFrame(rafId);
        onStatus("disconnected");
        showWaiting();
      });
    });

    // Hand the stop handle back straight away so switching source cleans up.
    onReady(stop);
  } catch (e) {
    stop();
    onError(e && e.message ? e.message : String(e));
  }
}
