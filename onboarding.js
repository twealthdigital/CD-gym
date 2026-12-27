const startBtn = document.getElementById("startBtn");

startBtn.addEventListener("click", () => {
  startBtn.classList.add("lifting");
  setTimeout(() => startBtn.classList.remove("lifting"), 400);
  /* next screen goes here, e.g. App.go("home.html"); */
});
