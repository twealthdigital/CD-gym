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
