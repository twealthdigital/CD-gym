const chips = document.querySelectorAll(".chip");

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((other) => {
      const on = other === chip;
      other.classList.toggle("active", on);
      other.setAttribute("aria-pressed", on);
    });
    chip.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
  });
});
