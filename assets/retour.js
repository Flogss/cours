/* Navigation des chapitres (insérée par outils/maj.py) : barre supérieure, fin de chapitre
   (précédent / suivant / terminé) et barre inférieure sur téléphone.
   Les pages au style propre (sans assets/cours.css) gardent une pastille compacte. */
(function () {
  "use strict";

  var script = document.currentScript;
  if (!script || window.__coursNav) return;
  window.__coursNav = true;

  var racine = new URL("..", script.src).href;
  var chemin = decodeURIComponent(location.href.split(/[?#]/)[0]).slice(decodeURIComponent(racine).length);
  var C = window.Cours;

  function echapper(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function trouver(site) {
    var matiere = null, index = -1;
    ((site && site.matieres) || []).some(function (m) {
      index = m.cours.map(function (c) { return c.chemin; }).indexOf(chemin);
      if (index !== -1) matiere = m;
      return !!matiere;
    });
    if (!matiere) {
      var morceaux = chemin.split("/");
      if (morceaux[0] === "matieres" && morceaux[1]) matiere = { slug: morceaux[1], nom: morceaux[1], couleur: "#888", cours: [] };
    }
    return { m: matiere, i: index };
  }
  function court(titre) { return String(titre || "").replace(/^Ch\.\s*(\d+)\s*—\s*/, "Ch. $1 · "); }
  function sansNumero(titre) { return String(titre || "").replace(/^Ch\.\s*\d+\s*—\s*/, ""); }

  /* ---------- Pages au style propre : pastille compacte (ancien comportement) ---------- */
  function pastille(site) {
    var t = trouver(site), m = t.m, index = t.i;
    function lien(href, contenu, titre) { return '<a href="' + echapper(href) + '" title="' + echapper(titre) + '">' + contenu + "</a>"; }
    var h = lien(racine + "index.html", "⌂", "Accueil");
    if (m) {
      var prec = m.cours[index - 1], suiv = m.cours[index + 1];
      h += prec ? lien(racine + encodeURI(prec.chemin), "‹", "Précédent : " + prec.titre) : '<span class="off">‹</span>';
      h += lien(racine + "matiere.html?m=" + encodeURIComponent(m.slug), '<i style="background:' + echapper(m.couleur) + '"></i>' + echapper(m.nom) +
        (index !== -1 ? " <small>" + (index + 1) + "/" + m.cours.length + "</small>" : ""), "Tous les chapitres de " + m.nom);
      h += suiv ? lien(racine + encodeURI(suiv.chemin), "›", "Suivant : " + suiv.titre) : '<span class="off">›</span>';
    }
    var hote = document.createElement("cours-nav");
    hote.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:max(14px,env(safe-area-inset-bottom));z-index:2147483647;display:block;";
    var ombre = hote.attachShadow({ mode: "open" });
    ombre.innerHTML = "<style>" +
      "nav{display:flex;align-items:center;gap:2px;padding:5px;border-radius:999px;background:rgba(20,21,26,.88);" +
      "-webkit-backdrop-filter:saturate(170%) blur(16px);backdrop-filter:saturate(170%) blur(16px);box-shadow:0 12px 32px -10px rgba(0,0,0,.45),0 0 0 1px rgba(255,255,255,.08);" +
      "font:600 13px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif}" +
      "a,span{display:flex;align-items:center;gap:8px;height:38px;padding:0 14px;border-radius:999px;color:#fff;text-decoration:none;white-space:nowrap}" +
      "a:hover{background:rgba(255,255,255,.14)}.off{opacity:.3}i{width:8px;height:8px;border-radius:50%}small{color:rgba(255,255,255,.6);font-size:12px}" +
      "@media print{nav{display:none}}</style><nav>" + h + "</nav>";
    document.body.appendChild(hote);
  }

  /* ---------- Pages de cours : interface complète ---------- */
  function complet(site) {
    var t = trouver(site), m = t.m, index = t.i;
    if (!m) return;
    var E = C.el, ico = C.icone;
    var cours = m.cours[index] || { titre: document.title };
    var prec = m.cours[index - 1], suiv = m.cours[index + 1];
    var urlMatiere = racine + "matiere.html?m=" + encodeURIComponent(m.slug);

    /* Barre supérieure */
    var barre = E("header", { class: "barre-cours" }, [
      E("a", { class: "bc-retour", href: urlMatiere, title: "Tous les chapitres de " + m.nom }, [ico("gauche"), E("i"), E("span", null, m.nom)]),
      E("div", { class: "bc-titre", "aria-hidden": "true" }, court(cours.titre)),
      E("div", { class: "bc-droite" }, [
        E("button", { type: "button", class: "bc-recherche", "data-action": "recherche", "aria-label": "Rechercher" }, [ico("loupe"), E("span", { class: "bc-masque-mobile" }, "Rechercher"), E("kbd", null, "⌘K")]),
        E("button", { type: "button", class: "bouton-icone bc-sommaire", "data-action": "sommaire", "aria-label": "Sommaire", title: "Sommaire (T)" }, ico("liste")),
        E("button", { type: "button", class: "bouton-icone", "data-action": "reglages", "aria-label": "Réglages d'affichage", title: "Réglages d'affichage" }, ico("reglages")),
        E("a", { class: "bouton-icone bc-masque-mobile", href: racine + "index.html", "aria-label": "Accueil", title: "Accueil" }, ico("accueil"))
      ]),
      E("div", { class: "lecture", "aria-hidden": "true" })
    ]);
    document.body.prepend(barre);

    /* Fin de chapitre */
    var main = document.querySelector("main");
    if (main) {
      var statutBtn = function (cle, nom, icone, cls) {
        var b = E("button", { type: "button", class: "bouton secondaire statut-btn " + cls, "data-statut": cle, "aria-pressed": "false" }, [ico(icone), nom]);
        b.addEventListener("click", function () {
          var ch = C.majChapitre(chemin, function (c) { c.statut = c.statut === cle ? null : cle; c.dernier = Date.now(); });
          if (window.CoursUI && window.CoursUI.majStatut) window.CoursUI.majStatut();
          if (ch.statut === "termine") C.toast(suiv ? "Bravo ! Chapitre terminé." : "Bravo ! Dernier chapitre de " + m.nom + " terminé.", suiv ? { action: ["Chapitre suivant", function () { location.href = racine + encodeURI(suiv.chemin); }] } : null);
        });
        return b;
      };
      var fin = E("nav", { class: "fin-chapitre", "aria-label": "Navigation entre chapitres" }, [
        E("div", { class: "fin-terminer" }, [
          E("p", null, [E("strong", null, "Tu as fini ce chapitre ?"), E("span", null, "Marque-le comme terminé pour suivre ta progression, ou garde-le « à revoir ».")]),
          statutBtn("termine", "Terminé", "check", "termine"),
          statutBtn("revoir", "À revoir", "revoir", "revoir")
        ]),
        E("div", { class: "fin-nav" }, [
          prec ? E("a", { class: "prec", href: racine + encodeURI(prec.chemin) }, [E("small", null, "← Précédent"), E("b", null, sansNumero(prec.titre))]) : null,
          suiv ? E("a", { class: "suiv", href: racine + encodeURI(suiv.chemin) }, [E("small", null, "Suivant →"), E("b", null, sansNumero(suiv.titre))]) : null
        ]),
        E("div", { class: "fin-retour" }, E("a", { class: "bouton fantome", href: urlMatiere }, [ico("liste"), "Tous les chapitres de " + m.nom + (index !== -1 ? " · " + (index + 1) + "/" + m.cours.length : "")]))
      ]);
      main.after(fin);
      if (window.CoursUI && window.CoursUI.majStatut) window.CoursUI.majStatut();
    }

    /* Barre inférieure (téléphone) */
    var bas = E("nav", { class: "barre-bas", "aria-label": "Navigation du chapitre" }, [
      prec ? E("a", { href: racine + encodeURI(prec.chemin), "aria-label": "Chapitre précédent" }, ico("gauche")) : E("span", { class: "off", "aria-hidden": "true" }, ico("gauche")),
      E("button", { type: "button", class: "bb-centre", "data-action": "sommaire" }, [ico("liste"), "Sommaire"]),
      E("a", { href: urlMatiere, "aria-label": "Tous les chapitres" }, [E("span", { style: "font-variant-numeric:tabular-nums" }, index !== -1 ? (index + 1) + "/" + m.cours.length : m.nom)]),
      suiv ? E("a", { href: racine + encodeURI(suiv.chemin), "aria-label": "Chapitre suivant" }, ico("droite")) : E("span", { class: "off", "aria-hidden": "true" }, ico("droite"))
    ]);
    document.body.appendChild(bas);

    document.addEventListener("cours:chapitre", function (e) {
      var cible = e.detail < 0 ? prec : suiv;
      if (cible) location.href = racine + encodeURI(cible.chemin);
    });
  }

  function moderne() {
    return !!(C && document.querySelector(".mise-en-page") &&
      getComputedStyle(document.documentElement).getPropertyValue("--surface").trim());
  }
  function demarrer(site) { if (moderne()) complet(site); else pastille(site); }

  if (C) C.avecSite(demarrer);
  else {
    var data = document.createElement("script");
    data.src = racine + "data.js";
    data.onload = function () { demarrer(window.COURS_SITE); };
    data.onerror = function () { demarrer(null); };
    document.head.appendChild(data);
  }
})();
