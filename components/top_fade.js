/* shows the fade the moment the content moves, hides it back at the top */
(() => {
  const fade = document.querySelector(".top_fade");
  const scroller = document.querySelector("[data-scroller]");
  const update = () => fade.classList.toggle("on", scroller.scrollTop > 0);

  scroller.addEventListener("scroll", update, { passive: true });
  addEventListener("pageshow", update);
  update();
})();
