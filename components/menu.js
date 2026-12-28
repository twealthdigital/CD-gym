/* liquid glass panel behind the four dots */
(() => {
  const LEVELS = {
    easy: { rounds: -1, rest: 30, effort: 0.75 },
    hard: { rounds: 0, rest: 0, effort: 1 },
    extreme: { rounds: 2, rest: -15, effort: 1.35 }
  };

  const menu = document.getElementById("menu");
  const shade = document.getElementById("menuShade");
  const button = document.getElementById("menuBtn");
  const levelButtons = [...menu.querySelectorAll("[data-level]")];
  const switches = [...menu.querySelectorAll("[data-setting]")];

  /* storage can be blocked, so the menu still works without it */
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("gymSettings")) || {}; } catch {}
  const settings = { level: "hard", voice: true, music: false, vibrate: true, ...saved };
  /* favourites belong to one workout each */
  const key = (name) => (name === "saved" ? `saved_${WORKOUTS.indexOf(workout)}` : name);
  const store = () => {
    try { localStorage.setItem("gymSettings", JSON.stringify(settings)); } catch {}
  };

  function applyLevel() {
    const level = LEVELS[settings.level] || LEVELS.hard;
    const at = levelButtons.findIndex((b) => b.dataset.level === settings.level);

    levelButtons.forEach((b, i) => b.setAttribute("aria-pressed", i === at));
    menu.querySelector(".level_drop").style.transform = `translateX(${at * 100}%)`;

    set("kcal", Math.round(workout.kcal * level.effort));
    set("duration", `${Math.round((parseInt(workout.time, 10) * level.effort) / 5) * 5} Min`);
    renderRoadmap(document.getElementById("roadmap"), WORKOUTS.indexOf(workout), level.rounds, level.rest);
  }

  function showSwitches() {
    switches.forEach((s) => s.setAttribute("aria-checked", !!settings[key(s.dataset.setting)]));
  }

  function toggleMenu(open) {
    if (open) {
      /* sits above the button; on short screens both move down so it all fits */
      const screen = document.querySelector(".screen").clientHeight;
      const rest = document.querySelector(".sheet").offsetHeight + 12;
      const fits = rest + 62 + menu.offsetHeight + 12 <= screen;
      menu.style.bottom = `${fits ? rest + 62 : 78}px`;
      button.style.translate = `0 ${fits ? 0 : rest - 16}px`;
    } else {
      button.style.translate = "";
    }
    menu.classList.toggle("open", open);
    shade.classList.toggle("open", open);
    menu.inert = !open;
    button.setAttribute("aria-expanded", open);
    button.setAttribute("aria-label", open ? "Close options" : "More options");
  }

  button.addEventListener("click", () => toggleMenu(!menu.classList.contains("open")));
  shade.addEventListener("click", () => toggleMenu(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape") toggleMenu(false); });

  levelButtons.forEach((b) => b.addEventListener("click", () => {
    settings.level = b.dataset.level;
    store();
    applyLevel();
  }));

  switches.forEach((s) => s.addEventListener("click", () => {
    const name = key(s.dataset.setting);
    settings[name] = !settings[name];
    store();
    showSwitches();
  }));

  /* only Chromium can bend the picture, others keep the clear blur */
  function makeGlass() {
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const radius = 32;
    const band = 26; /* width of the curved edge */
    const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
    const ctx = canvas.getContext("2d");
    const map = ctx.createImageData(w, h);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        /* distance to the rounded edge and the direction it faces */
        const dx = Math.max(radius - x, x - (w - radius), 0) * (x < w / 2 ? -1 : 1);
        const dy = Math.max(radius - y, y - (h - radius), 0) * (y < h / 2 ? -1 : 1);
        let nx = 0, ny = 0, depth;
        if (dx && dy) {
          const length = Math.hypot(dx, dy);
          nx = dx / length;
          ny = dy / length;
          depth = radius - length;
        } else {
          const sideX = Math.min(x, w - x);
          const sideY = Math.min(y, h - y);
          if (sideX < sideY) { nx = x < w / 2 ? -1 : 1; depth = sideX; }
          else { ny = y < h / 2 ? -1 : 1; depth = sideY; }
        }
        const bend = Math.pow(Math.max(0, 1 - Math.max(depth, 0) / band), 2);
        const at = (y * w + x) * 4;
        map.data[at] = 128 + nx * bend * 127;
        map.data[at + 1] = 128 + ny * bend * 127;
        map.data[at + 2] = 128;
        map.data[at + 3] = 255;
      }
    }
    ctx.putImageData(map, 0, 0);

    document.body.insertAdjacentHTML("beforeend", `
      <svg width="0" height="0" style="position: absolute" aria-hidden="true">
        <filter id="menuGlass" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
          <feImage x="0" y="0" width="${w}" height="${h}" href="${canvas.toDataURL()}" result="map"/>
          <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="soft"/>
          <feDisplacementMap in="soft" in2="map" scale="-70" xChannelSelector="R" yChannelSelector="G"/>
          <feColorMatrix type="saturate" values="1.9"/>
        </filter>
      </svg>`);
    menu.classList.add("refract");
  }

  showSwitches();
  applyLevel();
  if (window.chrome) makeGlass();
})();
