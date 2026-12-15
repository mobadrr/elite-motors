document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("click", () => {
    document
      .querySelectorAll(".card")
      .forEach((otherCard) => otherCard.classList.remove("active-car"));
    card.classList.add("active-car");
  });
});
