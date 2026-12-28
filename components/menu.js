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
      /* sits above the button, and moves lower on short screens so it all fits */
      const screen = document.querySelector(".screen").clientHeight;
      const above = document.querySelector(".sheet").offsetHeight + 74;
      menu.style.bottom = `${Math.max(12, Math.min(above, screen - menu.offsetHeight - 60))}px`;
    }
    menu.classList.toggle("open", open);
    shade.classList.toggle("open", open);
    menu.inert = !open;
    button.setAttribute("aria-expanded", open);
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

  showSwitches();
  applyLevel();
})();
