const PALETTE = [
  { name: "Red", hex: 0xff6b6b, css: "#ff6b6b" },
  { name: "Blue", hex: 0x4ec9ff, css: "#4ec9ff" },
  { name: "Green", hex: 0x6bff8e, css: "#6bff8e" },
  { name: "Yellow", hex: 0xffe94e, css: "#ffe94e" },
  { name: "Purple", hex: 0xd98aff, css: "#d98aff" },
  { name: "Orange", hex: 0xff9f43, css: "#ff9f43" },
];

const MODES = [
  {
    id: "classic",
    label: "Classic",
    icon: "🫧",
    desc: "Pop the right color!",
    dur: 45,
    colors: 4,
  },
  {
    id: "speed",
    label: "Speed Burst",
    icon: "⚡",
    desc: "10-second lightning rounds!",
    dur: 10,
    colors: 5,
  },
  {
    id: "streak",
    label: "Streak Master",
    icon: "🔥",
    desc: "Build your focus chain!",
    dur: 40,
    colors: 6,
  },
];

const PRAISE = [
  "Amazing focus!",
  "You're on fire!",
  "Super sharp eyes!",
  "Keep it up, champ!",
  "Brilliant reflexes!",
  "Focus champion!",
];

const STORAGE_KEY = "bubblePopStats_v2";
const loadStats = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
};
const saveStats = (s) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {}
};
function drawBubble(canvas, col) {
  const size = 128;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  const r = (col.hex >> 16) & 0xff;
  const gv = (col.hex >> 8) & 0xff;
  const b = col.hex & 0xff;

  const glow = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.3,
    size / 2,
    size / 2,
    size / 2,
  );
  glow.addColorStop(0, `rgba(${r},${gv},${b},0)`);
  glow.addColorStop(1, `rgba(${r},${gv},${b},0.18)`);
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();

  const body = ctx.createRadialGradient(
    size * 0.38,
    size * 0.3,
    size * 0.04,
    size / 2,
    size / 2,
    size / 2 - 3,
  );
  body.addColorStop(0, `rgba(255,255,255,0.9)`);
  body.addColorStop(0.22, `rgba(${r},${gv},${b},0.82)`);
  body.addColorStop(0.75, `rgba(${r},${gv},${b},0.95)`);
  body.addColorStop(
    1,
    `rgba(${Math.round(r * 0.45)},${Math.round(gv * 0.45)},${Math.round(b * 0.45)},0.75)`,
  );
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 3, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();

  const shine = ctx.createRadialGradient(
    size * 0.35,
    size * 0.27,
    1,
    size * 0.38,
    size * 0.3,
    size * 0.22,
  );
  shine.addColorStop(0, "rgba(255,255,255,0.88)");
  shine.addColorStop(1, "rgba(255,255,255,0)");
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 3, 0, Math.PI * 2);
  ctx.fillStyle = shine;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 3, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.38)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
}
