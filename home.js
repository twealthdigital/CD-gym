const chips = [...document.querySelectorAll(".chip")];

/* jagged line from above the button down into it */
function lightning(chip) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const box = chip.getBoundingClientRect();
  const width = 60;
  const height = 100 + box.height * 0.7;
  const jag = (spread) => (Math.random() - 0.5) * spread;

  const points = [];
  for (let i = 0; i <= 7; i++) {
    const x = i === 7 ? width / 2 : width / 2 + jag(34);
    points.push([x, (height * i) / 7]);
  }
  const [bx, by] = points[3];
  const branch = [[bx, by], [bx + 14, by + 12], [bx + 9, by + 22], [bx + 24, by + 38]];
  const line = (list, size, color) =>
    `<polyline pathLength="1" points="${list.map((p) => p.join(",")).join(" ")}" stroke="${color}" stroke-width="${size}"/>`;

  const bolt = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  bolt.classList.add("bolt");
  bolt.setAttribute("width", width);
  bolt.setAttribute("height", height);
  bolt.style.left = `${box.left + box.width / 2 - width / 2}px`;
  bolt.style.top = `${box.bottom - box.height * 0.3 - height}px`;
  bolt.innerHTML = line(points, 6, "#1668ff") + line(points, 2, "#fff") + line(branch, 2.5, "#1668ff");

  document.body.appendChild(bolt);
  setTimeout(() => bolt.remove(), 500);

  chip.classList.remove("struck");
  void chip.offsetWidth; /* restarts the flash */
  chip.classList.add("struck");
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
    lightning(chip);

    if (changed) filterPlan(chip.dataset.group);
  });
});
