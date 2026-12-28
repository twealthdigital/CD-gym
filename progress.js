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
const bars = document.querySelector(".bars");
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

function show() {
  const r = READINGS[selected];
  const litres = r.water + added();
  document.getElementById("bpm").textContent = r.bpm;
  document.getElementById("pressure").textContent = r.pressure;
  document.getElementById("litres").textContent = litres.toFixed(2);
  document.querySelector(".glass_fill span").style.height = `${Math.min(litres / GOAL, 1) * 100}%`;
  [...bars.children].forEach((bar, i) => {
    bar.style.height = `${READINGS[(selected + i + 1) % 7].pressure * 2 - 180}%`;
  });
  [...days.children].forEach((b, i) => b.setAttribute("aria-pressed", i === selected));
}

bars.innerHTML = "<span></span>".repeat(7);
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
