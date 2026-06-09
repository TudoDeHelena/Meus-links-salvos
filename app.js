const form = document.getElementById("linkForm");
const linkNameInput = document.getElementById("linkName");
const linkUrlInput = document.getElementById("linkUrl");
const linkCategoryInput = document.getElementById("linkCategory");
const linksList = document.getElementById("linksList");
const emptyMessage = document.getElementById("emptyMessage");
const clearAllButton = document.getElementById("clearAllButton");
const installButton = document.getElementById("installButton");
const openAddModalButton = document.getElementById("openAddModal");
const closeAddModalButton = document.getElementById("closeAddModal");
const addLinkModal = document.getElementById("addLinkModal");

const STORAGE_KEY = "meus_links_salvos";

let deferredInstallPrompt = null;

function getLinks() {
  const savedLinks = localStorage.getItem(STORAGE_KEY);
  return savedLinks ? JSON.parse(savedLinks) : [];
}

function saveLinks(links) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(links));
}

function normalizeUrl(url) {
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return `https://${url}`;
}

function groupLinksByCategory(links) {
  return links.reduce((groups, link) => {
    const category = link.category || "Sem categoria";

    if (!groups[category]) {
      groups[category] = [];
    }

    groups[category].push(link);

    return groups;
  }, {});
}

function renderLinks() {
  const links = getLinks();

  linksList.innerHTML = "";
  emptyMessage.style.display = links.length === 0 ? "block" : "none";
  clearAllButton.style.display = links.length === 0 ? "none" : "inline-block";

  if (links.length === 0) {
    return;
  }

  const groupedLinks = groupLinksByCategory(links);

  Object.keys(groupedLinks).forEach((category) => {
    const categoryElement = document.createElement("div");
    categoryElement.className = "category";

    const categoryTitle = document.createElement("h3");
    categoryTitle.textContent = category;

    categoryElement.appendChild(categoryTitle);

    groupedLinks[category].forEach((link) => {
      const item = document.createElement("div");
      item.className = "link-item";

      const info = document.createElement("div");
      info.className = "link-info";

      const name = document.createElement("strong");
      name.textContent = link.name;

      const url = document.createElement("small");
      url.textContent = link.url;

      info.appendChild(name);
      info.appendChild(url);

      const actions = document.createElement("div");
      actions.className = "link-actions";

      const openButton = document.createElement("a");
      openButton.href = link.url;
      openButton.target = "_blank";
      openButton.rel = "noopener noreferrer";
      openButton.role = "button";
      openButton.textContent = "Abrir";

      const deleteButton = document.createElement("button");
      deleteButton.className = "secondary outline";
      deleteButton.textContent = "Excluir";
      deleteButton.addEventListener("click", () => deleteLink(link.id));

      actions.appendChild(openButton);
      actions.appendChild(deleteButton);

      item.appendChild(info);
      item.appendChild(actions);

      categoryElement.appendChild(item);
    });

    linksList.appendChild(categoryElement);
  });
}

function openAddModal(event) {
  event.preventDefault();
  addLinkModal.showModal();
  linkNameInput.focus();
}

function closeAddModal(event) {
  event.preventDefault();
  addLinkModal.close();
}

function addLink(event) {
  event.preventDefault();

  const name = linkNameInput.value.trim();
  const url = normalizeUrl(linkUrlInput.value.trim());
  const category = linkCategoryInput.value.trim();

  if (!name || !url) {
    return;
  }

  const links = getLinks();

  links.push({
    id: crypto.randomUUID(),
    name,
    url,
    category
  });

  saveLinks(links);

  form.reset();
  addLinkModal.close();
  renderLinks();
}

function deleteLink(id) {
  const links = getLinks();
  const updatedLinks = links.filter((link) => link.id !== id);

  saveLinks(updatedLinks);
  renderLinks();
}

function clearAllLinks() {
  const confirmClear = confirm("Deseja apagar todos os links?");

  if (!confirmClear) {
    return;
  }

  localStorage.removeItem(STORAGE_KEY);
  renderLinks();
}

form.addEventListener("submit", addLink);
clearAllButton.addEventListener("click", clearAllLinks);
openAddModalButton.addEventListener("click", openAddModal);
closeAddModalButton.addEventListener("click", closeAddModal);

addLinkModal.addEventListener("click", (event) => {
  if (event.target === addLinkModal) {
    addLinkModal.close();
  }
});

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  installButton.style.display = "inline-block";
});

installButton.addEventListener("click", async (event) => {
  event.preventDefault();

  if (!deferredInstallPrompt) {
    alert("Use o menu do navegador para instalar este app.");
    return;
  }

  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;

  deferredInstallPrompt = null;
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js");
  });
}

renderLinks();
