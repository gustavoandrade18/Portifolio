// Seleciona a área da página projetos.html onde os cards serão inseridos.
// Em outras páginas o resultado é null, e o carregamento é interrompido com segurança.
const projectsGallery = document.querySelector(".projects-gallery");

// Cria a área expansível de um card: descrição, listas, links e screenshots.
// O parâmetro project corresponde a um objeto de data/projects.json.
function createProjectDetails(project) {
  // Caixa que guardará todo o conteúdo detalhado do projeto.
  const details = document.createElement("div");
  details.className = "project-card-full__details";
  // A descrição começa fechada e aparece após o clique no botão do card.
  details.hidden = true;

  // Converte cada texto principal cadastrado no JSON em um parágrafo HTML.
  project.paragraphs.forEach(paragraphText => {
    const paragraph = document.createElement("p");
    // O JSON contém marcações controladas, como <strong>, por isso este texto usa innerHTML.
    paragraph.innerHTML = paragraphText;
    details.append(paragraph);
  });

  // Alguns projetos possuem parágrafos complementares. || [] evita erro quando o campo não existe.
  (project.extraParagraphs || []).forEach(paragraphText => {
    const paragraph = document.createElement("p");
    paragraph.innerHTML = paragraphText;
    details.append(paragraph);
  });

  // Cria listas como “Principais funcionalidades” quando elas estiverem cadastradas.
  (project.lists || []).forEach(listData => {
    const heading = document.createElement("p");
    const headingStrong = document.createElement("strong");
    headingStrong.textContent = listData.heading;
    heading.append(headingStrong);
    details.append(heading);

    // Lista sem ordem que recebe cada item do grupo atual.
    const list = document.createElement("ul");
    listData.items.forEach(itemText => {
      const item = document.createElement("li");
      item.textContent = itemText;
      list.append(item);
    });
    details.append(list);
  });

  // Adiciona links externos, como o repositório do projeto ou uma demonstração.
  project.links.forEach(linkData => {
    const paragraph = document.createElement("p");
    const labelStrong = document.createElement("strong");
    labelStrong.textContent = `${linkData.label}: `;

    const link = document.createElement("a");
    link.href = linkData.url;
    // Abre o endereço em uma nova aba.
    link.target = "_blank";
    // Impede que a nova aba possa controlar a página atual pelo window.opener.
    link.rel = "noopener";
    link.textContent = linkData.url;

    paragraph.append(labelStrong, link);
    details.append(paragraph);
  });

  // ?. verifica se screenshots existe antes de consultar a quantidade de imagens.
  if (project.screenshots?.length) {
    const screenshots = document.createElement("div");
    screenshots.className = "project-card-full__screenshots";

    project.screenshots.forEach(screenshotData => {
      const image = document.createElement("img");
      image.className = "zoomable";
      image.src = screenshotData.src;
      image.alt = screenshotData.alt;
      // Adia o carregamento da imagem até ela se aproximar da área visível da tela.
      image.loading = "lazy";
      screenshots.append(image);
    });

    details.append(screenshots);
  }

  // Retorna a área pronta para ser adicionada dentro do card.
  return details;
}

// Cria a parte inicial e sempre visível de cada card de projeto.
function createProjectCard(project) {
  // article representa um conteúdo independente dentro da galeria.
  const card = document.createElement("article");
  card.className = "project-card-full";
  card.dataset.label = project.title;
  // Guarda os dados do JSON no card para criar os detalhes somente no primeiro clique.
  card.projectData = project;

  const label = document.createElement("span");
  label.className = "project-card-full__label";
  label.textContent = project.label || project.title;

  const cover = document.createElement("img");
  cover.className = "project-card-full__cover";
  cover.src = project.cover;
  cover.alt = project.coverAlt;
  cover.loading = "lazy";

  // Botão responsável por abrir e fechar a descrição completa.
  const toggle = document.createElement("button");
  toggle.className = "project-card-full__hint detalhes-texto";
  toggle.type = "button";
  // Informa a leitores de tela que o conteúdo controlado começa fechado.
  toggle.setAttribute("aria-expanded", "false");
  toggle.textContent = "Clique para ver os detalhes";

  card.append(label, cover, toggle);
  return card;
}

// Conecta o comportamento de abrir e fechar a todos os botões de detalhes.
function setupDetailToggles() {
  document.querySelectorAll(".detalhes-texto").forEach(toggle => {
    toggle.addEventListener("click", () => {
      // closest localiza o card pai mais próximo do botão clicado.
      const card = toggle.closest(".project-card-full");
      if (!card) return;

      // Procura detalhes já criados e define se o próximo estado será aberto ou fechado.
      let details = card.querySelector(".project-card-full__details");
      const isOpen = details ? !details.hidden : false;

      // No primeiro clique, monta os detalhes a partir dos dados guardados no card.
      if (!details) {
        details = createProjectDetails(card.projectData);
        card.append(details);
      }

      // hidden alterna a visibilidade sem apagar o conteúdo já criado.
      details.hidden = isOpen;
      // A classe is-open ativa o estilo e a animação definidos no CSS.
      card.classList.toggle("is-open", !isOpen);
      // Mantém a informação de acessibilidade igual ao estado visual.
      toggle.setAttribute("aria-expanded", String(!isOpen));
    });
  });
}

// Configura o lightbox, a camada que amplia screenshots sobre a página.
function setupImageZoom() {
  const overlay = document.getElementById("imageOverlay");
  const zoomedImage = document.getElementById("zoomedImage");

  // Interrompe a função se os elementos necessários não existirem na página.
  if (!overlay || !zoomedImage) return;

  // Fecha a camada e limpa a imagem anterior para não mantê-la carregada sem necessidade.
  const closeOverlay = () => {
    overlay.classList.remove("is-visible");
    zoomedImage.src = "";
  };

  // A delegação de evento permite atender imagens criadas dinamicamente depois do carregamento.
  document.addEventListener("click", event => {
    const image = event.target.closest(".zoomable");
    if (!image) return;

    // Copia a imagem e a descrição alternativa da miniatura para a versão ampliada.
    zoomedImage.src = image.src;
    zoomedImage.alt = image.alt;
    overlay.classList.add("is-visible");
  });

  // Clicar na área escura fecha o lightbox.
  overlay.addEventListener("click", closeOverlay);
  // Escape oferece uma segunda forma de fechar pelo teclado.
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && overlay.classList.contains("is-visible")) {
      closeOverlay();
    }
  });
}

// Busca o arquivo JSON e monta todos os cards da galeria.
// async permite aguardar a resposta do navegador usando await.
async function loadProjects() {
  if (!projectsGallery) return;

  // Guarda a mensagem “Carregando projetos...” para atualizá-la em caso de erro.
  const status = projectsGallery.querySelector(".projects-status");

  try {
    // Faz a requisição ao arquivo que centraliza os dados dos projetos.
    const response = await fetch("data/projects.json");
    // fetch não trata códigos HTTP de erro como exceção, por isso essa verificação é necessária.
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    // Converte o texto JSON recebido em um objeto JavaScript.
    const projectData = await response.json();
    // Remove a mensagem inicial e insere um card para cada projeto cadastrado.
    projectsGallery.replaceChildren(...projectData.projects.map(createProjectCard));
    // Ativa os comportamentos depois que os cards foram colocados no documento.
    setupDetailToggles();
    setupImageZoom();
  } catch (error) {
    // Exibe o motivo do problema no console para facilitar a investigação durante o desenvolvimento.
    console.error("Não foi possível carregar os projetos:", error);
    if (status) {
      // Altera o visual da mensagem de carregamento para o estado de erro definido no CSS.
      status.classList.add("projects-status--error");
    }
  }
}

// Inicia o carregamento assim que este arquivo JavaScript é executado pelo navegador.
loadProjects();
