const bouton = document.getElementById("btnajout");
const input = document.getElementById("ajout");
const liste = document.getElementById("liste");
const inputInfo = document.getElementById("info");
const stats = document.getElementById("stats");
const interfaceDiv = document.getElementById("interface");
const btnRegister = document.getElementById("register");
const btnLogin = document.getElementById("login");
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const btnLogout = document.getElementById("logout");
const lastAddedText = document.getElementById("lastAdded");
const lastDeletedText = document.getElementById("lastDeleted");
const searchInput = document.getElementById("search");
const btnSearch = document.getElementById("btnSearch");

let searchValue = "";
let currentUser = JSON.parse(localStorage.getItem("currentUser"));
let lastUser = JSON.parse(localStorage.getItem("lastUser"));
let taches = JSON.parse(localStorage.getItem("taches")) || [];

if (lastUser) {
    emailInput.value = lastUser.email;
    usernameInput.value = lastUser.username;
}

if (currentUser) {
    interfaceDiv.style.display = "none";
    document.getElementById("block").style.display = "block";
    document.getElementById("welcome").textContent = "Bienvenue " + currentUser.username;
    afficherTaches();
    lastAddedText.textContent = localStorage.getItem("lastAdded") || "";
    lastDeletedText.textContent = localStorage.getItem("lastDeleted") || "";
} else {
    interfaceDiv.style.display = "block";
    document.getElementById("block").style.display = "none";
}

btnRegister.addEventListener("click", () => {
    let username = usernameInput.value;
    let email = emailInput.value;
    let password = passwordInput.value;

    if (!username || !email || !password) {
        alert("Remplissez tous les champs !!!");
        return;
    }

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (users.find(u => u.email === email)) {
        alert("Email déjà utilisé");
        return;
    }

    users.push({ username, email, password });
    localStorage.setItem("users", JSON.stringify(users));

    alert("Inscription réussie !!!");
});

btnLogin.addEventListener("click", () => {
    let email = emailInput.value;
    let password = passwordInput.value;

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        alert("Erreur login");
        return;
    }

    localStorage.setItem("currentUser", JSON.stringify(user));
    localStorage.setItem("lastUser", JSON.stringify(user));
    location.reload();
});

btnLogout.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    location.reload();
});

bouton.addEventListener("click", () => {
    if (!currentUser) {
        alert("Connectez-vous !");
        return;
    }

    const texte = input.value;

    if (!texte) return;

    const tache = {
        id: Date.now(),
        nom: texte,
        info: inputInfo.value,
        statut: "non faite",
        date: new Date().toLocaleDateString(),
        user: currentUser.email
    };

    taches.push(tache);
    let message = "Dernière tâche ajoutée : " + tache.nom;
    lastAddedText.textContent = message;
    localStorage.setItem("lastAdded", message);
    sauvegarder();
    afficherTaches();

    input.value = "";
    inputInfo.value = "";
});

function afficherTaches() {
    liste.innerHTML = "";

    const tachesUser = taches.filter(t => {
    return t.user === currentUser.email &&
    (
        t.nom.toLowerCase().includes(searchValue) || t.info.toLowerCase().includes(searchValue) || t.statut.toLowerCase().includes(searchValue)
    );
});

        const tachesTriees = [...tachesUser].sort((a, b) => {
        const aUrgent = (a.nom + a.info).toLowerCase().includes("urgent");
        const bUrgent = (b.nom + b.info).toLowerCase().includes("urgent");
        return bUrgent - aUrgent;
    });

    tachesTriees.forEach(tache => {
        const li = document.createElement("li");

        if ((tache.nom + tache.info).toLowerCase().includes("urgent")) {
            li.style.color = "red";
            li.style.fontWeight = "bold";
        }

        li.innerHTML = `
            ${tache.nom} | ${tache.info} | ${tache.statut} | ${tache.date}
            <div>
                <button onclick="modifierContenu('${tache.id}')">
                    <i class="fa-solid fa-pen-to-square"></i>
                </button>
                <button onclick="modifier('${tache.id}')">
                    <i class="fa-solid fa-arrows-rotate"></i>
                </button>
                <button onclick="supprimer('${tache.id}')">
                    <i class="fa-solid fa-delete-left"></i>
                </button>
            </div>
        `;

        liste.appendChild(li);
    });

    afficherStats(tachesUser);
}

function afficherStats(tachesUser) {
    const total = tachesUser.length;
    const faites = tachesUser.filter(t => t.statut === "faite").length;

    stats.textContent = `Total: ${total} | Faites: ${faites} | Restantes: ${total - faites}`;
}

function sauvegarder() {
    localStorage.setItem("taches", JSON.stringify(taches));
}

function modifierContenu(id) {
    let tache = taches.find(t => t.id == id);

    let newNom = prompt("Nom :", tache.nom);
    let newInfo = prompt("Info :", tache.info);

    if (newNom !== null) tache.nom = newNom;
    if (newInfo !== null) tache.info = newInfo;

    sauvegarder();
    afficherTaches();
}

function modifier(id) {
    let tache = taches.find(t => t.id == id);

    tache.statut = tache.statut === "faite" ? "non faite" : "faite";

    sauvegarder();
    afficherTaches();
}

function supprimer(id) {
    let tache = taches.find(t => t.id == id);

    let message = "Dernière tâche supprimée : " + tache.nom;
    lastDeletedText.textContent = message;
    localStorage.setItem("lastDeleted_" + currentUser.email, message);

    taches = taches.filter(t => t.id != id);

    sauvegarder();
    afficherTaches();
}

const darkBtn = document.getElementById("darkMode");

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
}

darkBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    let isDark = document.body.classList.contains("dark");
    localStorage.setItem("darkMode", isDark);
});

btnSearch.addEventListener("click", () => {
    searchValue = searchInput.value.toLowerCase();
    afficherTaches();
});