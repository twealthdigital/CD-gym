const startBtn = document.getElementById("startBtn");

startBtn.addEventListener("click", () => {
  startBtn.disabled = true;

  const box = startBtn.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  const circle = document.createElement("div");
  circle.className = "expander";
  Object.assign(circle.style, {
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`
  });
  document.body.appendChild(circle);

  circle.getBoundingClientRect(); /* lets the browser register the start size */
  circle.classList.add("grow");
  circle.style.transform = `scale(${(radius * 2) / box.width + 0.2})`;

  setTimeout(() => App.go("home.html"), 700);
});
