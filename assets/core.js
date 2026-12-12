/* Mes cours — noyau commun, chargé dans le <head> de chaque page (sans defer).
   1. Applique les préférences d'affichage avant le premier rendu (pas de flash).
   2. Sauvegarde la progression des chapitres (localStorage « cours-site-v1 »).
      Les espaces de révision gardent leurs propres clés (prepa-…) : rien n'est migré ni modifié.
   3. Fournit la recherche globale (⌘K), les réglages, les raccourcis et les notifications. */
(function () {
  "use strict";

  var CLE = "cours-site-v1";
  var html = document.documentElement;
  var script = document.currentScript;
  var racine = script ? new URL("..", script.src).href : new URL("./", location.href).href;
  var chemin = decodeURIComponent(location.href.split(/[?#]/)[0]).slice(decodeURIComponent(racine).length);

  /* ---------- Stockage ---------- */
  var etat;
  function vide() { return { v: 1, prefs: {}, chapitres: {}, dernier: null, notes: {} }; }
  function lire() {
    try { var s = JSON.parse(localStorage.getItem(CLE) || "null"); if (s && s.v === 1) return s; } catch (e) { /* stockage indisponible */ }
    return vide();
  }
  etat = lire();
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* sans effet */ } }
  window.addEventListener("storage", function (e) { if (e.key === CLE) etat = lire(); });

  /* ---------- Préférences (appliquées tout de suite) ---------- */
  function appliquerPrefs() {
    var p = etat.prefs || {};
    if (p.theme === "clair" || p.theme === "sombre") html.dataset.theme = p.theme; else delete html.dataset.theme;
    if (p.taille && p.taille !== "normal") html.dataset.taille = p.taille; else delete html.dataset.taille;
    if (p.anim === "reduit") html.dataset.anim = "reduit"; else delete html.dataset.anim;
  }
  appliquerPrefs();
  var mm = chemin.match(/^matieres\/([^/]+)\//);
  if (mm) { html.dataset.matiere = mm[1]; html.dataset.vue = "cours"; }

  /* ---------- Icônes ---------- */
  var P = {
    accueil: "M3.5 10.5L12 4l8.5 6.5V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z",
    loupe: "M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM16 16l5 5",
    reglages: "M4 7h10M18 7h2M4 17h4M12 17h8M16 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM10 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
    soleil: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4",
    lune: "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
    fleche: "M5 12h14M13 6l6 6-6 6",
    retour: "M19 12H5M11 6l-6 6 6 6",
    gauche: "M15 6l-6 6 6 6",
    droite: "M9 6l6 6-6 6",
    haut: "M12 19V5M6 11l6-6 6 6",
    liste: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
    check: "M5 12.5l4.5 4.5L19 7.5",
    revoir: "M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4v4.5H8",
    horloge: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
    livre: "M12 6.5C10.5 5 8 4.5 4 4.5v14c4 0 6.5.5 8 2 1.5-1.5 4-2 8-2v-14c-4 0-6.5.5-8 2zM12 6.5v14",
    cible: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01",
    lecture: "M7 4.5v15l12-7.5z",
    alerte: "M12 3.5l9.5 16.5h-19zM12 10v4.5M12 17.4v.1",
    calendrier: "M4.5 6.5h15v13h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4",
    fiche: "M7 3.5h7.5L19 8v12.5H7zM14 3.5V8.5h5M10 13h6M10 16.5h6",
    chrono: "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4.5M9.5 2.5h5",
    croix: "M6 6l12 12M18 6L6 18",
    ia: "M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9zM18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z",
    eclair: "M13 2.5L4.5 13.5H12L11 21.5l8.5-11H12z",
    idee: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z",
    oeil: "M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    clavier: "M3.5 6.5h17v11h-17zM7 10h.01M10.5 10h.01M14 10h.01M17.5 10h.01M8 14h8",
    archive: "M3.5 5h17v4h-17zM5 9v10.5h14V9M10 13h4",
    graphe: "M4 19.5h16M4 19.5V4.5M7.5 15c2-6 4-8 6-5s3.5 1 5-4",
    /* matières */
    "m-algorithmique": "M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15",
    "m-analyse": "M4 20V4M4 20h16M6.5 16.5C9 7 12 6 14 10.5s4 3 5.5-4.5",
    "m-algebre": "M4 12h3l3 7 4.5-15H21M14.5 9.5l5 5M19.5 9.5l-5 5",
    "m-physique": "M12 13.1a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2zM2.5 12A9.5 3.8 0 1 0 21.5 12A9.5 3.8 0 1 0 2.5 12M7.25 3.77A9.5 3.8 60 1 0 16.75 20.23A9.5 3.8 60 1 0 7.25 3.77M16.75 3.77A9.5 3.8 120 1 0 7.25 20.23A9.5 3.8 120 1 0 16.75 3.77",
    "m-electricite": "M13 2.5L4.5 13.5H12L11 21.5l8.5-11H12z"
  };
  function icone(nom, cls) {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("class", "ico" + (cls ? " " + cls : ""));
    s.setAttribute("aria-hidden", "true");
    var p = document.createElementNS(ns, "path");
    p.setAttribute("d", P[nom] || P.livre);
    s.appendChild(p);
    return s;
  }

  /* ---------- Petits utilitaires DOM ---------- */
  function el(tag, attrs, enfants) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "html") n.innerHTML = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else if (k === "style" && typeof v === "object") Object.keys(v).forEach(function (p) { n.style.setProperty(p, v[p]); });
      else n.setAttribute(k, v === true ? "" : v);
    });
    [].concat(enfants == null ? [] : enfants).forEach(function (e) {
      if (e != null && e !== false) n.appendChild(typeof e === "string" || typeof e === "number" ? document.createTextNode(String(e)) : e);
    });
    return n;
  }
  function normaliser(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function mouvementReduit() { return html.dataset.anim === "reduit" || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function ilYA(ts) {
    if (!ts) return "";
    var s = (Date.now() - ts) / 1000;
    if (s < 60) return "à l'instant";
    if (s < 3600) return "il y a " + Math.round(s / 60) + " min";
    if (s < 86400) return "il y a " + Math.round(s / 3600) + " h";
    var j = Math.floor((new Date(new Date().toDateString()) - new Date(new Date(ts).toDateString())) / 864e5);
    if (j <= 1) return "hier";
    if (j < 7) return "il y a " + j + " jours";
    return "le " + new Date(ts).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  }

  /* ---------- Progression des chapitres ---------- */
  function chapitre(c) { return (etat.chapitres || {})[c || chemin] || null; }
  function majChapitre(c, fn) {
    etat = lire();
    etat.chapitres = etat.chapitres || {};
    var ch = etat.chapitres[c] || (etat.chapitres[c] = { vu: Date.now() });
    fn(ch);
    sauver();
    return ch;
  }
  /* Progression d'un chapitre entre 0 et 1 : terminé = 1 ; sinon lecture et exercices, plafonnés à 95 %. */
  function avancement(ch) {
    if (!ch) return 0;
    if (ch.statut === "termine") return 1;
    var lu = (ch.pct || 0) / 100;
    var exos = ch.nbExos ? Object.keys(ch.exos || {}).filter(function (k) { return ch.exos[k] === "fait"; }).length / ch.nbExos : lu;
    return Math.min(.95, ch.nbExos ? lu * .5 + exos * .5 : lu);
  }
  function statut(ch) {
    if (!ch) return "nouveau";
    if (ch.statut === "termine") return "termine";
    if (ch.statut === "revoir") return "revoir";
    return "encours";
  }

  /* ---------- Données du site (data.js) ---------- */
  var attenteSite = [];
  function avecSite(fn) {
    if (window.COURS_SITE) return fn(window.COURS_SITE);
    attenteSite.push(fn);
    if (attenteSite.length > 1 || document.querySelector("script[data-site]")) return;
    var s = document.createElement("script");
    s.src = racine + "data.js";
    s.dataset.site = "1";
    s.onload = function () { var l = attenteSite; attenteSite = []; l.forEach(function (f) { f(window.COURS_SITE || { matieres: [] }); }); };
    s.onerror = function () { var l = attenteSite; attenteSite = []; l.forEach(function (f) { f({ matieres: [] }); }); };
    document.head.appendChild(s);
  }

  /* Pages des espaces de révision, proposées dans la recherche. */
  var REVISION = [
    { t: "Révision du jour (QCM)", s: "QCM avec explications et répétition espacée, toutes matières", h: "revision/index.html", i: "cible" },
    { t: "Mon planning de révision", s: "Le programme de chaque soir jusqu'au 9 janvier", h: "planning/index.html", i: "calendrier" },
    { t: "Révision Python — tableau de bord", s: "Contrôle du jeudi 26 novembre", h: "prepa-python/index.html", i: "cible" },
    { t: "Fiche Python", s: "CM1 à CM3 : code, affichage, pièges", h: "prepa-python/formules.html", i: "fiche" },
    { t: "Examen blanc de Python", s: "QCM + deux programmes, 35 min", h: "prepa-python/examens.html", i: "chrono" },
    { t: "Python · Séance 1 · Les bases", s: "Types, opérateurs, print, input", h: "prepa-python/seance-1.html", i: "lecture" },
    { t: "Python · Séance 2 · Conditions, boucles, listes", s: "if, while, for, range, listes", h: "prepa-python/seance-2.html", i: "lecture" },
    { t: "Python · Séance 3 · Chaînes, 2D, format, modules", s: "ord, chr, format, round, math, random", h: "prepa-python/seance-3.html", i: "lecture" },
    { t: "Python · Jour J : 10 questions éclair", s: "Les pièges du QCM", h: "prepa-python/seance-4.html", i: "lecture" },
    { t: "Révision d'algo — tableau de bord", s: "Contrôle du samedi 14 novembre", h: "prepa-algo/index.html", i: "cible" },
    { t: "Fiche méthodes d'algo", s: "Toute la syntaxe et tous les schémas", h: "prepa-algo/formules.html", i: "fiche" },
    { t: "Examen blanc d'algo", s: "1 h 30, noté sur 20", h: "prepa-algo/examens.html", i: "chrono" },
    { t: "Mes erreurs (algo)", s: "Erreurs notées et mini-exercices", h: "prepa-algo/erreurs.html", i: "revoir" },
    { t: "Séance 1 · Les bases", s: "Variables, conditions, boucles, trace", h: "prepa-algo/seance-1.html", i: "lecture" },
    { t: "Séance 2 · Tableaux et chaînes", s: "Parcours, recherche, insertion, chaînes", h: "prepa-algo/seance-2.html", i: "lecture" },
    { t: "Séance 4 · Fonctions et matrices", s: "Prototypes, paramètres, matrices", h: "prepa-algo/seance-4.html", i: "lecture" },
    { t: "Formules d'électronique et d'algèbre", s: "Fiche des contrôles du 7 novembre", h: "prepa/formules.html", i: "fiche" },
    { t: "Révision électronique et algèbre (archive)", s: "Contrôles du 7 novembre", h: "prepa/index.html", i: "archive" }
  ];

  /* ---------- Fenêtres ---------- */
  var ouverte = null;
  function fermer() {
    if (!ouverte) return;
    var o = ouverte; ouverte = null;
    o.voile.remove(); o.fen.remove();
    document.body.style.overflow = "";
    if (o.retour && o.retour.focus) o.retour.focus();
  }
  function fenetre(titre, corps, opts) {
    fermer();
    opts = opts || {};
    var voile = el("div", { class: "voile", onclick: fermer });
    var fen = el("div", { class: "fenetre" + (opts.petite ? " petite" : ""), role: "dialog", "aria-modal": "true", "aria-label": titre || "Recherche" });
    if (titre) fen.appendChild(el("div", { class: "fenetre-tete" }, [el("h2", null, titre),
      el("button", { type: "button", class: "bouton-icone", "aria-label": "Fermer", onclick: fermer }, icone("croix"))]));
    fen.appendChild(corps);
    ouverte = { voile: voile, fen: fen, retour: document.activeElement };
    document.body.append(voile, fen);
    document.body.style.overflow = "hidden";
    return fen;
  }

  /* ---------- Recherche globale ---------- */
  function surligner(texte, mots) {
    var t = String(texte), n = normaliser(t), marques = [];
    mots.forEach(function (m) { var i = n.indexOf(m); if (i >= 0 && m) marques.push([i, i + m.length]); });
    marques.sort(function (a, b) { return a[0] - b[0]; });
    var frag = document.createDocumentFragment(), pos = 0;
    marques.forEach(function (m) {
      if (m[0] < pos) return;
      frag.appendChild(document.createTextNode(t.slice(pos, m[0])));
      frag.appendChild(el("mark", null, t.slice(m[0], m[1])));
      pos = m[1];
    });
    frag.appendChild(document.createTextNode(t.slice(pos)));
    return frag;
  }
  function ouvrirRecherche() {
    var champ = el("input", { type: "search", placeholder: "Chercher un chapitre, une notion, une fiche…", "aria-label": "Rechercher", autocomplete: "off", spellcheck: "false" });
    var liste = el("div", { class: "palette-liste", role: "listbox" });
    var corps = el("div", null, [
      el("div", { class: "palette-champ" }, [icone("loupe"), champ, el("kbd", null, "Échap")]),
      liste,
      el("div", { class: "palette-pied" }, [el("span", null, [el("kbd", null, "↑"), el("kbd", null, "↓"), "naviguer"]), el("span", null, [el("kbd", null, "↵"), "ouvrir"]), el("span", null, [el("kbd", null, "?"), "raccourcis"])])
    ]);
    fenetre(null, corps);
    var items = [], sel = 0;
    function choisir(i) {
      sel = Math.max(0, Math.min(items.length - 1, i));
      items.forEach(function (a, k) { a.setAttribute("aria-selected", k === sel ? "true" : "false"); });
      if (items[sel]) items[sel].scrollIntoView({ block: "nearest" });
    }
    function item(o, mots) {
      var a = el("a", { class: "palette-item", href: o.href, role: "option", style: o.c ? { "--c": o.c } : null }, [
        el("span", { class: "pi-ico" }, icone(o.i)),
        el("span", { class: "pi-texte" }, [el("span", { class: "pi-titre" }, mots ? surligner(o.t, mots) : o.t), o.s ? el("span", { class: "pi-sous" }, o.s) : null])
      ]);
      a.addEventListener("mousemove", function () { choisir(items.indexOf(a)); });
      return a;
    }
    function remplir(site) {
      var q = normaliser(champ.value.trim()), mots = q.split(/\s+/).filter(Boolean);
      var tout = [];
      site.matieres.forEach(function (m) {
        var c = "var(--m-" + m.slug + ", " + m.couleur + ")";
        tout.push({ t: m.nom, s: m.cours.length + " chapitres", href: racine + "matiere.html?m=" + encodeURIComponent(m.slug), i: "m-" + m.slug, c: c, g: "Matières", k: normaliser(m.nom) });
        m.cours.forEach(function (co) {
          var ch = chapitre(co.chemin);
          var num = (co.titre.match(/^Ch\.\s*\d+/) || [""])[0].replace("Ch.", "Chapitre");
          tout.push({ t: co.titre.replace(/^Ch\.\s*\d+\s*—\s*/, ""), s: [m.nom, num, co.description].filter(Boolean).join(" · "),
            href: racine + encodeURI(co.chemin), i: "m-" + m.slug, c: c, g: "Chapitres", k: normaliser(m.nom + " " + co.titre + " " + co.description), d: ch && ch.dernier });
        });
      });
      REVISION.forEach(function (r) { tout.push({ t: r.t, s: r.s, href: racine + r.h, i: r.i, g: "Révisions", k: normaliser(r.t + " " + r.s) }); });
      var res;
      if (!mots.length) {
        var recents = tout.filter(function (o) { return o.d; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 5)
          .map(function (o) { return Object.assign({}, o, { g: "Récemment consultés", s: o.s.split(" · ")[0] + " · " + ilYA(o.d) }); });
        res = recents.concat(tout.filter(function (o) { return o.g === "Matières"; }), tout.filter(function (o) { return o.g === "Révisions"; }).slice(0, 4));
      } else {
        res = tout.filter(function (o) { return mots.every(function (m) { return o.k.indexOf(m) >= 0; }); })
          .map(function (o) { var nt = normaliser(o.t); o.score = mots.reduce(function (s, m) { return s + (nt.indexOf(m) >= 0 ? 2 : 0) + (nt.indexOf(m) === 0 ? 1 : 0); }, 0); return o; })
          .sort(function (a, b) { return b.score - a.score; }).slice(0, 30);
        /* Regrouper par catégorie, dans l'ordre du meilleur résultat de chacune */
        var ordre = [], par = {};
        res.forEach(function (o) { if (!par[o.g]) { par[o.g] = []; ordre.push(o.g); } par[o.g].push(o); });
        res = [].concat.apply([], ordre.map(function (g) { return par[g]; }));
      }
      liste.replaceChildren();
      items = [];
      var groupe = null;
      res.forEach(function (o) {
        if (o.g !== groupe) { groupe = o.g; liste.appendChild(el("div", { class: "palette-groupe" }, groupe)); }
        var a = item(o, mots.length ? mots : null);
        items.push(a);
        liste.appendChild(a);
      });
      if (!res.length) liste.appendChild(el("div", { class: "palette-vide" }, "Aucun résultat pour « " + champ.value.trim() + " »."));
      choisir(0);
    }
    avecSite(function (site) {
      remplir(site);
      champ.addEventListener("input", function () { remplir(site); });
    });
    champ.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); choisir(sel + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); choisir(sel - 1); }
      else if (e.key === "Enter" && items[sel]) { e.preventDefault(); location.href = items[sel].href; }
    });
    setTimeout(function () { champ.focus(); }, 20);
  }

  /* ---------- Réglages ---------- */
  function segment(options, valeur, change) {
    var s = el("div", { class: "segment", role: "group" });
    options.forEach(function (o) {
      var b = el("button", { type: "button", "aria-pressed": String(o[0] === valeur) }, o[1]);
      b.addEventListener("click", function () {
        [].forEach.call(s.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        change(o[0]);
      });
      s.appendChild(b);
    });
    return s;
  }
  function pref(k, v) { etat = lire(); etat.prefs = etat.prefs || {}; etat.prefs[k] = v; sauver(); appliquerPrefs(); }
  function ouvrirReglages() {
    var p = etat.prefs || {};
    var corps = el("div", { class: "fenetre-corps" }, [
      el("div", { class: "reglage" }, [el("span", null, "Thème"), segment([["auto", "Automatique"], ["clair", "Clair"], ["sombre", "Sombre"]], p.theme || "auto", function (v) { pref("theme", v); })]),
      el("div", { class: "reglage" }, [el("span", null, "Taille du texte des cours"), segment([["petit", "A−"], ["normal", "A"], ["grand", "A+"], ["tres-grand", "A++"]], p.taille || "normal", function (v) { pref("taille", v); })]),
      el("div", { class: "reglage" }, [el("span", null, "Animations"), segment([["auto", "Normales"], ["reduit", "Réduites"]], p.anim || "auto", function (v) { pref("anim", v); })]),
      el("div", { class: "reglage" }, [el("span", null, "Assistant IA (« Demander à l'IA »)"),
        el("div", null, el("button", { type: "button", class: "bouton secondaire petit", onclick: function () { if (window.CoursIA) window.CoursIA.reglages(); } }, [icone("ia"), "Configurer l'assistant"]))]),
      el("div", { class: "reglage" }, [el("span", null, "Sauvegarde (tout : exercices, QCM, erreurs, examens, planning)"),
        el("div", { style: { display: "flex", gap: "8px", "flex-wrap": "wrap" } }, [
          el("button", { type: "button", class: "bouton secondaire petit", onclick: exporter }, [icone("archive"), "Exporter"]),
          el("button", { type: "button", class: "bouton secondaire petit", onclick: importer }, "Importer")])]),
      el("div", { class: "reglage" }, [el("span", null, "Progression des chapitres"),
        el("div", { style: { display: "flex", gap: "8px", "flex-wrap": "wrap" } }, [
          el("button", { type: "button", class: "bouton secondaire petit", onclick: ouvrirRaccourcis }, [icone("clavier"), "Raccourcis clavier"]),
          el("button", { type: "button", class: "bouton fantome petit", onclick: function () {
            if (!confirm("Effacer la progression des chapitres (lecture, exercices, statuts) ? Les espaces de révision ne sont pas touchés.")) return;
            etat = lire(); etat.chapitres = {}; etat.dernier = null; etat.notes = {}; sauver(); fermer(); toast("Progression des chapitres effacée."); setTimeout(function () { location.reload(); }, 600);
          } }, "Effacer")
        ])])
    ]);
    fenetre("Réglages d'affichage", corps, { petite: true });
  }
  /* Sauvegarde : toute la progression (clés « cours-… » et « prepa-… », sauf la clé API éventuelle) dans un fichier. */
  function exporter() {
    var d = { site: "mes-cours", v: 1, date: new Date().toISOString(), donnees: {} };
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^(cours-|prepa-)/.test(k) && k !== "cours-ia-v1") d.donnees[k] = localStorage.getItem(k); } } catch (e) { toast("Stockage du navigateur inaccessible."); return; }
    var a = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify(d)], { type: "application/json" })), download: "progression-mes-cours-" + d.date.slice(0, 10) + ".json" });
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast("Progression exportée : garde le fichier (ou mets-le sur ton autre appareil, puis « Importer »).", { duree: 5000 });
  }
  function importer() {
    var inp = el("input", { type: "file", accept: "application/json,.json" });
    inp.addEventListener("change", function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var d, cles;
        try {
          d = JSON.parse(r.result);
          if (!d || d.site !== "mes-cours" || !d.donnees || typeof d.donnees !== "object") throw new Error("format");
          cles = Object.keys(d.donnees).filter(function (k) { return /^(cours-|prepa-)/.test(k) && k !== "cours-ia-v1" && typeof d.donnees[k] === "string"; });
          cles.forEach(function (k) { JSON.parse(d.donnees[k]); });
        } catch (e) { toast("Fichier non reconnu : ce n'est pas une sauvegarde de Mes cours."); return; }
        if (!confirm("Remplacer ta progression sur cet appareil par celle du fichier du " + String(d.date).slice(0, 10) + " (" + cles.length + " éléments) ?")) return;
        cles.forEach(function (k) { localStorage.setItem(k, d.donnees[k]); });
        toast("Progression importée.");
        setTimeout(function () { location.reload(); }, 700);
      };
      r.readAsText(f);
    });
    inp.click();
  }
  var RACCOURCIS = [[["⌘", "K"], "Rechercher (ou Ctrl K)"], [["/"], "Rechercher"], [["T"], "Ouvrir le sommaire"], [["←"], "Chapitre précédent (Alt ←)"], [["→"], "Chapitre suivant (Alt →)"], [["H"], "Remonter en haut"], [["?"], "Afficher cette aide"], [["Échap"], "Fermer"]];
  function ouvrirRaccourcis() {
    var dl = el("dl", { class: "raccourcis" }, RACCOURCIS.map(function (r) {
      return el("div", null, [el("dt", null, r[1]), el("dd", null, r[0].map(function (k) { return el("kbd", null, k); }))]);
    }));
    fenetre("Raccourcis clavier", el("div", { class: "fenetre-corps" }, dl), { petite: true });
  }

  /* ---------- Notifications ---------- */
  var pile;
  function toast(msg, opts) {
    opts = opts || {};
    if (!pile || !pile.isConnected) { pile = el("div", { class: "toasts", "aria-live": "polite" }); document.body.appendChild(pile); }
    var t = el("div", { class: "toast-c" }, [el("span", null, msg)]);
    if (opts.action) t.appendChild(el("button", { type: "button", onclick: function () { opts.action[1](); partir(); } }, opts.action[0]));
    pile.appendChild(t);
    function partir() { t.classList.add("sortie"); setTimeout(function () { t.remove(); }, 260); }
    setTimeout(partir, opts.duree || 3200);
    return t;
  }

  /* ---------- Raccourcis clavier ---------- */
  document.addEventListener("keydown", function (e) {
    var cible = e.target, saisie = cible && (cible.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName));
    if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); ouvrirRecherche(); return; }
    if (e.key === "Escape") { if (ouverte) { e.preventDefault(); fermer(); } else document.dispatchEvent(new CustomEvent("cours:echap")); return; }
    if (saisie || e.metaKey || e.ctrlKey) return;
    if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { document.dispatchEvent(new CustomEvent("cours:chapitre", { detail: e.key === "ArrowLeft" ? -1 : 1 })); e.preventDefault(); return; }
    if (e.altKey) return;
    if (e.key === "/") { e.preventDefault(); ouvrirRecherche(); }
    else if (e.key === "?") { e.preventDefault(); ouvrirRaccourcis(); }
    else if (e.key === "t" || e.key === "T") document.dispatchEvent(new CustomEvent("cours:sommaire"));
    else if (e.key === "h" || e.key === "H") window.scrollTo({ top: 0, behavior: mouvementReduit() ? "auto" : "smooth" });
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-action]");
    if (!b) return;
    var a = b.dataset.action;
    if (a === "recherche") { e.preventDefault(); ouvrirRecherche(); }
    else if (a === "reglages") { e.preventDefault(); ouvrirReglages(); }
    else if (a === "raccourcis") { e.preventDefault(); ouvrirRaccourcis(); }
  });


  /* Calculs lisibles : dans un paragraphe ou un point de liste qui contient des formules, chaque morceau séparé
     par « ; » (un calcul, une sous-question a), b)…) passe sur sa propre ligne. À appeler AVANT KaTeX. */
  var MATHS = /\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g;
  function aerer(racineEl) {
    if (!racineEl || !racineEl.querySelectorAll) return;
    racineEl.querySelectorAll("li, p, td, .corr9-p").forEach(function (n) {
      if (n.dataset.aere || n.closest("pre, code, .katex") || (n.matches(".corr9-p") && n.querySelector("ul, ol, p, div"))) return;
      var h = n.innerHTML, nbMaths = (h.match(MATHS) || []).length;
      if (nbMaths < 2) return;
      /* Découper hors formules sur « ; » */
      var morceaux = [], cur = "", i = 0, re = /\\\(|\\\[|[ \u00a0];[ \u00a0]|\.[ \u00a0]+(?=[A-ZÀ-ÖØ-Þ]|\\\()/g, m;
      while ((m = re.exec(h))) {
        if (m[0] === "\\(" || m[0] === "\\[") {
          var fin = h.indexOf(m[0] === "\\(" ? "\\)" : "\\]", m.index + 2);
          if (fin < 0) break;
          re.lastIndex = fin + 2;
          continue;
        }
        morceaux.push(h.slice(i, m.index) + (m[0].charAt(0) === "." ? "." : "")); i = re.lastIndex;
      }
      morceaux.push(h.slice(i));
      if (morceaux.length < 2) return;
      /* On ne coupe qu'entre deux morceaux qui contiennent chacun une formule ou un nombre (pas dans une phrase). */
      var calc = function (t) { return /\\\(|\\\[|\d/.test(t); };
      var res = morceaux[0];
      for (var k = 1; k < morceaux.length; k++)
        res += calc(morceaux[k - 1]) && calc(morceaux[k]) ? '<br class="aere">' + morceaux[k] : (/\.$/.test(morceaux[k - 1]) ? " " : " ; ") + morceaux[k];
      n.innerHTML = res;
      n.dataset.aere = "1";
      n.classList.add("aere");
    });
  }

  window.Cours = {
    racine: racine, chemin: chemin,
    lire: function () { etat = lire(); return etat; },
    exporter: exporter, importer: importer,
    sauver: function (e) { if (e) etat = e; sauver(); },
    chapitre: chapitre, majChapitre: majChapitre, avancement: avancement, statut: statut,
    icone: icone, el: el, normaliser: normaliser, ilYA: ilYA, mouvementReduit: mouvementReduit,
    avecSite: avecSite, toast: toast, fermer: fermer,
    recherche: ouvrirRecherche, reglages: ouvrirReglages, raccourcis: ouvrirRaccourcis,
    fenetre: fenetre, segment: segment, aerer: aerer
  };

  /* ---------- Assistant « Demander à l'IA » (chargé une fois la page en place) ---------- */
  function chargerIA() {
    if (document.querySelector('script[src*="assets/ia.js"]')) return;
    var s = document.createElement("script");
    s.src = racine + "assets/ia.js?v=2";
    document.head.appendChild(s);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", chargerIA); else chargerIA();
})();
