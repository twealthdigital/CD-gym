const id = Number(new URLSearchParams(location.search).get("id"));
const workout = WORKOUTS[id] || WORKOUTS[0];
const set = (el, text) => { document.getElementById(el).textContent = text; };

set("pageTitle", `${workout.group === "full" ? "Full" : "Lower"} Body Details`);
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
const topBar = document.querySelector(".top");

function fit() {
  const screen = document.querySelector(".screen").clientHeight;
  const head = topBar.offsetHeight - 10;
  /* the picture always reaches behind the rounded corners of the panel */
  const tuck = 40;
  hero.style.minHeight = `${screen - head - sheet.offsetHeight + tuck}px`;
  heroBox.style.paddingTop = `${head}px`;
  heroBox.style.paddingBottom = `${sheet.offsetHeight - tuck}px`;
}

fit();
hero.addEventListener("load", fit);
window.addEventListener("resize", fit);
