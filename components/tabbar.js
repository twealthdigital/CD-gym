/* outline that curves around the three circles */
const GLASS_PATH = "M42 0A42 42 0 0 1 71.7 12.3C76.2 16.8 79.8 16.8 84.3 12.3A42 42 0 0 1 143.7 12.3C148.2 16.8 151.8 16.8 156.3 12.3A42 42 0 1 1 186 84A42 42 0 0 1 156.3 71.7C151.8 67.2 148.2 67.2 143.7 71.7A42 42 0 0 1 84.3 71.7C79.8 67.2 76.2 67.2 71.7 71.7A42 42 0 0 1 42 84A42 42 0 0 1 42 0Z";

const TABS = [
  { name: "Home", icon: '<path d="M12 3l9 8h-2.5v9h-4.5v-6h-4v6H5.500v-9H3z"/>' },
  { name: "Plan", icon: '<path d="M7 2h2v3h6V2h2v3h2a2 2 0 012 2v13a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2zM5 10v10h14V10zm2 2h3v3H7zm4 0h3v3h-3zm4 0h2v3h-2zm-8 4h3v2H7zm4 0h3v2h-3z"/>' },
  { name: "Train", icon: '<g transform="rotate(-45 12 12)"><rect x="1" y="9" width="2.500" height="6" rx="1"/><rect x="4.500" y="6" width="3.500" height="12" rx="1.500"/><rect x="7.500" y="10.700" width="9" height="2.600"/><rect x="16" y="6" width="3.500" height="12" rx="1.500"/><rect x="20.500" y="9" width="2.500" height="6" rx="1"/></g>' }
];

const tabbar = document.querySelector("[data-tabbar]");

tabbar.innerHTML = `
<svg class="glass_shadow" viewBox="0 0 228 84" aria-hidden="true"><path d="${GLASS_PATH}"/></svg>
<div class="glass" style="clip-path: path('${GLASS_PATH}')"></div>
<svg class="glass_rim" viewBox="0 0 228 84" aria-hidden="true">
  <defs>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="0.2"/>
      <stop offset="1" stop-color="#fff"/>
    </linearGradient>
  </defs>
  <path d="${GLASS_PATH}"/>
</svg>
<svg width="0" height="0" aria-hidden="true">
  <filter id="liquid">
    <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="4" result="noise"/>
    <feDisplacementMap in="SourceGraphic" in2="noise" scale="28" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
</svg>
${TABS.map((tab, i) => `
<button class="tab${i === 0 ? " active" : ""}" type="button" aria-label="${tab.name}">
  <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">${tab.icon}</svg>
</button>`).join("")}`;

/* only Chromium can bend the background through the glass */
if (window.chrome) tabbar.classList.add("refract");

tabbar.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    tabbar.querySelector(".tab.active").classList.remove("active");
    tab.classList.add("active");
  });
});
