const id = Number(new URLSearchParams(location.search).get("id"));
const workout = WORKOUTS[id] || WORKOUTS[0];
const set = (el, text) => { document.getElementById(el).textContent = text; };

set("category", `${workout.group === "full" ? "Full" : "Lower"} Body • ${workout.tag}`);
set("title", workout.title);
set("duration", workout.time.replace("Minutes", "Min"));
set("about", `Designed For All Fitness Levels. ${workout.text}`);
set("kcal", workout.kcal);
renderRoadmap(document.getElementById("roadmap"), WORKOUTS.indexOf(workout));

const hero = document.getElementById("heroImg");
hero.src = workout.hero;
hero.alt = `Vegeta, ${workout.title}`;

document.getElementById("backBtn").addEventListener("click", () => {
  if (history.length > 1) history.back();
  else App.go("home.html#back");
});

const sheet = document.querySelector(".sheet");
const heroBox = document.querySelector(".hero_box");

const floatNav = document.querySelector(".float_nav");
/* only Chromium can bend the picture through the glass */
if (window.chrome) floatNav.classList.add("refract");

function fit() {
  const screen = document.querySelector(".screen").clientHeight;
  /* the picture starts at the very top, behind the header, and always reaches behind the panel corners */
  const tuck = 40;
  hero.style.minHeight = `${screen - sheet.offsetHeight + tuck}px`;
  heroBox.style.paddingBottom = `${sheet.offsetHeight - tuck}px`;
  floatNav.style.bottom = `${sheet.offsetHeight + 12}px`;
  document.documentElement.style.setProperty("--rise", `${sheet.offsetHeight}px`);
}

fit();
hero.addEventListener("load", fit);
window.addEventListener("resize", fit);
