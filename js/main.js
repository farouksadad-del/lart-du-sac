/* ==========================================================
   L'Art du Sac — scripts
   ========================================================== */

/* ---- Réglages de la boutique ----
   Collez ici le lien exact de vos comptes (ex. "https://www.instagram.com/votrecompte").
   Tant qu'un lien est vide, le nom s'affiche sans lien. */
const BOUTIQUE = {
  whatsapp: "212664266805",          // 06 64 26 68 05 au format international
  instagram: "",                     // lien Instagram à compléter
  snapchat: ""                       // lien Snapchat à compléter
};

document.addEventListener("DOMContentLoaded", () => {
  /* Année du pied de page */
  document.querySelectorAll(".year").forEach(el => (el.textContent = new Date().getFullYear()));

  /* Liens réseaux sociaux */
  document.querySelectorAll("[data-social]").forEach(a => {
    const url = BOUTIQUE[a.dataset.social];
    if (url) a.href = url;
    else { a.removeAttribute("target"); a.removeAttribute("rel"); }
  });

  /* En-tête au défilement */
  const header = document.getElementById("header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 30);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Menu mobile */
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  const setMenu = open => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  /* Apparition au défilement */
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("visible"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 80}ms`; io.observe(el); });
  } else {
    items.forEach(el => el.classList.add("visible"));
  }

  /* Pré-sélection du modèle depuis la collection (commander.html?modele=...) */
  const modele = new URLSearchParams(location.search).get("modele");
  const select = document.getElementById("a-modele");
  if (modele && select) {
    const opt = [...select.options].find(o => o.text === modele);
    if (opt) select.value = opt.value || opt.text;
  }

  /* Formulaires → message WhatsApp */
  const titres = {
    contact: "Nouveau message (contact)",
    achat: "Nouvelle demande d'achat",
    inscription: "Nouvelle inscription"
  };

  document.querySelectorAll("form[data-type]").forEach(form => {
    const status = form.querySelector(".form-status");

    form.addEventListener("submit", e => {
      e.preventDefault();
      let valide = true;

      form.querySelectorAll("input, select, textarea").forEach(champ => {
        const wrap = champ.closest(".field, .check");
        const ok = champ.checkValidity();
        if (wrap) wrap.classList.toggle("invalid", !ok);
        if (!ok) valide = false;
      });

      if (!valide) {
        status.textContent = "Merci de compléter les champs obligatoires (*) correctement.";
        status.classList.add("error");
        const premier = form.querySelector(".invalid input, .invalid select, .invalid textarea");
        if (premier) premier.focus();
        return;
      }

      const lignes = [`*${titres[form.dataset.type]} — L'Art du Sac*`, ""];
      form.querySelectorAll("input, select, textarea").forEach(champ => {
        if (champ.type === "checkbox") return;
        const v = champ.value.trim();
        if (v) lignes.push(`${champ.name} : ${v}`);
      });
      if (form.dataset.type === "inscription") lignes.push("", "J'accepte d'être contactée pour les nouveautés.");

      const url = `https://wa.me/${BOUTIQUE.whatsapp}?text=${encodeURIComponent(lignes.join("\n"))}`;
      window.open(url, "_blank", "noopener");

      status.classList.remove("error");
      status.textContent = "Merci ! WhatsApp s'ouvre pour envoyer votre message.";
      form.reset();
    });

    form.addEventListener("input", e => {
      const wrap = e.target.closest(".field, .check");
      if (wrap && e.target.checkValidity()) wrap.classList.remove("invalid");
    });
  });
});
