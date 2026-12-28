const TABS = [
  { name: "Home", page: "home.html#back", icon: '<path d="M12 3l9 8h-2.5v9h-4.5v-6h-4v6H5.500v-9H3z"/>' },
  { name: "Progress", page: "progress.html", icon: '<path d="M7 2h2v3h6V2h2v3h2a2 2 0 012 2v13a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2zM5 10v10h14V10zm2 2h3v3H7zm4 0h3v3h-3zm4 0h2v3h-2zm-8 4h3v2H7zm4 0h3v2h-3z"/>' },
  { name: "Train", page: "workouts.html", icon: '<g transform="rotate(-45 12 12)"><rect x="1" y="9" width="2.500" height="6" rx="1"/><rect x="4.500" y="6" width="3.500" height="12" rx="1.500"/><rect x="7.500" y="10.700" width="9" height="2.600"/><rect x="16" y="6" width="3.500" height="12" rx="1.500"/><rect x="20.500" y="9" width="2.500" height="6" rx="1"/></g>' }
];

const tabbar = document.querySelector("[data-tabbar]");
const HERE = Number(tabbar.dataset.active || 0); /* the tab of this screen */

tabbar.innerHTML = `
<svg class="glass_shadow" viewBox="0 0 252 108" aria-hidden="true"><path/></svg>
<div class="glass"></div>
<svg class="glass_rim" viewBox="0 0 252 108" aria-hidden="true">
  <defs>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="0.2"/>
      <stop offset="1" stop-color="#fff"/>
    </linearGradient>
  </defs>
  <path/>
</svg>
<span class="drop" aria-hidden="true"></span>
<svg width="0" height="0" style="position: absolute" aria-hidden="true">
  <filter id="liquid">
    <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="4" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="28" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
</svg>
${TABS.map((tab, i) => `
<button class="tab${i === HERE ? " active" : ""}" type="button" aria-label="${tab.name}">
  <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">${tab.icon}</svg>
</button>`).join("")}`;

/* only Chromium can bend the background through the glass */
if (window.chrome) tabbar.classList.add("refract");

/* liquid movement: two edges on springs, the front one is faster than the back one */
const CENTERS = [42, 114, 186]; /* x of each circle */
const PAD = 12;                 /* spare room around the glass for the wobble */

const tabs = [...tabbar.querySelectorAll(".tab")];
const drop = tabbar.querySelector(".drop");
const glass = tabbar.querySelector(".glass");
const outlines = tabbar.querySelectorAll(".glass_shadow path, .glass_rim path");
const bend = tabbar.querySelector("feDisplacementMap");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const front = { x: CENTERS[HERE], v: 0, k: 260, d: 22 };
const back = { x: CENTERS[HERE], v: 0, k: 130, d: 17 };
const ripple = CENTERS.map(() => ({ x: 0, v: 0, k: 320, d: 12 }));
let target = CENTERS[HERE];
let frame = null;
let last = 0;

function spring(s, goal, dt) {
  s.v += (s.k * (goal - s.x) - s.d * s.v) * dt;
  s.x += s.v * dt;
}

/* half height of the glass at point x */
function halfHeight(x, lo, hi, dropRadius) {
  const arc = (dist, r) => (Math.abs(dist) < r ? Math.sqrt(r * r - dist * dist) : 0);
  const shapes = CENTERS.map((c, i) => arc(x - c, 42 + ripple[i].x));
  shapes.push(arc(x - Math.min(Math.max(x, lo), hi), dropRadius));

  return shapes.reduce((a, b) => {
    if (!a || !b) return Math.max(a, b);
    const melt = Math.max(8 - Math.abs(a - b), 0);
    return Math.max(a, b) + (melt * melt) / 32; /* soft join like liquid */
  }, 0);
}

function draw() {
  const lo = Math.min(front.x, back.x);
  const hi = Math.max(front.x, back.x);
  const stretch = hi - lo;
  const height = 66 - Math.min(stretch * 0.24, 20);

  drop.style.transform = `translateX(${lo - 33}px)`;
  drop.style.width = `${stretch + 66}px`;
  drop.style.height = `${height}px`;
  drop.style.top = `${42 - height / 2}px`;

  const radius = height / 2 + 9;
  const left = Math.min(CENTERS[0] - 42 - ripple[0].x, lo - radius);
  const right = Math.max(CENTERS[2] + 42 + ripple[2].x, hi + radius);
  const top = [];
  const bottom = [];

  for (let i = 0; i <= 120; i++) {
    const x = left + ((right - left) * (1 - Math.cos((Math.PI * i) / 120))) / 2;
    const h = halfHeight(x, lo, hi, radius);
    top.push(`${(x + PAD).toFixed(1)} ${(42 - h + PAD).toFixed(1)}`);
    bottom.unshift(`${(x + PAD).toFixed(1)} ${(42 + h + PAD).toFixed(1)}`);
  }

  const path = `M${top.concat(bottom).join("L")}Z`;
  glass.style.clipPath = `path("${path}")`;
  outlines.forEach((line) => line.setAttribute("d", path));

  /* bends the background harder while the liquid is moving */
  bend.setAttribute("scale", 28 + Math.min(stretch * 0.6, 40));

  tabs.forEach((tab, i) => {
    tab.classList.toggle("wet", CENTERS[i] > lo - 24 && CENTERS[i] < hi + 24);
  });
}

function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.032);
  last = now;

  for (let i = 0; i < 4; i++) {
    spring(front, target, dt / 4);
    spring(back, target, dt / 4);
    ripple.forEach((r) => spring(r, 0, dt / 4));
  }
  draw();

  const moving = [front, back].some((s) => Math.abs(s.x - target) > 0.1 || Math.abs(s.v) > 1)
    || ripple.some((r) => Math.abs(r.x) > 0.1 || Math.abs(r.v) > 1);

  frame = moving ? requestAnimationFrame(tick) : null;
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => {
    tabbar.querySelector(".tab.active").classList.remove("active");
    tab.classList.add("active");
    target = CENTERS[i];

    /* let the liquid arrive, then open that screen */
    const { page } = TABS[i];
    if (page && i !== HERE) setTimeout(() => { window.location.href = page; }, calm ? 0 : 380);

    if (calm) {
      front.x = back.x = target;
      draw();
      return;
    }
    ripple[i].v += 90; /* splash on arrival */
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  });
});

draw();

/* a screen restored by the back button shows its own tab again */
addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  tabs.forEach((tab, i) => tab.classList.toggle("active", i === HERE));
  target = front.x = back.x = CENTERS[HERE];
  front.v = back.v = 0;
  draw();
});
