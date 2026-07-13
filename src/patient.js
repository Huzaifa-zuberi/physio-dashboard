// Patient side of the remote camera link: opens the phone camera and streams
// it to the physiotherapist's dashboard over WebRTC (PeerJS).
import { Peer } from "peerjs";

const params = new URLSearchParams(location.search);
const room = (params.get("room") || "").trim();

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

if (!room) {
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

startBtn.addEventListener("click", start);

flipBtn.addEventListener("click", async () => {
  facing = facing === "environment" ? "user" : "environment";
  cleanup();
  startBtn.disabled = false;
  await start();
});

stopBtn.addEventListener("click", () => {
  cleanup();
  setStatus("Sharing stopped. Tap Start to share again.", "warn");
  startBtn.hidden = false;
  startBtn.disabled = false;
  flipBtn.hidden = true;
  stopBtn.hidden = true;
});
