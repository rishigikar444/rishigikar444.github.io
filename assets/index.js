const collections = [...document.querySelectorAll(".collection")];
const records = [...document.querySelectorAll(".record")];
const archive = document.querySelector("#archive");
const categoryLinks = [...document.querySelectorAll(".filters a")];
const projects = records.filter(record => record.dataset.category === "Projects");
const more = document.querySelector("#more-projects");
const initialProjects = 4;
let allProjects = false;
let currentSection = "projects";

function updateProjects() {
  projects.forEach((record, index) => { record.hidden = !allProjects && index >= initialProjects; });
  more.hidden = projects.length <= initialProjects;
  more.textContent = allProjects ? "Show fewer projects" : "Show all " + projects.length + " projects";
  more.setAttribute("aria-expanded", String(allProjects));
}
more.addEventListener("click", () => {
  allProjects = !allProjects;
  updateProjects();
  if (!allProjects) archive.scrollIntoView();
});

function selectSection(id) {
  currentSection = id;
  for (const section of collections) section.hidden = section.id !== id;
  for (const link of categoryLinks) {
    if (link.hash === "#" + id) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  }
}

function applyRoute(scroll) {
  const target = document.getElementById(location.hash.slice(1));
  const collection = target?.closest(".collection");
  selectSection(collection?.id || currentSection);
  if (target?.matches(".record")) {
    if (target.hidden) {
      allProjects = true;
      updateProjects();
    }
    target.querySelector("details").open = true;
  }
  if (scroll && target) {
    const destination = target.matches(".collection") ? archive : target;
    destination.scrollIntoView({ block: "start" });
  }
}

window.addEventListener("hashchange", () => applyRoute(true));
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const destination = document.getElementById(link.hash.slice(1));
    if (!destination?.closest(".collection")) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);
    applyRoute(true);
    const focusTarget = destination.matches(".record") ? destination.querySelector("summary") : document.querySelector('.filters a[aria-current="true"]');
    focusTarget?.focus({ preventScroll: true });
  });
});

const range = document.querySelector("#resolution-range");
range.addEventListener("input", () => {
  document.querySelector("#comparison").style.setProperty("--split", range.value + "%");
  range.setAttribute("aria-valuetext", range.value + " percent original");
});

const plates = [
  {title: "Radial Binding", alt: "A loop of vermilion paper leaves twists around an open centre on a charcoal surface."},
  {title: "Edge Detail", alt: "A close view of the binding shows individual leaf edges and the narrow gaps between them."},
  {title: "Side Elevation", alt: "Seen from the side, the red binding forms a thick curve with a changing rectangular profile."}
];
const photo = document.querySelector("#plate-photo");
let plateIndex = 0;
function showPlate(offset) {
  plateIndex = (plateIndex + offset + plates.length) % plates.length;
  const plate = plates[plateIndex];
  photo.src = "assets/plate-" + (plateIndex + 1) + ".webp";
  photo.alt = plate.alt;
  document.querySelector("#sampled-photo").src = plateIndex === 0 ? "assets/sampled.webp" : "assets/sampled-" + (plateIndex + 1) + ".webp";
  document.querySelector("#plate-name").textContent = plate.title;
  document.querySelector("#plate-num").textContent = "Fig. " + String(plateIndex + 1).padStart(2, "0");
}
document.querySelector("#plate-next").addEventListener("click", () => showPlate(1));
document.querySelector("#plate-prev").addEventListener("click", () => showPlate(-1));

const dialog = document.querySelector("#search-dialog");
const input = document.querySelector("#query");
const results = document.querySelector("#results");
const status = document.querySelector("#search-status");
const trigger = document.querySelector("#search-open");

function updateResults() {
  const terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = records.filter(record => {
    const text = (record.textContent + " " + record.dataset.category).toLowerCase();
    return terms.every(term => text.includes(term));
  });
  results.replaceChildren();
  status.textContent = matches.length
    ? matches.length + (matches.length === 1 ? " entry" : " entries")
    : "No matching entries. Try another title or topic.";
  for (const record of matches) {
    const link = document.createElement("a");
    link.className = "search-result";
    link.href = "#" + record.id;
    const label = document.createElement("span");
    label.textContent = record.querySelector("h4").textContent;
    const category = document.createElement("small");
    category.textContent = record.dataset.category;
    link.append(label, category);
    link.addEventListener("click", event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.close();
      if (window.location.hash !== link.hash) history.pushState(null, "", link.hash);
      applyRoute(true);
      record.querySelector("summary").focus({ preventScroll: true });
    });
    results.append(link);
  }
}

function openSearch() {
  input.value = "";
  updateResults();
  dialog.showModal();
  input.focus();
}
trigger.addEventListener("click", openSearch);
document.querySelector("#search-close").addEventListener("click", () => dialog.close());
input.addEventListener("input", updateResults);
dialog.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    event.preventDefault();
    dialog.close();
  }
});
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
document.addEventListener("keydown", event => {
  if (event.key !== "/" || dialog.open || event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.target.closest("input, textarea, [contenteditable=true]")) return;
  event.preventDefault();
  openSearch();
});

document.documentElement.classList.add("enhanced");
updateProjects();
applyRoute(Boolean(window.location.hash));
