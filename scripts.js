const projectsGallery = document.querySelector(".projects-gallery");

function createProjectDetails(project) {
  const details = document.createElement("div");
  details.className = "project-card-full__details";
  details.hidden = true;

  project.paragraphs.forEach(paragraphText => {
    const paragraph = document.createElement("p");
    paragraph.innerHTML = paragraphText;
    details.append(paragraph);
  });

  (project.extraParagraphs || []).forEach(paragraphText => {
    const paragraph = document.createElement("p");
    paragraph.innerHTML = paragraphText;
    details.append(paragraph);
  });

  (project.lists || []).forEach(listData => {
    const heading = document.createElement("p");
    const headingStrong = document.createElement("strong");
    headingStrong.textContent = listData.heading;
    heading.append(headingStrong);
    details.append(heading);

    const list = document.createElement("ul");
    listData.items.forEach(itemText => {
      const item = document.createElement("li");
      item.textContent = itemText;
      list.append(item);
    });
    details.append(list);
  });

  project.links.forEach(linkData => {
    const paragraph = document.createElement("p");
    const labelStrong = document.createElement("strong");
    labelStrong.textContent = `${linkData.label}: `;

    const link = document.createElement("a");
    link.href = linkData.url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = linkData.url;

    paragraph.append(labelStrong, link);
    details.append(paragraph);
  });

  if (project.screenshots?.length) {
    const screenshots = document.createElement("div");
    screenshots.className = "project-card-full__screenshots";

    project.screenshots.forEach(screenshotData => {
      const image = document.createElement("img");
      image.className = "zoomable";
      image.src = screenshotData.src;
      image.alt = screenshotData.alt;
      image.loading = "lazy";
      screenshots.append(image);
    });

    details.append(screenshots);
  }

  return details;
}

function createProjectCard(project) {
  const card = document.createElement("article");
  card.className = "project-card-full";
  card.dataset.label = project.title;
  card.projectData = project;

  const label = document.createElement("span");
  label.className = "project-card-full__label";
  label.textContent = project.label || project.title;

  const cover = document.createElement("img");
  cover.className = "project-card-full__cover";
  cover.src = project.cover;
  cover.alt = project.coverAlt;
  cover.loading = "lazy";

  const toggle = document.createElement("button");
  toggle.className = "project-card-full__hint detalhes-texto";
  toggle.type = "button";
  toggle.setAttribute("aria-expanded", "false");
  toggle.textContent = "Clique para ver os detalhes";

  card.append(label, cover, toggle);
  return card;
}

function setupDetailToggles() {
  document.querySelectorAll(".detalhes-texto").forEach(toggle => {
    toggle.addEventListener("click", () => {
      const card = toggle.closest(".project-card-full");
      if (!card) return;

      let details = card.querySelector(".project-card-full__details");
      const isOpen = details ? !details.hidden : false;

      if (!details) {
        details = createProjectDetails(card.projectData);
        card.append(details);
      }

      details.hidden = isOpen;
      card.classList.toggle("is-open", !isOpen);
      toggle.setAttribute("aria-expanded", String(!isOpen));
    });
  });
}

function setupImageZoom() {
  const overlay = document.getElementById("imageOverlay");
  const zoomedImage = document.getElementById("zoomedImage");

  if (!overlay || !zoomedImage) return;

  const closeOverlay = () => {
    overlay.classList.remove("is-visible");
    zoomedImage.src = "";
  };

  document.addEventListener("click", event => {
    const image = event.target.closest(".zoomable");
    if (!image) return;

    zoomedImage.src = image.src;
    zoomedImage.alt = image.alt;
    overlay.classList.add("is-visible");
  });

  overlay.addEventListener("click", closeOverlay);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && overlay.classList.contains("is-visible")) {
      closeOverlay();
    }
  });
}

async function loadProjects() {
  if (!projectsGallery) return;

  const status = projectsGallery.querySelector(".projects-status");

  try {
    const response = await fetch("data/projects.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const projectData = await response.json();
    projectsGallery.replaceChildren(...projectData.projects.map(createProjectCard));
    setupDetailToggles();
    setupImageZoom();
  } catch (error) {
    console.error("Não foi possível carregar os projetos:", error);
    if (status) {
      status.classList.add("projects-status--error");
    }
  }
}

loadProjects();