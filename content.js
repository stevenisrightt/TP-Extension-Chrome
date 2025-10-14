chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg?.type === "SCRAPE") {
        const data = {
            name: getName(),
            currentJob: getCurrentJob(),
            nbRelations: getNbRelations(),
            nbSubscribers: getNbSubscribers(),
            skillsCount: getSkillsCount(),
            experiences: getExperiences()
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

function getExperiences() {
    const experiences = [];

    // Essaye de cibler la section "Expérience"
    const experienceSection = document.querySelector('section[id*="experience"], div[data-section="experience"]');
    if (!experienceSection) {
        console.log("Section 'Expérience' introuvable.");
        return experiences;
    }

    // Chaque expérience individuelle est dans un <li> ou <div> avec des sous-éléments
    const experienceItems = experienceSection.querySelectorAll('li, div.artdeco-list__item');

    experienceItems.forEach(item => {
        // Titre du poste
        const title = item.querySelector('span[aria-hidden="true"]')?.innerText?.trim() || null;

        // Nom de l’entreprise
        const company = item.querySelector('.t-14.t-normal')?.innerText?.trim()
            || item.querySelector('.pv-entity__secondary-title')?.innerText?.trim()
            || null;

        // Période (dates)
        const dateRange = item.querySelector('.t-14.t-normal.t-black--light')?.innerText?.trim()
            || item.querySelector('.pv-entity__date-range span:nth-child(2)')?.innerText?.trim()
            || null;

        // Localisation
        const location = item.querySelector('.t-14.t-normal.t-black--light span[aria-hidden="true"]')?.innerText?.trim()
            || item.querySelector('.pv-entity__location span:nth-child(2)')?.innerText?.trim()
            || null;

        // Description
        const description = item.querySelector('.pv-entity__extra-details, .inline-show-more-text')?.innerText?.trim() || null;

        // On ignore les faux positifs vides
        if (title || company) {
            experiences.push({
                title,
                company,
                dateRange,
                location,
                description
            });
        }
    });

    console.log("Expériences trouvées:", experiences);
    return experiences;
}


