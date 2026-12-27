const id = Number(new URLSearchParams(location.search).get("id"));
const workout = WORKOUTS[id] || WORKOUTS[0];
const set = (el, text) => { document.getElementById(el).textContent = text; };

set("pageTitle", `${workout.group === "full" ? "Full" : "Lower"} Body Details`);
set("title", workout.title);
set("duration", workout.time.replace("Minutes", "Min"));
set("about", `Designed For All Fitness Levels. ${workout.text}`);
set("kcal", workout.kcal);

const hero = document.getElementById("heroImg");
hero.src = workout.hero;
document.querySelector(".hero_box").style.setProperty("--art", `url("${workout.hero}")`);
hero.alt = `Vegeta, ${workout.title}`;

document.getElementById("backBtn").addEventListener("click", () => {
  if (history.length > 1) history.back();
  else App.go("home.html#back");
});

const sheet = document.querySelector(".sheet");
const heroBox = document.querySelector(".hero_box");
/* 30px tucks under the rounded corners of the panel */
const fit = () => { heroBox.style.bottom = `${sheet.offsetHeight - 30}px`; };
fit();
window.addEventListener("resize", fit);
