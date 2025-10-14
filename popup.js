const btn = document.getElementById("scrape");
const resultsDiv = document.getElementById("results");

btn.addEventListener("click", async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) return;
    await chrome.tabs.sendMessage(tab.id, { type: "SCRAPE" });
});

// Affiche les résultats reçus
chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === "SCRAPE_RESULT") {
        const data = msg.data;
        resultsDiv.innerHTML = `
            <strong>Nom :</strong> ${data.name || "-"}<br>
            <strong>Poste actuel :</strong> ${data.currentJob || "-"}<br>
            <strong>Relations :</strong> ${data.nbRelations || "-"}<br>
            <strong>Abonnés :</strong> ${data.nbSubscribers || "-"}<br>
            <strong>Compétences :</strong> ${data.skillsCount || "-"}<br>
            <strong>Expériences :</strong>
            <ul>
                ${data.experiences.map(exp => `
                    <li>
                        <strong>${exp.title || "-"}</strong> chez ${exp.company || "-"}
                        <br><em>${exp.period || ""}</em>
                    </li>
                `).join("")}
            </ul>
            <strong>Formations :</strong>
            <ul>
                ${data.educations.map(edu => `
                    <li>
                        <strong>${edu.school || "-"}</strong>
                        ${edu.degree ? ` - ${edu.degree}` : ""}
                        <br><em>${edu.period || ""}</em>
                    </li>
                `).join("")}
            </ul>
        `;
    }
});