/* ============================== */
/* 01. NAVIGATION ENTRE LES PAGES */
/* ============================== */

// Récupère toutes les sections principales du portfolio.
const pages = [...document.querySelectorAll(".page-section")];
// Récupère tous les boutons qui permettent de changer de section.
const pageLinks = [...document.querySelectorAll("[data-page-link]")];

// Affiche une page et met à jour l'onglet actif.
function showPage(pageName) {
  // Vérifie que la page demandée existe avant de modifier l'affichage.
  const target = document.getElementById(`page-${pageName}`);
  if (!target) return;

  // Affiche uniquement la section choisie.
  pages.forEach((page) => {
    const isActive = page === target;
    page.hidden = !isActive;
    page.classList.toggle("active", isActive);
  });

  // Met à jour l'apparence et l'état accessible des onglets.
  pageLinks.forEach((link) => {
    const isActive = link.dataset.pageLink === pageName;
    link.classList.toggle("active", isActive);
    if (link.hasAttribute("role") && link.getAttribute("role") === "tab") {
      link.setAttribute("aria-selected", String(isActive));
      link.tabIndex = isActive ? 0 : -1;
    }
  });

  // Place la page en haut sans recharger le site.
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Connecte tous les boutons de navigation à la même fonction.
pageLinks.forEach((link) => {
  link.addEventListener("click", () => showPage(link.dataset.pageLink));
});

// Permet de passer d'un onglet à l'autre avec les flèches du clavier.
document.querySelectorAll(".nav-tab").forEach((tab, index, tabs) => {
  tab.addEventListener("keydown", (event) => {
    // Ne réagit qu'aux touches fléchées gauche et droite.
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    // Calcule l'onglet suivant en bouclant au début ou à la fin.
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextTab = tabs[(index + direction + tabs.length) % tabs.length];
    nextTab.focus();
    nextTab.click();
  });
});

// Affiche automatiquement l'année actuelle dans le pied de page.
document.getElementById("current-year").textContent = new Date().getFullYear();

/* ============================== */
/* 02. TERMINAL INTERACTIF        */
/* ============================== */

// Récupère les éléments du terminal.
const terminalForm = document.getElementById("terminal-form");
const terminalInput = document.getElementById("terminal-input");
const terminalOutput = document.getElementById("terminal-output");
const inputHint = document.getElementById("input-hint");

// Définit les commandes et les noms de pages reconnus par le terminal.
const commandNames = ["help", "whoami", "interests", "projects", "experience", "skills", "contact", "clear", "window", "gotowindow"];
const pageAliases = {
  "profile": "profile",
  "profile.html": "profile",
  "open_profile.html": "profile",
  "projects": "projects",
  "projects.html": "projects",
  "open_projects.html": "projects",
  "experience": "experience",
  "experience.html": "experience",
  "open_experience.html": "experience",
  "skills": "skills",
  "skills.json": "skills",
  "open_skills.html": "skills",
  "contact": "contact",
  "contact.txt": "contact",
  "open_contact.html": "contact"
};

// Ajoute une ligne de texte au terminal sans interpréter de HTML.
function addTerminalText(text, className = "terminal-result") {
  // Crée un paragraphe pour la ligne de texte.
  const line = document.createElement("p");
  line.className = className;
  line.textContent = text;
  terminalOutput.appendChild(line);
  // Fait défiler l'écran vers le contenu le plus récent.
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

// Ajoute une ligne de résultat avec plusieurs éléments séparés.
function addTerminalLines(lines) {
  // Crée un conteneur pour les lignes de résultat.
  const result = document.createElement("div");
  result.className = "terminal-result";
  // Ajoute chaque ligne comme texte brut pour éviter les injections HTML.
  lines.forEach((text) => {
    const line = document.createElement("span");
    line.className = "result-line";
    line.textContent = text;
    result.appendChild(line);
  });
  terminalOutput.appendChild(result);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

// Ajoute un bouton qui ouvre une section du portfolio.
function addTerminalAction(label, pageName) {
  // Crée un bouton accessible pour naviguer vers la section demandée.
  const button = document.createElement("button");
  button.type = "button";
  button.className = "terminal-action";
  button.textContent = label;
  button.addEventListener("click", () => showPage(pageName));
  terminalOutput.appendChild(button);
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

// Affiche le prompt complet avec ses couleurs.
function addCommandPrompt(command) {
  // Crée une ligne qui représente la commande saisie.
  const line = document.createElement("p");
  line.className = "terminal-line";
  // Ajoute les différentes parties du prompt avec leurs couleurs.
  const user = document.createElement("span");
  user.className = "user-name";
  user.textContent = "christian";
  const host = document.createElement("span");
  host.className = "host-name";
  host.textContent = "@portfolio";
  const commandText = document.createTextNode(`:~$ ${command}`);
  line.append(user, host, commandText);
  terminalOutput.appendChild(line);
}

// Calcule la distance entre deux mots pour suggérer une commande proche.
function levenshtein(a, b) {
  // Prépare la première ligne de la matrice de comparaison.
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  // Remplit la première colonne de la matrice.
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  // Calcule le coût des insertions, suppressions et remplacements.
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      const cost = a[j - 1] === b[i - 1] ? 0 : 1;
      matrix[i][j] = Math.min(matrix[i - 1][j] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j - 1] + cost);
    }
  }
  return matrix[b.length][a.length];
}

// Cherche une commande connue qui ressemble à la saisie.
function suggestCommand(input) {
  // Ignore les propositions trop longues ou vides.
  if (!input || input.length > 18) return null;
  // Trie les commandes selon leur distance avec le texte saisi.
  const ranked = commandNames.map((name) => ({ name, distance: levenshtein(input, name) })).sort((a, b) => a.distance - b.distance);
  // Ne propose un résultat que s'il est suffisamment proche.
  return ranked[0] && ranked[0].distance <= Math.max(1, Math.floor(input.length / 3)) ? ranked[0].name : null;
}

// Ouvre une page à partir d'un alias ou d'un nom de fichier.
function openTerminalPage(fileName) {
  // Normalise le nom saisi pour accepter les majuscules.
  const normalized = fileName.toLowerCase();
  const pageName = pageAliases[normalized];
  // Affiche une erreur si le nom ne correspond à aucune page.
  if (!pageName) {
    addTerminalText(`bash: fichier "${fileName}" introuvable.`);
    addTerminalText("Utilisez help pour voir les noms de pages disponibles.");
    return;
  }
  // Change de section sans recharger le portfolio.
  showPage(pageName);
  addTerminalText(`Ouverture de ${fileName}...`);
}

// Exécute une commande saisie dans le terminal.
function runCommand(rawCommand) {
  // Nettoie les espaces et sépare la commande de ses paramètres.
  const input = rawCommand.trim();
  if (!input) return;
  const parts = input.split(/\s+/);
  const command = parts[0].toLowerCase();
  const argument = parts.slice(1).join(" ");

  // Affiche la commande saisie avant son résultat.
  addCommandPrompt(input);

  // Traite la commande d'aide.
  if (command === "help") {
    addTerminalText("Commandes disponibles :", "terminal-help-heading");
    // Présente chaque commande et sa définition dans deux colonnes séparées.
    const helpCommands = [
      ["help", "Afficher cette aide"],
      ["whoami", "Présenter mon profil"],
      ["interests", "Afficher mes centres d'intérêt"],
      ["projects", "Résumer mes projets"],
      ["experience", "Résumer mes expériences"],
      ["skills", "Afficher mes compétences"],
      ["contact", "Afficher mes coordonnées"],
      ["clear", "Effacer le terminal"],
      ["window <fichier>", "Ouvrir un onglet"],
      ["gotowindow <fichier>", "Alias de window"]
    ];
    const helpList = document.createElement("div");
    helpList.className = "terminal-help-list";
    helpCommands.forEach(([name, description]) => {
      const row = document.createElement("div");
      row.className = "terminal-help-row";
      const commandName = document.createElement("code");
      commandName.className = "terminal-help-command";
      commandName.textContent = name;
      const commandDescription = document.createElement("span");
      commandDescription.className = "terminal-help-description";
      commandDescription.textContent = description;
      row.append(commandName, commandDescription);
      helpList.appendChild(row);
    });
    terminalOutput.appendChild(helpList);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
    addTerminalText("Exemple : window open_projects.html");
    return;
  }

  // Traite la commande qui présente le profil.
  if (command === "whoami") {
    addTerminalLines(["Christian Bauer", "Passionné par l'informatique, la programmation et les technologies.", "J'aime apprendre en expérimentant et en créant des projets."]);
    addTerminalAction("En savoir plus sur mon profil →", "profile");
    return;
  }

  // Traite la commande qui présente les centres d'intérêt.
  if (command === "interests") {
    addTerminalLines(["> Développement logiciel et programmation", "> Électronique et composants matériels", "> Intelligence artificielle", "> Jeux vidéo et théâtre"]);
    addTerminalAction("Découvrir mon parcours →", "experience");
    return;
  }

  // Traite la commande qui résume les projets.
  if (command === "projects") {
    addTerminalLines(["Tables Vivantes Sauvages — petit projet web", "Arduino — affichage de texte sur écran LCD"]);
    addTerminalAction("Voir mes projets →", "projects");
    return;
  }

  // Traite la commande qui résume les expériences.
  if (command === "experience") {
    addTerminalLines(["EPFL — programmation avec micro:bit", "ETML — électronique et caméléon à LED", "CortexIA — découverte de la reconnaissance d'images par IA"]);
    addTerminalAction("Voir mes expériences →", "experience");
    return;
  }

  // Traite la commande qui résume les compétences.
  if (command === "skills") {
    addTerminalLines(["Programmation et création web", "Électronique, Arduino et matériel", "Découverte de l'intelligence artificielle", "Français, allemand, anglais et notions d'italien"]);
    addTerminalAction("Voir mes compétences →", "skills");
    return;
  }

  // Traite la commande qui affiche les coordonnées.
  if (command === "contact") {
    addTerminalLines(["E-mail : christian.bauer870@gmail.com", "GitHub : github.com/Chrisyd1029"]);
    addTerminalAction("Ouvrir la page contact →", "contact");
    return;
  }

  // Efface le contenu du terminal sans toucher aux autres pages.
  if (command === "clear") {
    terminalOutput.replaceChildren();
    return;
  }

  // Ouvre un onglet avec window ou son alias gotowindow.
  if (command === "window" || command === "gotowindow") {
    if (!argument) {
      addTerminalText("Utilisation : window <fichier>");
      addTerminalText("Exemple : window open_projects.html");
      return;
    }
    openTerminalPage(argument);
    return;
  }

  // Suggère une commande proche lorsque la saisie est inconnue.
  const suggestion = suggestCommand(command);
  if (suggestion) {
    addTerminalText(`bash: la commande "${command}" n'existe pas, voulez-vous dire "${suggestion}" ?`);
  } else {
    addTerminalText(`bash: commande "${command}" inconnue. Tapez "help" pour afficher les commandes.`);
  }
}

// Exécute la commande lorsque l'utilisateur valide le formulaire.
terminalForm.addEventListener("submit", (event) => {
  // Empêche le navigateur de recharger la page.
  event.preventDefault();
  const command = terminalInput.value;
  // Exécute la commande et vide le champ de saisie.
  runCommand(command);
  terminalInput.value = "";
  inputHint.classList.remove("hidden");
  terminalInput.focus();
});

// Masque la suggestion dès que l'utilisateur commence à écrire.
terminalInput.addEventListener("input", () => {
  inputHint.classList.toggle("hidden", terminalInput.value.length > 0);
});

// Permet de cliquer sur la suggestion pour remplir la commande help.
inputHint.addEventListener("click", () => {
  terminalInput.value = "help";
  inputHint.classList.add("hidden");
  terminalInput.focus();
});

// ==============================
// 03. ANIMATION DES CARACTÈRES
// ==============================

// Récupère le canevas décoratif et son contexte de dessin.
const rainCanvas = document.getElementById("code-rain");
const rainContext = rainCanvas.getContext("2d");

// Définit les symboles de programmation autorisés dans le fond.
const symbols = ["{", "}", "[", "]", "<", ">", "/", "\\", ";", ":", "(", ")", "=", "+", "&&", "||", "#"];
// Stocke les caractères animés.
let rainParticles = [];
// Garde en mémoire l'état de l'animation.
let animationFrame = null;
// Désactive l'animation si le visiteur préfère réduire les mouvements.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Crée une couleur entre le bleu et le violet selon la position du caractère.
function symbolColor(position) {
  // Interpole les composantes rouge, verte et bleue.
  const mix = Math.max(0, Math.min(1, position));
  const red = Math.round(58 + (139 - 58) * mix);
  const green = Math.round(119 + (105 - 119) * mix);
  const blue = Math.round(255 + (235 - 255) * mix);
  return `rgb(${red}, ${green}, ${blue})`;
}

// Ajuste la taille du canevas et prépare ses caractères.
function resizeRain() {
  // Utilise la taille de la fenêtre pour couvrir tout l'écran.
  const width = window.innerWidth;
  const height = window.innerHeight;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  rainCanvas.width = Math.floor(width * pixelRatio);
  rainCanvas.height = Math.floor(height * pixelRatio);
  rainCanvas.style.width = `${width}px`;
  rainCanvas.style.height = `${height}px`;
  rainContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  // Ajuste la densité pour éviter de surcharger les petits écrans.
  const count = Math.max(18, Math.min(58, Math.floor((width * height) / 26000)));
  rainParticles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    symbol: symbols[Math.floor(Math.random() * symbols.length)],
    size: Math.random() < 0.13 ? 23 + Math.random() * 12 : 11 + Math.random() * 7,
    speed: .12 + Math.random() * .42,
    drift: (Math.random() - .5) * .12,
    angle: (Math.random() - .5) * .52,
    tint: Math.random()
  }));
}

// Vérifie si une position se trouve derrière une carte ou un panneau opaque.
function isOverContent(x, y) {
  // Recherche les panneaux qui recouvrent réellement le point.
  const protectedElements = document.querySelectorAll(".terminal-window, .project-card, .skill-card, .contact-card, .note-panel, .soft-skills, .timeline-marker, .timeline-content, .site-header, .site-footer");
  for (const element of protectedElements) {
    const rect = element.getBoundingClientRect();
    if (x >= rect.left - 5 && x <= rect.right + 5 && y >= rect.top - 5 && y <= rect.bottom + 5) return true;
  }
  return false;
}

// Dessine une image de l'animation.
function drawRain() {
  // Efface l'image précédente.
  rainContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  // Peint un voile bleu-violet qui sert de couche décorative.
  const backgroundGradient = rainContext.createLinearGradient(0, 0, window.innerWidth, window.innerHeight);
  backgroundGradient.addColorStop(0, "#1b2b49");
  backgroundGradient.addColorStop(0.52, "#292642");
  backgroundGradient.addColorStop(1, "#382747");
  rainContext.fillStyle = backgroundGradient;
  rainContext.fillRect(0, 0, window.innerWidth, window.innerHeight);
  // Configure une police monospace pour les symboles.
  rainContext.textAlign = "center";
  rainContext.textBaseline = "middle";
  // Dessine et déplace chaque caractère.
  rainParticles.forEach((particle) => {
    if (!isOverContent(particle.x, particle.y)) {
      rainContext.save();
      rainContext.translate(particle.x, particle.y);
      rainContext.rotate(particle.angle);
      // Dessine les symboles en bleu nuit pour qu'ils ressortent du dégradé.
      rainContext.globalCompositeOperation = "source-over";
      rainContext.font = `${particle.size}px "JetBrains Mono", monospace`;
      rainContext.fillStyle = "#080d1b";
      rainContext.fillText(particle.symbol, 0, 0);
      rainContext.restore();
    }
    particle.x += particle.drift;
    particle.y += particle.speed;
    if (particle.y > window.innerHeight + 35) {
      particle.y = -35;
      particle.x = Math.random() * window.innerWidth;
    }
    if (particle.x < -35) particle.x = window.innerWidth + 35;
    if (particle.x > window.innerWidth + 35) particle.x = -35;
  });
  // Demande le dessin de l'image suivante.
  animationFrame = window.requestAnimationFrame(drawRain);
}

// Démarre l'animation si les préférences du visiteur l'autorisent.
function startRain() {
  if (reducedMotion || animationFrame !== null || document.hidden) return;
  animationFrame = window.requestAnimationFrame(drawRain);
}

// Arrête l'animation pour économiser les ressources.
function stopRain() {
  if (animationFrame !== null) {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
}

// Prépare le canevas lorsque la fenêtre change de taille.
window.addEventListener("resize", () => {
  resizeRain();
});

// Met en pause le décor lorsque l'onglet du navigateur n'est plus visible.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopRain();
  else startRain();
});

// Prépare puis lance l'animation de fond.
resizeRain();
startRain();
