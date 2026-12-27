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
hero.alt = `Vegeta, ${workout.title}`;

document.getElementById("backBtn").addEventListener("click", () => {
  if (history.length > 1) history.back();
  else App.go("home.html#back");
});

const sheet = document.querySelector(".sheet");
const heroBox = document.querySelector(".hero_box");

/* panel starts where the picture ends, so nothing covers it */
function fit() {
  sheet.style.minHeight = "";
  hero.style.maxHeight = "";
  const screen = document.querySelector(".screen").clientHeight;
  const room = screen - heroBox.offsetTop - sheet.offsetHeight;
  /* short phones shrink the picture instead of cutting it */
  hero.style.maxHeight = `${room}px`;
  hero.style.width = "auto";
  hero.style.maxWidth = "100%";
  sheet.style.minHeight = `${screen - heroBox.offsetTop - hero.offsetHeight}px`;
}

hero.decode().then(fit, fit);
hero.addEventListener("load", fit);
window.addEventListener("resize", fit);
