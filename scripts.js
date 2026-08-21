const detailToggles = document.querySelectorAll(".detalhes-texto");

detailToggles.forEach(toggle => {
  toggle.addEventListener("click", () => {
    const card = toggle.closest(".project-card-full, .projeto-card");
    const details = card?.querySelector(".project-card-full__details, .projeto-detalhes");

    if (!card || !details) return;

    const isOpen = !details.hasAttribute("hidden");
    details.toggleAttribute("hidden", isOpen);
    card.classList.toggle("is-open", !isOpen);
    card.classList.toggle("ativo", !isOpen);
    toggle.setAttribute("aria-expanded", String(!isOpen));
  });
});

// Zoom de imagens
const overlay = document.getElementById("imageOverlay");
const zoomedImage = document.getElementById("zoomedImage");
const zoomables = document.querySelectorAll(".zoomable");

if (overlay && zoomedImage) {
  const closeOverlay = () => {
    overlay.classList.remove("is-visible");
    overlay.style.display = "";
    zoomedImage.src = "";
  };

  zoomables.forEach(image => {
    image.addEventListener("click", () => {
      zoomedImage.src = image.src;
      zoomedImage.alt = image.alt;
      overlay.classList.add("is-visible");
    });
  });

  overlay.addEventListener("click", closeOverlay);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && overlay.classList.contains("is-visible")) {
      closeOverlay();
    }
  });
}