const WORKOUTS = [
  { tag: "Muscle", title: "Full Body Workout", time: "30 Minutes", image: "assets/card_fullbody.webp",
    text: "Build Strength, Boost Endurance, And Challenge Every Muscle." },
  { tag: "Cardio", title: "Pull Up Workout", time: "20 Minutes", image: "assets/card_cardio.webp",
    text: "Build Back Strength, Improve Grip, And Raise Your Heart Rate." }
];

document.querySelector("[data-workouts]").innerHTML = WORKOUTS.map((w) => `
<article class="workout">
  <img src="${w.image}" alt="Vegeta, ${w.title}">
  <div class="workout_info">
    <span class="tag">${w.tag}</span>
    <h3>${w.title}</h3>
    <p>${w.text}</p>
    <span class="time">
      <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
      ${w.time}
    </span>
  </div>
</article>`).join('<span class="divider" aria-hidden="true"></span>');
