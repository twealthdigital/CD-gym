const video = document.getElementById("loadingVideo");
let done = false;

function finish() {
  if (done) return;
  done = true;
  App.go("onboarding.html");
}

video.addEventListener("ended", finish);
video.addEventListener("error", finish);

/* if the phone blocks autoplay (battery saver), still move on */
video.play().catch(() => setTimeout(finish, 1500));
setTimeout(finish, 6000);
