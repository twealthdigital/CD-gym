/* sample readings for the last seven days, oldest first; nothing is measured yet */
const READINGS = [
  { bpm: 142, pressure: 118, water: 1.5 },
  { bpm: 156, pressure: 124, water: 2 },
  { bpm: 138, pressure: 116, water: 1.25 },
  { bpm: 161, pressure: 126, water: 2.25 },
  { bpm: 147, pressure: 120, water: 1.75 },
  { bpm: 133, pressure: 114, water: 1 },
  { bpm: 150, pressure: 121, water: 1.25 }
];
const GOAL = 3; /* litres */
const days = document.querySelector(".days");
const missions = [...document.querySelectorAll("[data-mission]")];
const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* wavy liquid: two waves at different speeds, the level eases and sloshes when it changes */
function liquid(id, back, front, cell, speed) {
  const canvas = document.getElementById(id);
  const ctx = canvas.getContext("2d");
  let level = 0;
  let goal = 0;
  let slosh = 0;

  function draw(time) {
    const ratio = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);

    level = still ? goal : level + (goal - level) * 0.05;
    slosh = still ? 0 : slosh * 0.97;
    const t = still ? 0 : (time / 1000) * speed;
    const surface = h * (1 - level);

    [[back, -t * 0.8, 1.6], [front, t, 0]].forEach(([colors, move, shift]) => {
      const fill = ctx.createLinearGradient(0, surface, 0, h);
      fill.addColorStop(0, colors[0]);
      fill.addColorStop(1, colors[1]);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 2; x += 2) {
        const wave = Math.sin(x / 22 + move * 2.2 + shift) + 0.5 * Math.sin(x / 11 - move * 3 + shift);
        ctx.lineTo(x, surface + wave * (3.5 + slosh));
      }
      ctx.lineTo(w, h);
      ctx.fill();
    });

    /* blood cells drift with the flow, bubbles rise through water */
    ctx.fillStyle = cell;
    for (let i = 0; i < 7; i++) {
      const x = (((i * 37 + t * 22 * (speed > 1 ? 1 : 0.15)) % (w + 12)) + w + 12) % (w + 12) - 6;
      const depth = h - surface - 14;
      if (depth <= 0) break;
      const rise = speed > 1 ? (i * 13) % depth : depth - ((i * 17 + t * 18) % depth);
      ctx.beginPath();
      ctx.ellipse(x, surface + 10 + rise, speed > 1 ? 4.5 : 2.2, speed > 1 ? 3 : 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!still) requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
  return (value) => {
    slosh = Math.min(Math.abs(value - goal) * 14, 5);
    goal = value;
    if (still) requestAnimationFrame(draw);
  };
}

const blood = liquid("blood", ["#f0606f", "#b3132b"], ["#e02a40", "#7d0618"], "rgba(255, 150, 160, 0.55)", 1.5);
const water = liquid("water", ["#9fdcff", "#3db8ff"], ["#3db8ff", "#1668ff"], "rgba(255, 255, 255, 0.7)", 0.9);
let selected = 6;

const dates = READINGS.map((_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (6 - i));
  return d;
});

/* added water is remembered per date; storage can be blocked */
const key = () => `water:${dates[selected].toDateString()}`;
function added() {
  try { return Number(localStorage.getItem(key())) || 0; } catch { return 0; }
}

/* ticked missions are remembered per date */
const missionKey = () => `missions:${dates[selected].toDateString()}`;
const ticked = {};
function doneToday() {
  const k = missionKey();
  if (!ticked[k]) {
    try { ticked[k] = JSON.parse(localStorage.getItem(k)) || []; } catch { ticked[k] = []; }
  }
  return ticked[k];
}

/* Vegeta changes form as the missions get done */
const FORMS = [
  { from: 0, name: "Warming up", image: "assets/form_pink.webp" },
  { from: 2, name: "Powering up", image: "assets/form_silver.webp" },
  { from: 4, name: "Max power", image: "assets/form_magenta.webp" }
];
FORMS.forEach((f) => { new Image().src = f.image; });

function transform(count) {
  const next = FORMS.filter((f) => count >= f.from).pop();
  const img = document.getElementById("form");
  document.getElementById("formName").textContent = next.name;
  if (img.getAttribute("src") === next.image) return;
  img.src = next.image;
  img.classList.remove("power_up");
  void img.offsetWidth;
  img.classList.add("power_up");
}

function showMissions() {
  const done = doneToday();
  missions.forEach((b) => b.setAttribute("aria-pressed", done.includes(b.dataset.mission)));
  const count = missions.filter((b) => done.includes(b.dataset.mission)).length;
  document.getElementById("done").textContent =
    count === missions.length ? "All done. Proud of you." : `${count} of ${missions.length} complete`;
  transform(count);
  document.querySelector(".track span").style.width = `${(count / missions.length) * 100}%`;
}

missions.forEach((button) => {
  button.addEventListener("click", () => {
    const done = doneToday();
    const at = done.indexOf(button.dataset.mission);
    if (at < 0) done.push(button.dataset.mission);
    else done.splice(at, 1);
    try { localStorage.setItem(missionKey(), JSON.stringify(done)); } catch { /* kept for this visit only */ }
    showMissions();
  });
});

function show() {
  showMissions();
  const r = READINGS[selected];
  const litres = r.water + added();
  document.getElementById("bpm").textContent = r.bpm;
  document.getElementById("pressure").textContent = r.pressure;
  document.getElementById("litres").textContent = litres.toFixed(2);
  water(Math.min(litres / GOAL, 0.92));
  blood(Math.min(Math.max((r.pressure - 90) / 50, 0.25), 0.85));
  [...days.children].forEach((b, i) => b.setAttribute("aria-pressed", i === selected));
}

dates.forEach((d, i) => {
  const button = document.createElement("button");
  button.type = "button";
  button.innerHTML = `${d.toLocaleDateString("en", { weekday: "short" })}<strong>${d.getDate()}</strong>`;
  button.addEventListener("click", () => { selected = i; show(); });
  days.appendChild(button);
});
document.getElementById("drink").addEventListener("click", () => {
  try { localStorage.setItem(key(), added() + 0.25); } catch { return; }
  show();
});
show();

/* the wellness band is painted here: it boils inside and its end froths away into bubbles */
(() => {
  const canvas = document.querySelector(".boil");
  const ctx = canvas.getContext("2d");
  const band = document.querySelector(".wellness .band"); /* hidden, only carries the sweep */
  const R = 72;
  /* slim where it starts, wider as it climbs the curve */
  const width_at = (p) => 3 + 39 * Math.pow(Math.min(Math.max(p, 0), 1), 0.9);
  const STOPS = [[191, 232, 255], [61, 184, 255], [22, 104, 255]];
  const seed = (i, k) => (Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1;
  const rand = (i, k) => Math.abs(seed(i, k));
  const color = (p, alpha) => { /* p runs 0 to 1 along the arc */
    const [from, to, t] = p < 0.45 ? [STOPS[0], STOPS[1], p / 0.45] : [STOPS[1], STOPS[2], Math.min((p - 0.45) / 0.4, 1)];
    return `rgba(${from.map((c, i) => Math.round(c + (to[i] - c) * t)).join(",")},${alpha})`;
  };
  const angle = (p) => Math.PI * (1 + p);
  const point = (p, r) => [120 + r * Math.cos(angle(p)), 120 + r * Math.sin(angle(p))];
  const dot = (p, r, size, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(...point(p, r), Math.max(size, 0), 0, Math.PI * 2);
    ctx.fill();
  };
  const taper = (to, style) => {
    ctx.fillStyle = style;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) { const p = to * i / 60; ctx.lineTo(...point(p, R + width_at(p) / 2)); }
    for (let i = 60; i >= 0; i--) { const p = to * i / 60; ctx.lineTo(...point(p, R - width_at(p) / 2)); }
    ctx.fill();
  };

  function paint(now) {
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const scale = width / 240;
    if (canvas.width !== Math.round(width * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(width * ratio * 134 / 240);
    }
    ctx.setTransform(ratio * scale, 0, 0, ratio * scale, 0, 0);
    ctx.clearRect(0, 0, 240, 134);

    const t = still ? 0 : now / 1000;
    const end = 1 - (parseFloat(band.style.strokeDashoffset || 100) / 100);
    const fade = Math.min(0.16, end);
    /* one smooth sweep that melts to nothing, so there is no flat cut */
    if (end > 0.02) {
      const sweep = ctx.createConicGradient(Math.PI, 120, 120); /* half a turn is the whole arc */
      const solid = end - fade;
      /* fully clear at the start, so it grows out of the background */
      const stops = [[0, 0], [0.12, 0.12], [0.26, 0.55], [0.45, 1], [0.85, 1]];
      stops.filter(([p]) => p < solid).forEach(([p, alpha]) => sweep.addColorStop(p / 2, color(p, alpha)));
      sweep.addColorStop(solid / 2, color(solid, 1));
      sweep.addColorStop(end / 2, color(end, 0));
      taper(end, sweep);
    }

    if (end > 0.02) {
      /* froth breaking off the leading edge */
      for (let i = 0; i < 46; i++) {
        const life = (t * (0.35 + rand(i, 1) * 0.5) + rand(i, 2)) % 1;
        const p = end - fade * 0.8 + life * fade * 1.5;
        const r = R + (rand(i, 3) - 0.5) * (width_at(p) - 6) + Math.sin(t * 4 + i) * 2;
        dot(p, r, (1.5 + rand(i, 4) * 4.5) * (1 - life * 0.6), color(Math.min(p, 1), (1 - life) * 0.9));
      }
      /* bubbles boiling inside the band: swell, rise outwards, pop */
      for (let i = 0; i < 34; i++) {
        const life = (t * (0.3 + rand(i, 5) * 0.6) + rand(i, 6)) % 1;
        const p = rand(i, 7) * (end - fade) + 0.02;
        const r = R + (life - 0.5) * width_at(p) * 0.75;
        const size = (1 + rand(i, 8) * 2.6) * Math.sin(life * Math.PI) * (width_at(p) / 40);
        dot(p, r + Math.sin(t * 5 + i) * 0.8, size, `rgba(255,255,255,${0.75 * (1 - life * 0.5) * Math.min(p / 0.4, 1)})`);
      }
    }
    requestAnimationFrame(paint);
  }
  requestAnimationFrame(paint);
})();
