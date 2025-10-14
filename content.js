chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg?.type === "SCRAPE") {
        const data = {
            name: getName(),
            currentJob: getCurrentJob(),
            nbRelations: getNbRelations(),
            nbSubscribers: getNbSubscribers(),
            skillsCount: getSkillsCount(),
            experiences: getExperiences(),
            educations: getEducations()
        };
        chrome.runtime.sendMessage({ type: "SCRAPE_RESULT", data });
    }
});


function getName() {
    const name = document.querySelector("h1")?.innerText || null;
    console.log("Name:", name);
    return name;
}

function getCurrentJob() {
        const button = document.querySelector('button[aria-label^="Entreprise actuelle"]') || null;
        const span = button?.querySelector("span") || null;
        const currentJob = span?.querySelector("div")?.innerText || null;
        console.log("Current Job:", currentJob);
        return currentJob;
}

function getNbRelations() {
  const spans = document.querySelectorAll('span');
  for (let span of spans) {
    const text = span.textContent.trim();
    // Cherche le motif "<nombre> relations"
    const match = text.match(/(\d+)\s+relations?/i);
    if (match) {
      return parseInt(match[1], 10);
    }
  }
  return null;
}

function getSpan(element) {
    let spans = [];
    if (!element || !element.children) return null;

    if (element.tagName === 'SPAN') {
        spans.push(element);
    }

    for (let child of element.children) {
        const found = getSpan(child);
        if (found) spans.push(found);
    }

    return spans[0] || null;
}

function getNbSubscribers() {
    const items = document.querySelectorAll('.org-top-card-summary-info-list__info-item');
    let nbSubscribers = null;

    items.forEach(item => {
        const texte = item.textContent.trim();
        if (texte.includes('abonnés')) {
            nbSubscribers = texte;
        }
    });

    if (!nbSubscribers) {
        console.log("Nb Subscribers: not found");
        return null;
    }

    let parts = nbSubscribers.trim().split(' ');
    parts = parts[0].split(/(?=[KM])/);

    const number = parseInt(parts[0], 10);
    const character = parts[1];

    if (character === 'K') {
        nbSubscribers = number * 1000;
    } else if (character === 'M') {
        nbSubscribers = number * 1000000;
    } else {
        nbSubscribers = number;
    }
    console.log("Nb Subscribers:", nbSubscribers);
    return nbSubscribers;
}

function getSkillsCount() {
  // Sélectionne tous les spans de la page
  const spans = document.querySelectorAll('span');
  
  for (let span of spans) {
    const text = span.textContent.trim();
    // Cherche le motif "<nombre> compétences"
    const match = text.match(/(\d+)\s+compétences/i);
    if (match) {
      return parseInt(match[1], 10);
    }
  }
  
  return null;
}

function cleanText(text) {
  return text ? text.trim().replace(/\s+/g, " ") : "";
}

function getExperiences() {
  const experiences = [];
  // Cible la section expérience par son id
  const experienceSection = document.querySelector("#experience");
  if (experienceSection) {
    const section = experienceSection.closest("section");
    const experienceList = section.querySelectorAll("li.artdeco-list__item");
    experienceList.forEach(item => {
      // Titre du poste
      const titleElement = item.querySelector("div.display-flex.align-items-center span[aria-hidden='true']");
      // Nom de l’entreprise
      const companySpans = item.querySelectorAll("span.t-14.t-normal span[aria-hidden='true']");
      const companyElement = companySpans[0];
      // Période
      const periodElement = item.querySelector("span.pvs-entity__caption-wrapper");

      if (titleElement) {
        experiences.push({
          title: cleanText(titleElement.textContent),
          company: companyElement ? cleanText(companyElement.textContent) : "",
          period: periodElement ? cleanText(periodElement.textContent) : ""
        });
      }
    });
  } else {
    console.warn("Section expérience introuvable ou aucune expérience renseignée.");
  }
  return experiences;
}

function getEducations() {
  const educations = [];
  // Cible la section formation par son id
  const educationSection = document.querySelector("#education");
  if (educationSection) {
    const section = educationSection.closest("section");
    const educationList = section.querySelectorAll("li.artdeco-list__item");
    educationList.forEach(item => {
      // Nom de l'école ou organisme
      const schoolElement = item.querySelector("div.display-flex.align-items-center span[aria-hidden='true']");
      // Diplôme ou spécialité
      const degreeSpans = item.querySelectorAll("span.t-14.t-normal span[aria-hidden='true']");
      const degreeElement = degreeSpans[0];
      // Période
      const periodElement = item.querySelector("span.pvs-entity__caption-wrapper");

      if (schoolElement) {
        educations.push({
          school: cleanText(schoolElement.textContent),
          degree: degreeElement ? cleanText(degreeElement.textContent) : "",
          period: periodElement ? cleanText(periodElement.textContent) : ""
        });
      }
    });
  } else {
    console.warn("Section formation introuvable ou aucune formation renseignée.");
  }
  return educations;
}


