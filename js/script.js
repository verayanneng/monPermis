function launchConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;

  const parent = canvas.parentElement;
  const resize = () => {
    canvas.width = parent.clientWidth;
    canvas.height = parent.clientHeight;
  };
  resize();
  window.addEventListener("resize", resize);

  const ctx = canvas.getContext("2d");
  const colors = ["#2e9e3f", "#f5cb42", "#3b6fd4", "#f0aeb4", "#c3cce8"];
  const pieceCount = 120;
  const pieces = [];

  for (let i = 0; i < pieceCount; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height,
      size: 4 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: 2 + Math.random() * 3,
      speedX: (Math.random() - 0.5) * 2,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
    });
  }

  let frame = 0;
  const maxFrames = 240; // ~4 secondes à 60fps

  function draw() {
    frame++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces.forEach((p) => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.rotation += p.rotationSpeed;

      if (p.y > canvas.height) {
        p.y = -10;
        p.x = Math.random() * canvas.width;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.5);
      ctx.restore();
    });

    if (frame < maxFrames) {
      requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      window.removeEventListener("resize", resize);
    }
  }

  requestAnimationFrame(draw);
}

document.addEventListener("DOMContentLoaded", () => {

  // --- Onglets Grand public / Auto-écoles / ... (page d'accueil) ---
  const tabButtons = document.querySelectorAll(".tab-list button");
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  // --- Accordéons des gros boutons (page permis.html) ---
  const bigButtons = document.querySelectorAll(".big-btn[data-panel]");
  bigButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = document.getElementById(btn.dataset.panel);
      if (!panel) return;
      const isOpen = panel.classList.contains("open");
      document.querySelectorAll(".sub-panel.open").forEach((p) => p.classList.remove("open"));
      if (!isOpen) panel.classList.add("open");
    });
  });

  // --- Afficher / masquer le mot de passe (login.html) ---
  const showPassword = document.getElementById("show-password");
  const passwordField = document.getElementById("password");
  if (showPassword && passwordField) {
    showPassword.addEventListener("change", () => {
      passwordField.type = showPassword.checked ? "text" : "password";
    });
  }

  // --- Connexion (login.html) ---
  // Site fictif / projet scolaire : il n'y a pas de vrai serveur ni de base
  // de données. L'e-mail et le mot de passe ne sont jamais envoyés ni
  // enregistrés nulle part ; on simule simplement une connexion réussie
  // dès que le formulaire est valide, et on crée un identifiant de
  // session fictif stocké uniquement dans le navigateur (sessionStorage).
  const loginForm = document.getElementById("login-form");
  const successAlert = document.getElementById("success-alert");
  const errorAlert = document.getElementById("error-alert");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      if (!loginForm.checkValidity()) {
        if (successAlert) successAlert.hidden = true;
        loginForm.reportValidity();
        return;
      }

      // Simulation : toute saisie valide est acceptée (pas de vraie vérification)
      if (successAlert) successAlert.hidden = false;
      if (errorAlert) errorAlert.hidden = true;

      const fakeSessionId = "demo-" + Math.random().toString(36).slice(2);
      sessionStorage.setItem("monpermis_sessionId", fakeSessionId);

      const params = new URLSearchParams(window.location.search);
      const next = params.get("next");

      setTimeout(() => {
        if (next === "points") {
          window.location.href = "points.html";
        } else if (next === "essai") {
          window.location.href = "essai.html";
        }
        // Sans paramètre "next", on reste sur la page avec le message de succès.
      }, 600);
    });
  }

  // --- Page solde de points (points.html) ---
  // Simulation locale : un nombre de points fictif est généré à partir de
  // l'identifiant de session, sans appel réseau.
  const pointsLoading = document.getElementById("points-loading");
  const pointsCard = document.getElementById("points-card");
  const pointsNumber = document.getElementById("points-number");
  const pointsErrorEl = document.getElementById("points-error");

  if (pointsLoading) {
    const sessionId = sessionStorage.getItem("monpermis_sessionId");

    if (!sessionId) {
      pointsLoading.hidden = true;
      if (pointsErrorEl) pointsErrorEl.hidden = false;
    } else {
      setTimeout(() => {
        pointsLoading.hidden = true;
        const fakePoints = 6; // valeur fictive, à adapter si besoin
        if (pointsNumber) pointsNumber.textContent = fakePoints;
        if (pointsCard) pointsCard.hidden = false;
      }, 500);
    }
  }

  // --- Page résultat du permis (resultat.html) ---
  // Simulation locale : le résultat ("valide" ou "echec") est tiré au
  // hasard, sans appel réseau.
  const resultatLoading = document.getElementById("resultat-loading");
  const resultatValide = document.getElementById("resultat-valide");
  const resultatEchec = document.getElementById("resultat-echec");
  const resultatErrorEl = document.getElementById("resultat-error");

  if (resultatLoading) {
    const sessionId = sessionStorage.getItem("monpermis_sessionId");

    if (!sessionId) {
      resultatLoading.hidden = true;
      if (resultatErrorEl) resultatErrorEl.hidden = false;
    } else {
      setTimeout(() => {
        resultatLoading.hidden = true;
        const resultat = Math.random() < 0.5 ? "valide" : "echec"; // fictif
        if (resultat === "valide") {
          if (resultatValide) resultatValide.hidden = false;
          launchConfetti();
        } else {
          if (resultatEchec) resultatEchec.hidden = false;
        }
      }, 500);
    }
  }

  // --- Page service indisponible (indisponible.html) ---
  const serviceErrorDetail = document.getElementById("service-error-detail");
  if (serviceErrorDetail) {
    const params = new URLSearchParams(window.location.search);
    const service = params.get("service");
    if (service) {
      serviceErrorDetail.textContent = `La démarche « ${service} » n'est pas encore disponible. Merci de réessayer ultérieurement.`;
    }
  }

  // --- Bulle d'aide ---
  const helpBubble = document.querySelector(".help-bubble");
  if (helpBubble) {
    helpBubble.addEventListener("click", () => {
      alert("Assistant d'aide — Contactez le service client.");
    });
  }
});