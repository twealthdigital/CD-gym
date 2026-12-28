const rows = document.getElementById("rows");
const segments = [...document.querySelectorAll(".segments button")];
let selected = 0;

function showRows(group, direction, wait = 0) {
  const list = WORKOUTS.filter((w) => group === "all" || w.group === group);
  document.getElementById("count").textContent = `${list.length} plans ready for you`;

  rows.innerHTML = list.map((w) => `
    <tr data-id="${WORKOUTS.indexOf(w)}" tabindex="0">
      <td>
        <div class="plan_cell">
          <img src="${w.hero}" alt="">
          <div>
            <strong>${w.title}</strong>
            <span>${w.tag}</span>
          </div>
        </div>
      </td>
      <td>${parseInt(w.time, 10)} Min</td>
      <td>${w.kcal}</td>
    </tr>`).join("");

  if (!direction || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  /* rows follow one another in from the side of the tab that was picked */
  [...rows.children].forEach((row, i) => {
    row.animate(
      [{ transform: `translateX(${110 * direction}%)`, opacity: 0 }, { transform: "none", opacity: 1 }],
      { duration: 460, delay: wait + i * 75, easing: "cubic-bezier(0.3, 1.1, 0.4, 1)", fill: "backwards" }
    );
  });
}

segments.forEach((button, i) => {
  button.addEventListener("click", () => {
    if (i === selected) return;
    const direction = i > selected ? 1 : -1;
    pickTab(i);
    showRows(button.dataset.group, direction);
  });
});

const scroller = document.querySelector("[data-scroller]");

/* only one picture on the screen may carry the shared name */
function nameRow(row) {
  rows.querySelectorAll("img").forEach((img) => { img.style.viewTransitionName = ""; });
  if (row) row.querySelector("img").style.viewTransitionName = "hero";
}

function pickTab(i) {
  selected = i;
  segments.forEach((b, n) => b.setAttribute("aria-pressed", n === i));
  document.querySelector(".segment_drop").style.transform = `translateX(${i * 100}%)`;
}

/* coming back from details: same tab, same scroll, rows stay put so the picture can land */
function comeBack() {
  const saved = JSON.parse(sessionStorage.getItem("openedPlan") || "null");
  sessionStorage.removeItem("openedPlan");
  if (!saved) return false;
  document.documentElement.dataset.returned = "1";
  document.documentElement.classList.remove("entering");
  pickTab(saved.tab);
  showRows(segments[saved.tab].dataset.group, 0);
  scroller.scrollTop = saved.top;
  nameRow(rows.querySelector(`tr[data-id="${saved.id}"]`));
  return true;
}

/* a row opens the same details screen as the home cards */
function openRow(row) {
  if (!row) return;
  nameRow(row);
  delete document.documentElement.dataset.returned;
  sessionStorage.setItem("openedPlan", JSON.stringify({ id: row.dataset.id, tab: selected, top: scroller.scrollTop }));
  window.location.href = `detail.html?id=${row.dataset.id}`;
}
rows.addEventListener("click", (e) => openRow(e.target.closest("tr")));
rows.addEventListener("keydown", (e) => { if (e.key === "Enter") openRow(e.target.closest("tr")); });

/* on arrival the rows slide in one after another, like the home plan cards */
const viaHistory = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
if (!viaHistory) sessionStorage.removeItem("openedPlan");
if (!comeBack()) showRows("all", 1, 250);
addEventListener("pageshow", (e) => {
  if (e.persisted && !comeBack()) showRows(segments[selected].dataset.group, 1, 250);
});
