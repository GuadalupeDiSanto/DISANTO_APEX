const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("active");
  });
}

const techCards = document.querySelectorAll(".tech-card");

techCards.forEach((card) => {
  card.addEventListener("click", () => {
    card.classList.toggle("active");
  });
});

const categoryCards = document.querySelectorAll(".category-card");

categoryCards.forEach((card) => {
  card.addEventListener("click", () => {
    categoryCards.forEach((item) => item.classList.remove("active"));
    card.classList.add("active");
  });
});

document.querySelectorAll(".category-card").forEach((card) => {
  card.onclick = function () {
    document.querySelectorAll(".category-card").forEach((item) => {
      item.classList.remove("active");
    });

    this.classList.add("active");
  };
});