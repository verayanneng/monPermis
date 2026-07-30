// --- Animation de confettis (canvas, sans librairie externe) ---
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
  // Le mot de passe et l'e-mail ne sont envoyés que pour vérifier que le
  // formulaire est bien rempli ; le serveur ne les enregistre jamais
  // (voir server.js). Seul un identifiant de session anonyme est créé.
  const loginForm = document.getElementById("login-form");
  const successAlert = document.getElementById("success-alert");
  const errorAlert = document.getElementById("error-alert");

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (!loginForm.checkValidity()) {
        if (successAlert) successAlert.hidden = true;
        loginForm.reportValidity();
        return;
      }

      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;

      try {
        const response = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();

        if (!data.success) {
          if (errorAlert) errorAlert.hidden = false;
          if (successAlert) successAlert.hidden = true;
          return;
        }

        if (successAlert) successAlert.hidden = false;
        if (errorAlert) errorAlert.hidden = true;

        sessionStorage.setItem("monpermis_sessionId", data.sessionId);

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
      } catch (err) {
        if (errorAlert) errorAlert.hidden = false;
        if (successAlert) successAlert.hidden = true;
      }
    });
  }

  // --- Page solde de points (points.html) ---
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
      fetch(`/api/points/${sessionId}`)
        .then((r) => r.json())
        .then((data) => {
          pointsLoading.hidden = true;
          if (data.success) {
            pointsNumber.textContent = data.points;
            pointsCard.hidden = false;
          } else if (pointsErrorEl) {
            pointsErrorEl.hidden = false;
          }
        })
        .catch(() => {
          pointsLoading.hidden = true;
          if (pointsErrorEl) pointsErrorEl.hidden = false;
        });
    }
  }

  // --- Page résultat du permis (resultat.html) ---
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
      fetch(`/api/permis-resultat/${sessionId}`)
        .then((r) => r.json())
        .then((data) => {
          resultatLoading.hidden = true;
          if (data.success && data.resultat === "valide") {
            resultatValide.hidden = false;
            launchConfetti();
          } else if (data.success && data.resultat === "echec") {
            resultatEchec.hidden = false;
          } //else if (resultatErrorEl) {
          //  resultatErrorEl.hidden = false;
         // }
        })
        .catch(() => {
          resultatLoading.hidden = true;
          if (resultatErrorEl) resultatErrorEl.hidden = false;
        });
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
