const DUMBBELL_ICON = `
<svg viewBox="0 0 48 48" width="40" height="40" fill="currentColor" aria-hidden="true">
  <rect x="3" y="18" width="5" height="12" rx="2.5"/>
  <rect x="10" y="11" width="7" height="26" rx="3.5"/>
  <rect x="16" y="21.5" width="16" height="5"/>
  <rect x="31" y="11" width="7" height="26" rx="3.5"/>
  <rect x="40" y="18" width="5" height="12" rx="2.5"/>
</svg>`;

document.querySelectorAll("[data-dumbbell]").forEach((el) => {
  el.innerHTML = DUMBBELL_ICON;
});
