document.querySelector(".see_more").addEventListener("click", () => {
  /* no card picture flies across; the whole plans screen slides in instead */
  document.querySelectorAll(".workout img").forEach((img) => { img.style.viewTransitionName = ""; });
  sessionStorage.setItem("slideIn", "1");
  window.location.href = "workouts.html";
});

const chips = [...document.querySelectorAll(".chip")];

/* thin jagged line that flashes inside the button, top to bottom */
function lightning(chip, color) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const width = chip.offsetWidth;
  const height = chip.offsetHeight;
  const jag = (spread) => (Math.random() - 0.5) * spread;

  const points = [];
  for (let i = 0; i <= 7; i++) {
    points.push([width / 2 + jag(26), (height * i) / 7]);
  }
  const [bx, by] = points[3];
  const side = Math.random() < 0.5 ? -1 : 1;
  const branch = [[bx, by], [bx + 11 * side, by + 4], [bx + 15 * side, by + 11], [bx + 27 * side, by + 15]];
  const line = (list, size) =>
    `<polyline pathLength="1" points="${list.map((p) => p.join(",")).join(" ")}" stroke-width="${size}"/>`;

  chip.querySelector(".bolt")?.remove();
  const bolt = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  bolt.classList.add("bolt");
  bolt.setAttribute("viewBox", `0 0 ${width} ${height}`);
  bolt.setAttribute("aria-hidden", "true");
  bolt.style.stroke = color;
  bolt.innerHTML = line(points, 1) + line(branch, 0.6);

  chip.appendChild(bolt);
  setTimeout(() => bolt.remove(), 360);
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const changed = !chip.classList.contains("active");

    chips.forEach((other) => {
      const on = other === chip;
      other.classList.toggle("active", on);
      other.setAttribute("aria-pressed", on);
    });
    chip.scrollIntoView({ inline: "nearest", block: "nearest" });
    lightning(chip, changed ? "var(--blue)" : "#fff");

    if (changed) filterPlan(chip.dataset.group);
  });
});
