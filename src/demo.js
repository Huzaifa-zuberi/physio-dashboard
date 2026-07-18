// "How it should look" — an animated coach figure demonstrating perfect form
// for the currently selected exercise. Crucially, it is driven by the SAME
// compiled F# engine (Simulator + PoseMath) that scores the patient, so the
// demo and the scoring can never disagree.
import { demoSample } from "./Simulator.fs.js";
import { jointAngle } from "./PoseMath.fs.js";

const BLUE = "#3987e5";
const GOOD = "#0ca30c";
const INK2 = "#c3c2b7";
const BASE = "#383835";

// Set from F# whenever the therapist picks an exercise.
let exercise = { id: "squat", inflection: 90, complete: 170 };

export function setDemoExercise(id, inflection, complete) {
  exercise = { id, inflection, complete };
}

export function startDemo(canvasId) {
  const t0 = performance.now();

  const loop = () => {
    const canvas = document.getElementById(canvasId);
    if (canvas) {
      const t = (performance.now() - t0) / 1000;
      draw(canvas, demoSample(exercise.id, t));
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function draw(canvas, s) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, w, h);

  // Map the simulator's normalized coordinates onto the canvas.
  const scale = h * 1.15;
  const px = (l) => (l.x - 0.46) * scale + w * 0.5;
  const py = (l) => (l.y - 0.9) * scale + h * 0.86;
  const pxy = (x, y) => [px({ x }), py({ y })];

  const sh = s.Shoulder;
  const hip = s.Hip;
  const knee = s.Knee;
  const ankle = s.Ankle;

  const kneeAngle = jointAngle(hip, knee, ankle);

  // Fixed ground line (the floor never moves, even when the ankle does).
  const groundY = py({ y: 0.9 }) + 6;
  ctx.strokeStyle = BASE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.06, groundY);
  ctx.lineTo(w * 0.94, groundY);
  ctx.stroke();

  // ---- per-exercise props, drawn behind the figure ----
  ctx.strokeStyle = BASE;
  ctx.lineWidth = 4;
  if (exercise.id === "sit-to-stand") {
    // Chair whose seat meets the hips at the bottom of the movement.
    const [sx1, sy] = pxy(0.26, 0.675);
    const [sx2] = pxy(0.4, 0.675);
    ctx.beginPath();
    ctx.moveTo(sx1, sy);
    ctx.lineTo(sx2, sy);
    ctx.moveTo(sx1 + 3, sy);
    ctx.lineTo(sx1 + 3, groundY);
    ctx.moveTo(sx2 - 3, sy);
    ctx.lineTo(sx2 - 3, groundY);
    // backrest
    ctx.moveTo(sx1 + 3, sy);
    ctx.lineTo(sx1 + 3, sy - scale * 0.13);
    ctx.stroke();
  } else if (exercise.id === "knee-extension") {
    // Bench under the seated figure.
    const [bx1, by] = pxy(0.27, 0.57);
    const [bx2] = pxy(0.46, 0.57);
    ctx.beginPath();
    ctx.moveTo(bx1, by);
    ctx.lineTo(bx2, by);
    ctx.moveTo(bx1 + 4, by);
    ctx.lineTo(bx1 + 4, groundY);
    ctx.moveTo(bx2 - 4, by);
    ctx.lineTo(bx2 - 4, groundY);
    ctx.stroke();
  } else if (exercise.id === "step-up") {
    // The step block under the leading foot.
    const [bx1, by] = pxy(0.47, 0.845);
    const [bx2] = pxy(0.64, 0.845);
    ctx.fillStyle = "#22221f";
    ctx.strokeStyle = BASE;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(bx1, by, bx2 - bx1, groundY - by);
    ctx.fill();
    ctx.stroke();
  } else if (exercise.id === "lunge") {
    // Back leg: knee bends and sinks toward the floor as the lunge deepens,
    // back foot fixed on its toes with the heel raised.
    const depth = Math.max(0, Math.min(1, (172 - kneeAngle) / 80));
    const bfx = px({ x: 0.24 });
    const bfy = groundY - 3;
    const hipX = px(hip);
    const hipY = py(hip);
    // Nearly straight leg when standing: knee sits on the hip->foot line.
    const sx = hipX + (bfx - hipX) * 0.5;
    const sy = hipY + (bfy - hipY) * 0.5 + scale * 0.02;
    // At full depth: knee hovers just above the floor, behind the hip.
    const dx = hipX - scale * 0.05;
    const dy = groundY - scale * 0.05;
    const bkx = sx + (dx - sx) * depth;
    const bky = sy + (dy - sy) * depth;
    ctx.strokeStyle = "#2a5da0";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(bkx, bky);
    ctx.lineTo(bfx, bfy);
    // raised heel
    ctx.lineTo(bfx - scale * 0.035, bfy - scale * 0.03);
    ctx.stroke();
  }

  // ---- the figure ----
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(px(sh), py(sh));
  ctx.lineTo(px(hip), py(hip));
  ctx.lineTo(px(knee), py(knee));
  ctx.lineTo(px(ankle), py(ankle));
  ctx.stroke();

  // Foot: on the floor for standing exercises, dangling for seated ones.
  ctx.beginPath();
  if (exercise.id === "knee-extension") {
    const fx = px(ankle) - (px(knee) - px(ankle)) * 0.18;
    const fy = py(ankle) + (py(knee) - py(ankle)) * -0.18;
    ctx.moveTo(px(ankle), py(ankle));
    ctx.lineTo(fx + 10, fy + 8);
  } else {
    ctx.moveTo(px(ankle), py(ankle));
    ctx.lineTo(px(ankle) + scale * 0.075, py(ankle) + 8);
  }
  ctx.stroke();

  // Arm, held out forward for balance.
  const depth01 = Math.max(0, Math.min(1, (176 - kneeAngle) / 108));
  const armLen = scale * 0.16;
  const armAngle = 0.35 + depth01 * 0.25;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(px(sh), py(sh));
  ctx.lineTo(px(sh) + armLen * Math.cos(armAngle), py(sh) + armLen * Math.sin(armAngle) * 0.4);
  ctx.stroke();

  // Head, continuing the trunk line above the shoulder.
  const tx = sh.x - hip.x;
  const ty = sh.y - hip.y;
  const tm = Math.sqrt(tx * tx + ty * ty) || 1;
  const hx = px(sh) + (tx / tm) * scale * 0.075;
  const hy = py(sh) + (ty / tm) * scale * 0.075;
  ctx.beginPath();
  ctx.arc(hx, hy, scale * 0.042, 0, Math.PI * 2);
  ctx.stroke();

  // Joints.
  ctx.fillStyle = "#ffffff";
  for (const l of [sh, hip, knee, ankle]) {
    ctx.beginPath();
    ctx.arc(px(l), py(l), 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Live coaching text using the selected exercise's real thresholds.
  // [phrase at/below inflection, phrase at/above complete]
  const PHRASES = {
    "knee-extension": ["Bent — now straighten slowly", "✓ Fully straight — one rep done"],
    "step-up": ["Knee bent, foot on the step", "✓ Stood up tall — one rep done"],
    "hamstring-curl": ["✓ Heel curled up — lower slowly", "Standing — curl the heel up"],
    "glute-bridge": ["Hips down — squeeze and lift", "✓ Hips in line — one rep done"],
    "leg-raise": ["✓ Leg raised — lower slowly", "Leg down — lift it straight"],
  };
  const pair = PHRASES[exercise.id] || [
    "✓ Deep enough — chest stays up",
    "Standing tall — one rep done",
  ];
  // Hip-scored exercises compare the hip angle, not the knee.
  const hipScored = exercise.id === "glute-bridge" || exercise.id === "leg-raise";
  const scored = hipScored ? jointAngle(sh, hip, knee) : kneeAngle;

  ctx.font = "600 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  const textY = h - 10;
  if (scored <= exercise.inflection) {
    ctx.fillStyle = pair[0].startsWith("✓") ? GOOD : INK2;
    ctx.fillText(pair[0], w / 2, textY);
  } else if (scored >= exercise.complete) {
    ctx.fillStyle = pair[1].startsWith("✓") ? GOOD : INK2;
    ctx.fillText(pair[1], w / 2, textY);
  } else {
    ctx.fillStyle = INK2;
    ctx.fillText(`Joint angle ${Math.round(scored)}°`, w / 2, textY);
  }
}
