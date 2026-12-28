/* Final Form Challenge is the last workout in the shared list */
document.querySelector("[data-challenge]")?.addEventListener("click", () => {
  /* no card picture should fly across, this button is not a card */
  document.querySelectorAll(".workout img").forEach((img) => { img.style.viewTransitionName = ""; });
  sessionStorage.removeItem("lastWorkout");
  window.location.href = `detail.html?id=${WORKOUTS.length - 1}`;
});

/* the meter revs up the first time it scrolls into view */
(() => {
  const gauge = document.querySelector(".gauge");
  const fill = gauge.querySelector(".fill");
  const band = gauge.querySelector(".band"); /* only the wellness meter has one */
  const knob = gauge.querySelector(".knob");
  const number = gauge.querySelector("[data-score]");
  const score = Number(number.dataset.score);
  const radius = Number(knob.dataset.radius || 100);

  function draw(value) {
    const angle = Math.PI * (1 - value / 100);
    fill.style.strokeDashoffset = 100 - value;
    if (band) band.style.strokeDashoffset = 100 - value;
    knob.setAttribute("cx", 120 + radius * Math.cos(angle));
    knob.setAttribute("cy", 120 - radius * Math.sin(angle));
    number.textContent = `${Math.round(value)}%`;
  }

  function rev() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return draw(score);
    let start;
    requestAnimationFrame(function step(now) {
      start ??= now;
      const t = Math.min((now - start) / 1400, 1);
      draw(score * (1 - (1 - t) ** 3));
      if (t < 1) requestAnimationFrame(step);
    });
  }

  draw(0);
  new IntersectionObserver((entries, watcher) => {
    if (!entries[0].isIntersecting) return;
    watcher.disconnect();
    rev();
  }, { threshold: 0.6 }).observe(gauge);
})();
