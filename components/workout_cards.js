const PER_PAGE = 2;
const viewport = document.querySelector("[data-workouts]");
const dots = document.querySelector("[data-dots]");
let pages = [];
let current = 0;

function cardHTML(w) {
  return `
<article class="workout" data-id="${WORKOUTS.indexOf(w)}" role="link" tabindex="0">
  <img src="${w.image}" alt="Vegeta, ${w.title}" draggable="false">
  <div class="workout_info">
    <span class="tag">${w.tag}</span>
    <h3>${w.title}</h3>
    <p>${w.text}</p>
    <span class="time">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
      ${w.time}
    </span>
  </div>
</article>`;
}

/* direction 1 slides in from the right, -1 from the left, 0 no movement */
function showPage(index, direction) {
  current = index;
  viewport.querySelectorAll(".page.leaving").forEach((el) => el.remove());

  const old = viewport.querySelector(".page");
  const page = document.createElement("div");
  page.className = "page";
  page.innerHTML = pages[index].map(cardHTML).join('<span class="divider" aria-hidden="true"></span>');
  viewport.appendChild(page);

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (old && direction && !calm) {
    const away = viewport.offsetWidth;
    /* top card leads, the divider and second card trail behind it */
    const slide = (el, from, to) => [...el.children].map((child, i) =>
      child.animate(
        [{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
        { duration: 480, delay: i * 75, easing: "cubic-bezier(0.65, 0, 0.25, 1)", fill: "both" }
      ));

    old.classList.add("leaving");
    const leaving = slide(old, 0, -away * direction);
    leaving[leaving.length - 1].onfinish = () => old.remove();
    slide(page, away * direction, 0);
  } else if (old) {
    old.remove();
  }

  dots.querySelectorAll(".dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
    dot.setAttribute("aria-current", i === index);
  });
}

function filterPlan(group, direction = 1) {
  const list = WORKOUTS.filter((w) => group === "all" || w.group === group);
  pages = [];
  for (let i = 0; i < list.length; i += PER_PAGE) pages.push(list.slice(i, i + PER_PAGE));

  dots.innerHTML = pages
    .map((_, i) => `<button class="dot" type="button" aria-label="Page ${i + 1}"></button>`)
    .join("");
  dots.querySelectorAll(".dot").forEach((dot, i) => {
    dot.addEventListener("click", () => {
      if (i !== current) showPage(i, i > current ? 1 : -1);
    });
  });

  showPage(0, direction);
}

/* swipe between pages */
let startX = null;
viewport.addEventListener("pointerdown", (e) => { startX = e.clientX; });
viewport.addEventListener("pointercancel", () => { startX = null; });
window.addEventListener("pointerup", (e) => {
  if (startX === null) return;
  const moved = e.clientX - startX;
  startX = null;
  if (Math.abs(moved) < 45) return;
  const next = current + (moved < 0 ? 1 : -1);
  if (next >= 0 && next < pages.length) showPage(next, moved < 0 ? 1 : -1);
});

/* tapping a card opens its details; a swipe does not */
let pressX = 0;
function openWorkout(card) {
  if (!card) return;
  nameHero(card);
  sessionStorage.setItem("lastWorkout", card.dataset.id);
  window.location.href = `detail.html?id=${card.dataset.id}`;
}

/* only one picture on the screen may carry the shared name */
function nameHero(card) {
  viewport.querySelectorAll(".workout img").forEach((img) => { img.style.viewTransitionName = ""; });
  if (card) card.querySelector("img").style.viewTransitionName = "hero";
}
viewport.addEventListener("pointerdown", (e) => { pressX = e.clientX; });
viewport.addEventListener("click", (e) => {
  if (Math.abs(e.clientX - pressX) < 10) openWorkout(e.target.closest(".workout"));
});
viewport.addEventListener("keydown", (e) => {
  if (e.key === "Enter") openWorkout(e.target.closest(".workout"));
});

filterPlan("all", 0);

/* coming back, the picture lands on the card it came from */
nameHero(viewport.querySelector(`.workout[data-id="${sessionStorage.getItem("lastWorkout")}"]`));
