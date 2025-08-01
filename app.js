
function showSection(sectionId) {
    const targetSection = document.getElementById(sectionId);
    if (!targetSection) return;

    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
}

document.querySelectorAll('.sidebar nav a').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const sectionId = this.getAttribute('data-section');
        showSection(sectionId);

        // 👇 Appeler la fonction statistique uniquement si on clique sur "stats"
        if (sectionId === "stats") {
            afficherStatistiques();
        }
    });
});


let patients = JSON.parse(localStorage.getItem("patients") || "[]");
let selectedPatientIndex = null;

function savePatients() {
    localStorage.setItem("patients", JSON.stringify(patients));
    afficherPatients();
    remplirPatientsSelect();
}

function calculerAge(dateNaissance) {
    const naissance = new Date(dateNaissance);
    const ageDifMs = Date.now() - naissance.getTime();
    return Math.floor(ageDifMs / (1000 * 60 * 60 * 24 * 365.25));
}

function afficherPatients(filter = "") {
    const ul = document.getElementById("patients-list");
    if (!ul) return;
    ul.innerHTML = "";
    patients
        .filter(p => p.nom.toLowerCase().includes(filter.toLowerCase()) || p.prenom.toLowerCase().includes(filter.toLowerCase()))
        .forEach((p, i) => {
            const li = document.createElement("li");
            li.innerHTML = `
                <strong>${p.nom} ${p.prenom}</strong> (${p.sexe}, ${p.age} ans)
                <button onclick="modifierPatient(${i})">✏️</button>
                <button onclick="supprimerPatient(${i})">🗑️</button>
                <button onclick="voirDossier(${i})">📁</button>
            `;
            ul.appendChild(li);
        });
}

function remplirPatientsSelect() {
    const select = document.getElementById("patientSelect");
    if (!select) return;
    select.innerHTML = "<option value=''>Sélectionner</option>" + 
        patients.map((p, i) => `<option value="${i}">${p.nom} ${p.prenom}</option>`).join("");
}

function modifierPatient(i) {
    const p = patients[i];
    selectedPatientIndex = i;
    showSection("ajout");
    const form = document.getElementById("ajouterPatientForm");
    form.querySelector('input[placeholder="Nom"]').value = p.nom;
    form.querySelector('input[placeholder="Prénom"]').value = p.prenom;
    form.querySelector('input[placeholder="Date de naissance"]').value = p.naissance;
    form.querySelector('#sexe').value = p.sexe;
    patients.splice(i, 1);
    savePatients();
}

function supprimerPatient(i) {
    if (confirm("Supprimer ce patient ?")) {
        patients.splice(i, 1);
        savePatients();
    }
}

function voirDossier(i) {
    const section = document.getElementById("seances");
    section.innerHTML = `<h2>Dossier de ${patients[i].nom} ${patients[i].prenom}</h2>`;
    patients[i].seances?.forEach((s, idx) => {
        const div = document.createElement("div");
        div.innerHTML = `<h3>🗓 Séance ${idx + 1}</h3>` + s.zones.map(z => `
            <p><strong>${z.type}</strong> - Spot: ${z.spot}, Pulse: ${z.pulse}, Fluence: ${z.fluence}, Tirs: ${z.tirs}, Prix: ${z.prix}€<br>
            Remarque: ${z.remarque}<br>Photo: ${z.photo ? '<img src="' + z.photo + '" width="100"/>' : 'Aucune'}</p>
        `).join("");
        section.appendChild(div);
    });
    showSection("seances");
}

document.getElementById("ajouterPatientForm").addEventListener("submit", function(e) {
    e.preventDefault();
    const nom = this.querySelector('input[placeholder="Nom"]').value.trim();
    const prenom = this.querySelector('input[placeholder="Prénom"]').value.trim();
    const naissance = this.querySelector('input[placeholder="Date de naissance"]').value;
    const sexe = this.querySelector('#sexe').value;
    if (!nom || !prenom || !naissance || !sexe) return alert("Tous les champs sont obligatoires.");
    const age = calculerAge(naissance);
    patients.push({ nom, prenom, naissance, sexe, age, seances: [] });
    savePatients();
    this.reset();
    document.getElementById("agePreview").textContent = "";
});

document.querySelector("#ajouterPatientForm input[type='date']").addEventListener("input", function() {
    const age = calculerAge(this.value);
    document.getElementById("agePreview").textContent = age ? "Âge : " + age + " ans" : "";
});

document.getElementById("search").addEventListener("input", function() {
    afficherPatients(this.value);
});

afficherPatients();
remplirPatientsSelect();



document.getElementById("ajouter-zone-btn").addEventListener("click", ajouterZone);

function ajouterZone() {
    const container = document.getElementById("zones-container");
    const div = document.createElement("div");
    div.className = "zone";
    div.innerHTML = `
        <select>
            <option>épilation laser</option>
            <option>pigmentaire</option>
            <option>vasculaire</option>
            <option>détatouage</option>
            <option>lips bleaching</option>
        </select>
        <input placeholder="Spot" />
        <input placeholder="Pulse" />
        <input placeholder="Fluence" />
        <input placeholder="Tirs" />
        <input placeholder="Prix (€)" />
        <textarea placeholder="Remarques"></textarea>
        <input placeholder="Photo URL" />
    `;
    container.appendChild(div);
}

document.getElementById("form-seance").addEventListener("submit", function(e) {
    e.preventDefault();
    const index = document.getElementById("patientSelect").value;
    if (!index || !patients[index]) return alert("Sélectionner un patient valide.");

    const zones = [...document.querySelectorAll("#zones-container .zone")].map(zone => {
        const inputs = zone.querySelectorAll("input, textarea, select");
        return {
            type: inputs[0].value,
            spot: inputs[1].value,
            pulse: inputs[2].value,
            fluence: inputs[3].value,
            tirs: inputs[4].value,
            prix: Number(inputs[5].value || 0),
            remarque: inputs[6].value,
            photo: inputs[7].value
        };
    });

    if (!patients[index].seances) patients[index].seances = [];
    patients[index].seances.push({
        date: new Date().toISOString(),
        zones
    });

    savePatients();
    alert("Séance enregistrée !");
    this.reset();
    document.getElementById("zones-container").innerHTML = "";
});


// Gestion corrigée de la soumission des séances

document.getElementById("form-seance").addEventListener("submit", function(e) {
    e.preventDefault();
    const select = document.getElementById("patientSelect");
    const patientIndex = select.value;
    if (!patientIndex || !patients[patientIndex]) {
        alert("Veuillez sélectionner un patient.");
        return;
    }

    const zones = [...document.querySelectorAll("#zones-container .zone")].map(zone => {
        const inputs = zone.querySelectorAll("input, textarea, select");
        return {
            type: inputs[0].value,
            spot: inputs[1].value,
            pulse: inputs[2].value,
            fluence: inputs[3].value,
            tirs: inputs[4].value,
            prix: Number(inputs[5].value || 0),
            remarque: inputs[6].value,
            photo: inputs[7].value
        };
    });

    if (!patients[patientIndex].seances) patients[patientIndex].seances = [];
    patients[patientIndex].seances.push({
        date: new Date().toISOString().split("T")[0],
        zones
    });

    savePatients();
    this.reset();
    document.getElementById("zones-container").innerHTML = "";
    remplirPatientsSelect();
    voirDossier(patientIndex); // Afficher directement les séances
});


// Gestion corrigée des séances

document.getElementById("form-seance").addEventListener("submit", function(e) {
    e.preventDefault();
    const index = document.getElementById("patientSelect").value;
    if (!index || !patients[index]) return alert("Sélectionner un patient valide.");

    const zones = [...document.querySelectorAll("#zones-container .zone")].map(zone => {
        const inputs = zone.querySelectorAll("input, textarea, select");
        return {
            type: inputs[0].value,
            spot: inputs[1].value,
            pulse: inputs[2].value,
            fluence: inputs[3].value,
            tirs: inputs[4].value,
            photo: inputs[5].value,
            remarque: inputs[6].value
        };
    });

    if (!patients[index].seances) patients[index].seances = [];
    patients[index].seances.push({
        date: new Date().toISOString().split("T")[0],
        zones
    });

    savePatients();
    this.reset();
    document.getElementById("zones-container").innerHTML = "";
    remplirPatientsSelect();
    voirDossier(index);
});

window.addEventListener('DOMContentLoaded', () => {
    afficherPatients();
    remplirPatientsSelect();
    showSection("accueil");
});


// Ajouter la modification de séance dans le dossier
function afficherDossierPatient(index) {
    selectedPatientIndex = index;
    const patient = patients[index];
    const container = document.getElementById("seances-container");
    if (!container) return;

    let typesDisponibles = [...new Set((patient.seances || []).map(s => s.type))];

    container.innerHTML = `
        <h2>Dossier de ${patient.prenom} ${patient.nom}</h2>
        <label for="filtre-type">Filtrer par type de traitement :</label>
        <select id="filtre-type">
            <option value="">Tous</option>
            ${typesDisponibles.map(t => `<option value="${t}">${t}</option>`).join('')}
        </select>
        <ul id="liste-seances"></ul>
    `;

    const selectFiltre = document.getElementById("filtre-type");
    selectFiltre.addEventListener("change", () => {
        filtrerSeancesParType(patient, selectFiltre.value);
    });

    filtrerSeancesParType(patient, "");
}
function filtrerSeancesParType(patient, type) {
    const liste = document.getElementById("liste-seances");
    if (!liste) return;
    liste.innerHTML = "";

    let seancesFiltrees = (patient.seances || []).filter(s => !type || s.type === type);
    seancesFiltrees.sort((a, b) => new Date(b.date) - new Date(a.date));

    seancesFiltrees.forEach((seance, idx) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <strong>Date :</strong> ${seance.date}<br/>
            <strong>Type :</strong> ${seance.type}<br/>
            <strong>Zones :</strong> ${seance.zones.join(", ")}<br/>
            <strong>Prix :</strong> ${seance.prix} €<br/>
            <button onclick="modifierSeance(${selectedPatientIndex}, '${seance.date}', '${seance.type}')">✏️ Modifier</button>
        `;
        liste.appendChild(li);
    });
}


function filtrerSeancesParType(patient, type) {
    const liste = document.getElementById("liste-seances");
    if (!liste) return;
    liste.innerHTML = "";

    let seancesFiltrees = (patient.seances || []).filter(s => !type || s.type === type);
    seancesFiltrees.sort((a, b) => new Date(b.date) - new Date(a.date));

    seancesFiltrees.forEach((seance, idx) => {
        const li = document.createElement("li");
        li.innerHTML = `
            <strong>Date :</strong> ${seance.date}<br/>
            <strong>Type :</strong> ${seance.type}<br/>
            <strong>Zones :</strong> ${seance.zones.join(", ")}<br/>
            <strong>Prix :</strong> ${seance.prix} €<br/>
            <button onclick="modifierSeance(${selectedPatientIndex}, '${seance.date}', '${seance.type}')">✏️ Modifier</button>
        `;
        liste.appendChild(li);
    });
}

    showSection("dossier");


function modifierSeance(patientIndex, seanceIndex) {
    const patient = patients[patientIndex];
    const seance = patient.seances[seanceIndex];

    document.getElementById("seance-patient-nom").value = patient.nom;
    document.getElementById("seance-patient-prenom").value = patient.prenom;
    document.getElementById("seance-date").value = seance.date;

    const container = document.getElementById("zones-container");
    container.innerHTML = "";

    seance.zones.forEach(zone => {
        const div = document.createElement("div");
        div.className = "zone";
        div.innerHTML = `
            <input type="text" name="zone[]" value="${zone.nom}" required />
            <input type="text" name="description[]" value="${zone.description || ''}" />
        `;
        container.appendChild(div);
    });

    // Lors de l'enregistrement, remplacer au lieu d'ajouter
    document.getElementById("form-seance").onsubmit = function(e) {
        e.preventDefault();
        const zones = Array.from(document.querySelectorAll("#zones-container .zone")).map(z => ({
            nom: z.querySelector("input[name='zone[]']").value,
            description: z.querySelector("input[name='description[]']").value
        }));
        const date = document.getElementById("seance-date").value;

        patient.seances[seanceIndex] = { date, zones };
        savePatients();
        alert("Séance modifiée !");
        this.reset();
        showSection("accueil");
    };
}

function afficherStatistiques() {
    let total = 0;
    patients.forEach(p => {
        if (p.seances && p.seances.length > 0) {
            p.seances.forEach(s => {
                total += s.prix || 0;
            });
        }
    });

    const statsSection = document.getElementById("stats");
    statsSection.innerHTML = `
        <h2>Statistiques</h2>
        <p>Total encaissé : <strong>${total.toFixed(2)} €</strong></p>
    `;
}

document.querySelector('[data-section="stats"]')?.addEventListener("click", afficherStatistiques);


function afficherStatistiques() {
    const totalPatients = patients.length;
    let totalSeances = 0;
    let totalMontant = 0;

    patients.forEach(patient => {
        if (patient.seances && Array.isArray(patient.seances)) {
            totalSeances += patient.seances.length;
            totalMontant += patient.seances.reduce((sum, seance) => {
                return sum + (parseFloat(seance.prix) || 0);
            }, 0);
        }
    });

    document.getElementById("total-patients").textContent = totalPatients;
    document.getElementById("total-seances").textContent = totalSeances;
    document.getElementById("total-montant").textContent = totalMontant.toFixed(2) + " €";
}

// Appeler afficherStatistiques() lors du clic sur l’onglet Statistiques
document.querySelector('a[data-section="stats"]').addEventListener("click", afficherStatistiques);
function afficherStatistiques() {
    const totalPatients = patients.length;
    let totalSeances = 0;
    let totalMontant = 0;

    patients.forEach(patient => {
        if (patient.seances && Array.isArray(patient.seances)) {
            totalSeances += patient.seances.length;
            totalMontant += patient.seances.reduce((sum, seance) => {
                return sum + (parseFloat(seance.prix) || 0);
            }, 0);
        }
    });

    document.getElementById("total-patients").textContent = totalPatients;
    document.getElementById("total-seances").textContent = totalSeances;
    document.getElementById("total-montant").textContent = totalMontant.toFixed(2) + " €";
}

document.querySelector('a[data-section="stats"]').addEventListener("click", afficherStatistiques);
document.querySelectorAll('.sidebar nav a').forEach(link => {
    link.addEventListener('click', function (e) {
        const sectionId = this.getAttribute('data-section');
        if (sectionId === 'stats') {
            afficherStatistiques(); // ⚠️ Ajout : on appelle bien la fonction ici
        }
    });
});
function afficherStatistiques() {
    const totalPatients = patients.length;
    let totalSeances = 0;
    let totalMontant = 0;

    patients.forEach(patient => {
        if (Array.isArray(patient.seances)) {
            totalSeances += patient.seances.length;
            patient.seances.forEach(seance => {
                totalMontant += parseFloat(seance.prix || 0);
            });
        }
    });

    document.getElementById("total-patients").textContent = totalPatients;
    document.getElementById("total-seances").textContent = totalSeances;
    document.getElementById("total-montant").textContent = totalMontant.toFixed(2) + " €";
}
document.querySelector('a[data-section="stats"]').addEventListener("click", afficherStatistiques);
function afficherStatistiques() {
    const totalPatients = patients.length;
    let totalSeances = 0;
    let totalMontant = 0;

    patients.forEach(patient => {
        if (Array.isArray(patient.seances)) {
            totalSeances += patient.seances.length;
            patient.seances.forEach(seance => {
                totalMontant += parseFloat(seance.prix || 0);
            });
        }
    });

    document.getElementById("total-patients").textContent = totalPatients;
    document.getElementById("total-seances").textContent = totalSeances;
    document.getElementById("total-montant").textContent = totalMontant.toFixed(2) + " €";
}

// Activer la fonction quand on clique sur l'onglet "Statistiques"
document.querySelectorAll('.sidebar nav a').forEach(link => {
    link.addEventListener('click', function (e) {
        const sectionId = this.getAttribute('data-section');
        if (sectionId === 'stats') {
            afficherStatistiques();
        }
    });
});
