# KineTrack — Physiotherapy Motion Dashboard

A camera-based rehab assistant for physiotherapists, written in **F#** and compiled
to JavaScript with **Fable**, using the **Elmish** (Model-View-Update) architecture
and **Feliz** for the React UI. Designed for non-technical clinicians: one screen,
plain language, a big traffic light.

## What it does

- **Computer vision**: MediaPipe pose tracking follows 33 body landmarks from the
  webcam, draws a live skeleton over the patient (it turns **red** when the back
  leans too far), auto-detects which side of the body faces the camera, and
  measures knee angle, hip angle and trunk lean in real time.
- **Traffic light**: GREEN (moving well) / YELLOW (shallow reps or one posture
  warning) / RED (repeated posture failure or no movement), always with a
  plain-language coaching sentence.
- **Repetition engine** (`FormEngine.fs`): counts only full-range reps, flags
  shallow attempts, logs forward-lean violations with timestamps.
- **SOAP notes**: the **O**bjective section is written automatically from what
  the camera measured (reps, range of motion, pace, posture alerts, time);
  the therapist types S / A / P. Copy to clipboard or download as a text file.
- **Patient record**: sessions are saved on the therapist's computer
  (browser localStorage — nothing leaves the machine) and previous sessions for
  the current patient are listed for quick comparison.
- **Practice modes**: three built-in demo patients (perfect / too shallow /
  leaning forward) for training and for testing without a camera.
- **Remote patients (telehealth)**: choose "📱 Patient's phone (send link)" —
  the dashboard shows a QR code and a link. The patient opens it on their
  phone, taps "Start sharing my camera", and their video streams straight into
  the dashboard over an encrypted peer-to-peer WebRTC connection (PeerJS).
  All pose tracking still runs on the therapist's machine, so the traffic
  light, rep counting and SOAP notes work identically for remote sessions.

## Run it on this machine

```powershell
cd physio-dashboard
dotnet tool restore                      # installs the Fable compiler (pinned to 4.x)
$env:DOTNET_ROLL_FORWARD='LatestMajor'   # Fable 4 targets .NET 8; lets it run on .NET 10
dotnet fable src                         # compiles F# -> src/*.fs.js
npm install
npm run dev                              # http://localhost:5173
```

> Notes for this machine: the folder path contains `&`, which breaks npm's
> `.bin` shims — if `npm run dev`/`npm run build` fails, call Vite directly:
> `node node_modules/vite/bin/vite.js` (dev) or
> `node node_modules/vite/bin/vite.js build`.
> Fable stays pinned to 4.x in `dotnet-tools.json` — Fable 5 changed its plugin
> API and cannot compile Feliz 2.x.

## Deploy it (static hosting)

```powershell
dotnet fable src
node node_modules/vite/bin/vite.js build   # or: npm run build
```

This produces a self-contained **`dist/`** folder. Upload it to any static host:

- **Netlify**: drag-and-drop the `dist` folder at app.netlify.com/drop
- **Vercel**: `vercel deploy dist`
- **GitHub Pages**: push `dist` to a `gh-pages` branch
- Any web server (nginx, IIS, Apache) — it is just static files

**The site must be served over HTTPS** (or localhost) — browsers only allow
camera access on secure pages. The MediaPipe tracking model (~5 MB) is fetched
from Google's CDN on first camera start, so the clinic needs internet at least
the first time.

### Remote patient links

The patient link points at wherever the app is running, so it only works from
a patient's phone **after the app is deployed to an HTTPS address** (a phone
cannot open your `localhost`). During development you can expose the dev
server with a tunnel (e.g. `ngrok http 5173`) and share that URL instead.

Connection notes:
- Signaling uses the free public PeerJS cloud server; for a production clinic,
  self-host [PeerServer](https://github.com/peers/peerjs-server) (one small
  Node process) and pass its host to `new Peer(...)` in `src/pose.js` and
  `src/patient.js`.
- Video flows directly phone → doctor (encrypted WebRTC). Very strict NATs or
  hospital firewalls may additionally need a TURN relay (e.g. coturn or
  Twilio's TURN service).

## Camera tips

- Patient side-on, whole body in frame, 2–4 m from the camera.
- The video appears as soon as camera permission is granted; the skeleton
  appears a few seconds later once the tracking model has loaded.
- If the camera is blocked, click the camera icon in the browser's address bar
  and choose "Allow".

> KineTrack assists observation only — it is not a medical device and does not
> replace clinical judgement.
