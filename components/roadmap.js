/* 2d stick figures: white body, blue gear */
const head = (x, y) => `<circle class="skull" cx="${x}" cy="${y}" r="3.6"/>`;
const body = (d) => `<path class="body" d="${d}"/>`;
const gear = (d) => `<path class="gear" d="${d}"/>`;

const FIGURES = {
  run: head(25, 8) + body("M23 13L19 24M22 15L15 17L12 13M22 15L28 20L33 17M19 24L27 29L25 37M19 24L14 31L6 31"),
  press: gear("M7 6H33M9 2V10M31 2V10") + head(20, 13) + body("M12 6L14 17L20 19L26 17L28 6M20 19V27M20 27L14 37M20 27L26 37"),
  pullup: gear("M5 4H35") + head(20, 11) + body("M13 4L12 14L20 18L28 14L27 4M20 16V27M20 27L16 32L18 38M20 27L24 32L22 38"),
  squat: gear("M6 14H34M8 9V19M32 9V19") + head(20, 8) + body("M13 14L20 17L27 14M20 13V25M20 25L11 27L13 37M20 25L29 27L27 37"),
  jump: head(20, 8) + body("M20 12V23M20 15L11 7M20 15L29 7M20 23L13 29L17 35M20 23L27 29L23 35") + gear("M9 39H31"),
  carry: head(20, 7) + body("M20 11V24M20 14L11 17L10 25M20 14L29 17L30 25M20 24L14 37M20 24L27 37") + gear("M5 27H15M6 24V30M14 24V30M25 27H35M26 24V30M34 24V30"),
  clock: '<circle class="body" cx="20" cy="21" r="14"/><path class="gear" d="M20 13V21L26 25"/><path class="body" d="M16 3H24M20 3V7"/>'
};

/* one road per workout, in the same order as WORKOUTS */
const ROADS = [
  [["run", "5 Min", "Warm Up"], ["press", "4 Rounds", "Press"], ["clock", "60 Sec", "Rest"], ["carry", "3 Rounds", "Carry"]],
  [["run", "5 Min", "Warm Up"], ["pullup", "4 Rounds", "Pull Ups"], ["clock", "90 Sec", "Rest"], ["carry", "3 Rounds", "Carry"]],
  [["run", "5 Min", "Warm Up"], ["squat", "4 Rounds", "Squats"], ["clock", "90 Sec", "Rest"], ["carry", "3 Rounds", "Lunges"]],
  [["jump", "3 Rounds", "Hops"], ["run", "6 Rounds", "Sprints"], ["clock", "45 Sec", "Rest"], ["squat", "3 Rounds", "Squats"]],
  [["run", "5 Min", "Warm Up"], ["run", "8 Rounds", "Sprints"], ["clock", "30 Sec", "Rest"], ["jump", "3 Rounds", "Hops"]],
  [["run", "5 Min", "Warm Up"], ["carry", "4 Rounds", "Carry"], ["clock", "45 Sec", "Rest"], ["squat", "3 Rounds", "Squats"]],
  [["run", "5 Min", "Warm Up"], ["jump", "4 Rounds", "Jumps"], ["clock", "60 Sec", "Rest"], ["squat", "4 Rounds", "Squats"]],
  [["run", "5 Min", "Warm Up"], ["press", "4 Rounds", "Press"], ["clock", "45 Sec", "Rest"], ["jump", "3 Rounds", "Hops"]],
  [["run", "8 Min", "Warm Up"], ["pullup", "5 Rounds", "Pull Ups"], ["press", "5 Rounds", "Press"], ["squat", "5 Rounds", "Squats"]]
];

function renderRoadmap(list, index, extraRounds = 0, extraRest = 0) {
  /* the difficulty level adds or removes rounds and rest */
  const adjust = (text) => text
    .replace(/^(\d+) Rounds/, (_, n) => `${Number(n) + extraRounds} Rounds`)
    .replace(/^(\d+) Sec/, (_, n) => `${Number(n) + extraRest} Sec`);

  const road = `
    <li class="road" aria-hidden="true">
      <svg viewBox="0 0 40 16" preserveAspectRatio="none">
        <path class="tar" d="M1 8C12 2 28 14 39 8"/>
        <path class="lane" d="M1 8C12 2 28 14 39 8"/>
      </svg>
    </li>`;

  list.innerHTML = ROADS[index].map(([figure, value, name], i) => `
    <li class="stop" style="--i:${i}">
      <span class="figure"><svg viewBox="0 0 40 40" aria-hidden="true">${FIGURES[figure]}</svg></span>
      <strong>${adjust(value)}</strong>
      <small>${name}</small>
    </li>`).join(road);
}
