/* Comportements communs des pages : formules (KaTeX), pseudo-code, graphes, sommaire,
   exercices interactifs, suivi de lecture. Utilise window.Cours (assets/core.js) s'il est chargé. */
(function () {
  "use strict";

  var racine = document.documentElement;
  var m = decodeURIComponent(location.pathname).match(/\/matieres\/([^/]+)\//);
  if (m) racine.dataset.matiere = m[1];

  /* --- Formules mathématiques : \( ... \) et \[ ... \] ----------------------- */

  var KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";

  var appPret = null;
  function chargerApprentissage(fini) {
    if (!appPret) appPret = new Promise(function (ok) {
      var m = chemin.split("/").slice(-2)[0];
      var l = ["assets/moteur.js?v=3", "planning/planning-data.js?v=1", "revision/exos-" + m + ".js?v=3", "assets/exercice.js?v=4"];
      (function suite(i) {
        if (i >= l.length) { if (window.Moteur && window.PLANNING) window.Moteur.examens(window.PLANNING.examens); ok(); return; }
        if (i === 0 && window.Moteur) return suite(1);
        charger(C.racine + l[i], function () { suite(i + 1); });
      })(0);
    });
    appPret.then(fini);
  }
  function charger(src, ok) {
    var s = document.createElement("script");
    s.src = src;
    s.onload = ok;
    s.onerror = ok;
    document.head.appendChild(s);
  }

  function formules() {
    if (!/\\\(|\\\[/.test(document.body.textContent)) return;
    var css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = KATEX + "katex.min.css";
    document.head.appendChild(css);
    charger(KATEX + "katex.min.js", function () {
      charger(KATEX + "contrib/auto-render.min.js", function () {
        if (window.Cours && window.Cours.aerer) window.Cours.aerer(document.body);
        window.renderMathInElement(document.body, {
          delimiters: [
            { left: "\\[", right: "\\]", display: true },
            { left: "\\(", right: "\\)", display: false }
          ],
          ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
          throwOnError: false,
          macros: {
            "\\R": "\\mathbb{R}", "\\N": "\\mathbb{N}", "\\Z": "\\mathbb{Z}",
            "\\Q": "\\mathbb{Q}", "\\C": "\\mathbb{C}", "\\K": "\\mathbb{K}",
            "\\e": "\\mathrm{e}", "\\i": "\\mathrm{i}", "\\j": "\\mathrm{j}",
            "\\d": "\\mathrm{d}"
          }
        });
      });
    });
  }

  /* --- Coloration du pseudo-code (<pre class="algo">) ------------------------- */

  var MOTS = ["Algorithme", "Entrées", "Entrée", "Sorties", "Sortie", "Variables locales", "Variables",
    "Constantes", "Début", "Fin Si", "Fin Pour", "Fin Tant que", "Fin Selon", "Fin",
    "Si", "alors", "Alors", "Sinon", "Selon", "cas", "Pour", "à", "À", "Pas", "Faire", "Tant que", "Répéter",
    "Fonction", "Procédure", "Paramètres copiés", "Paramètres modifiés", "Retourner",
    "Lire", "Ecrire", "Écrire", "ET", "OU", "NON"];
  var TYPES = ["entier", "réel", "booléen", "caractère", "chaîne de caractères", "chaîne", "tableau",
    "Entier", "Réel", "Booléen", "Caractère", "Chaîne de caractères", "Tableau", "Vrai", "Faux", "vrai", "faux"];

  function echapper(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function mots(liste) {
    return liste.slice().sort(function (a, b) { return b.length - a.length; })
      .map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|");
  }

  var motif = new RegExp(
    "(\\(\\*[\\s\\S]*?\\*\\))|(\"[^\"\\n]*\"|'[^'\\n]{1,2}')|(?<![\\p{L}\\d_])(" + mots(MOTS) + ")(?![\\p{L}\\d_])|(?<![\\p{L}\\d_])(" + mots(TYPES) + ")(?![\\p{L}\\d_])",
    "gu"
  );

  function colorier(pre) {
    var texte = pre.textContent.replace(/^\n/, "");
    var html = "", dernier = 0, r;
    motif.lastIndex = 0;
    while ((r = motif.exec(texte))) {
      html += echapper(texte.slice(dernier, r.index));
      var cls = r[1] ? "co" : r[2] ? "ch" : r[3] ? "kw" : "ty";
      html += '<span class="' + cls + '">' + echapper(r[0]) + "</span>";
      dernier = motif.lastIndex;
    }
    pre.innerHTML = html + echapper(texte.slice(dernier));
  }


  /* --- Coloration du Python (<pre class="python">) ---------------------------- */

  var PY_MOTS = ["if", "elif", "else", "while", "for", "in", "not", "and", "or", "is", "break", "continue", "pass",
    "import", "from", "as", "def", "return", "True", "False", "None", "with", "del"];
  var PY_FONCTIONS = ["print", "input", "range", "len", "int", "float", "str", "bool", "list", "type", "round", "ord", "chr",
    "format", "append", "abs", "min", "max", "sum", "dir", "help"];
  var motifPy = new RegExp(
    "(#[^\\n]*)|('''[\\s\\S]*?'''|\"\"\"[\\s\\S]*?\"\"\"|\"[^\"\\n]*\"|'[^'\\n]*')|\\b(" + PY_MOTS.join("|") + ")\\b|\\b(" + PY_FONCTIONS.join("|") + ")(?=\\s*\\()|\\b(\\d+(?:\\.\\d+)?)\\b",
    "g"
  );
  function colorierPython(pre) {
    var texte = pre.textContent.replace(/^\n/, "");
    var h = "", dernier = 0, r;
    motifPy.lastIndex = 0;
    while ((r = motifPy.exec(texte))) {
      h += echapper(texte.slice(dernier, r.index));
      var cls = r[1] ? "co" : r[2] ? "ch" : r[3] ? "kw" : r[4] ? "ty" : "nb";
      h += '<span class="' + cls + '">' + echapper(r[0]) + "</span>";
      dernier = motifPy.lastIndex;
    }
    pre.innerHTML = h + echapper(texte.slice(dernier));
  }

  /* --- Graphes de fonctions -----------------------------------------------------
     <figure class="graphe" data-x="-3,2" data-y="-1,5"
             data-f="2*(x+1)**2 ; x<0 ? 1 : x" data-pts="-1,0,p ; 0,1,o"></figure>
     Plusieurs courbes séparées par « ; ». Points : x,y,p (plein) ou x,y,o (ouvert).
     data-pi="1" : graduations en multiples de π/2. data-noms="f ; g" : légende. */

  var MATHS = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: Math.log,
    sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, floor: Math.floor, E: Math.floor, pow: Math.pow,
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, sh: Math.sinh, ch: Math.cosh, th: Math.tanh,
    arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
    asinh: Math.asinh, acosh: Math.acosh, atanh: Math.atanh, PI: Math.PI, e: Math.E,
    M: function (x) { return x - Math.floor(x); }
  };
  var COULEURS = ["var(--accent)", "#dc2626", "#059669", "#d97706"];

  function pas(etendue) {
    var brut = etendue / 8, p = Math.pow(10, Math.floor(Math.log10(brut))), r = brut / p;
    return (r < 1.5 ? 1 : r < 3.5 ? 2 : r < 7.5 ? 5 : 10) * p;
  }

  function graphe(fig) {
    var bx = fig.dataset.x.split(",").map(Number), by = fig.dataset.y.split(",").map(Number);
    var W = 560, H = 320, m = 28;
    var sx = function (x) { return m + (x - bx[0]) / (bx[1] - bx[0]) * (W - 2 * m); };
    var sy = function (y) { return H - m - (y - by[0]) / (by[1] - by[0]) * (H - 2 * m); };
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("class", "trace");
    function el(nom, attrs, texte) {
      var n = document.createElementNS(ns, nom);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      if (texte != null) n.textContent = texte;
      svg.appendChild(n);
      return n;
    }
    var enPi = fig.dataset.pi === "1";
    var px = enPi ? Math.PI / 2 : pas(bx[1] - bx[0]), py = pas(by[1] - by[0]);
    var x0 = Math.min(Math.max(0, bx[0]), bx[1]), y0 = Math.min(Math.max(0, by[0]), by[1]);
    var k, v, lab;
    for (k = Math.ceil(bx[0] / px); k * px <= bx[1] + 1e-9; k++) {
      v = k * px;
      el("line", { x1: sx(v), x2: sx(v), y1: m, y2: H - m, "class": "grille" });
      if (k !== 0) {
        lab = enPi ? (k % 2 === 0 ? (k / 2 === 1 ? "" : k / 2 === -1 ? "−" : String(k / 2).replace("-", "−")) + "π"
                                  : (k < 0 ? "−" : "") + (Math.abs(k) === 1 ? "" : Math.abs(k)) + "π/2")
                   : String(+v.toFixed(6)).replace("-", "−");
        el("text", { x: sx(v), y: sy(y0) + 14, "class": "grad", "text-anchor": "middle" }, lab);
      }
    }
    for (k = Math.ceil(by[0] / py); k * py <= by[1] + 1e-9; k++) {
      v = k * py;
      el("line", { x1: m, x2: W - m, y1: sy(v), y2: sy(v), "class": "grille" });
      if (k !== 0) el("text", { x: sx(x0) - 5, y: sy(v) + 4, "class": "grad", "text-anchor": "end" }, String(+v.toFixed(6)).replace("-", "−"));
    }
    el("line", { x1: m, x2: W - m, y1: sy(y0), y2: sy(y0), "class": "axe" });
    el("line", { x1: sx(x0), x2: sx(x0), y1: m, y2: H - m, "class": "axe" });
    el("text", { x: W - m + 4, y: sy(y0) + 4, "class": "grad" }, "x");
    el("text", { x: sx(x0) + 5, y: m - 6, "class": "grad" }, "y");

    var noms = (fig.dataset.noms || "").split(";").map(function (s) { return s.trim(); });
    (fig.dataset.f || "").split(";").forEach(function (expr, i) {
      expr = expr.trim();
      if (!expr) return;
      var fn;
      try { fn = new Function(Object.keys(MATHS).join(","), "x", "return (" + expr + ");"); } catch (err) { return; }
      var vals = Object.keys(MATHS).map(function (c) { return MATHS[c]; });
      var N = 900, d = "", prec = null, xprec = null, etendue = by[1] - by[0];
      var val = function (x) {
        var y;
        try { y = fn.apply(null, vals.concat([x])); } catch (err) { y = NaN; }
        return typeof y === "number" && isFinite(y) ? y : NaN;
      };
      // Vrai si f saute entre a et b (la valeur au milieu reste collée à l'un des bords).
      var discontinu = function (a, ya, b, yb, profondeur) {
        if (Math.abs(yb - ya) < etendue * 0.01) return false;
        if (profondeur === 0) return true;
        var mil = (a + b) / 2, ym = val(mil);
        if (isNaN(ym)) return true;
        return Math.abs(ym - ya) < Math.abs(yb - ya) * 0.15 || Math.abs(yb - ym) < Math.abs(yb - ya) * 0.15
          ? discontinu(a, ya, mil, ym, profondeur - 1) || discontinu(mil, ym, b, yb, profondeur - 1)
          : false;
      };
      for (var j = 0; j <= N; j++) {
        var x = bx[0] + (bx[1] - bx[0]) * j / N, y = val(x);
        var ok = !isNaN(y) && y > by[0] - etendue && y < by[1] + etendue;
        if (ok && prec !== null && Math.abs(y - prec) < etendue * 0.6 && !discontinu(xprec, prec, x, y, 6)) d += "L" + sx(x).toFixed(1) + " " + sy(y).toFixed(1);
        else if (ok) d += "M" + sx(x).toFixed(1) + " " + sy(y).toFixed(1);
        prec = ok ? y : null;
        xprec = x;
      }
      el("path", { d: d, "class": "courbe", stroke: COULEURS[i % COULEURS.length] });
      if (noms[i]) el("text", { x: W - m - 4, y: m + 14 + 16 * i, "class": "legende", "text-anchor": "end", fill: COULEURS[i % COULEURS.length] }, noms[i]);
    });

    (fig.dataset.pts || "").split(";").forEach(function (p) {
      var t = p.trim().split(",");
      if (t.length < 2) return;
      el("circle", { cx: sx(+t[0]), cy: sy(+t[1]), r: 4, "class": t[2] === "o" ? "point-ouvert" : "point-plein" });
    });

    fig.insertBefore(svg, fig.firstChild);
  }


  /* ==========================================================================
     Interface des pages (refonte) : sommaire, en-tête, exercices, suivi de lecture.
     ========================================================================== */

  var C = window.Cours || null;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var VUE_COURS = racine.dataset.vue === "cours";
  var main = $("main");
  function ico(nom) { return C ? C.icone(nom) : document.createTextNode(""); }
  function E(tag, attrs, enfants) {
    if (C) return C.el(tag, attrs, enfants);
    var n = document.createElement(tag);
    [].concat(enfants || []).forEach(function (x) { if (x) n.append(x); });
    return n;
  }
  function reduit() { return C ? C.mouvementReduit() : false; }

  function slug(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  /* Ouverture / fermeture animée d'un bloc (hauteur), sans décalage brusque. */
  function animerHauteur(n, ouvrir, fin) {
    if (reduit() || !n.animate) { n.hidden = !ouvrir; if (fin) fin(); return; }
    if (ouvrir) n.hidden = false;
    var h = n.scrollHeight;
    n.style.overflow = "hidden";
    var a = n.animate(ouvrir ? [{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }] : [{ height: h + "px", opacity: 1 }, { height: "0px", opacity: 0 }],
      { duration: Math.min(420, 180 + h * .25), easing: "cubic-bezier(.16,1,.3,1)" });
    a.onfinish = function () { n.style.overflow = ""; if (!ouvrir) n.hidden = true; if (fin) fin(); };
  }
  function deplierDetails(d, ouvrir) {
    var corps = d.querySelector(":scope > .exo-corps");
    if (!corps) { d.open = ouvrir; return; }
    if (ouvrir) { d.open = true; animerHauteur(corps, true); }
    else animerHauteur(corps, false, function () { d.open = false; corps.hidden = false; });
  }

  /* ---------- Sommaire ---------- */
  var titres = [], liensSom = [];
  function ouvrirSommaire(v) {
    var o = v == null ? !racine.classList.contains("som-ouvert") : v;
    racine.classList.toggle("som-ouvert", o);
    if (o) { var a = $(".sommaire a.actif") || $(".sommaire a"); if (a) setTimeout(function () { a.focus({ preventScroll: true }); }, 60); }
  }
  function sommaire() {
    var nav = $(".sommaire");
    titres = $$("main h2");
    if (!nav || !titres.length) return;
    var ol = E("ol");
    liensSom = titres.map(function (h, i) {
      if (!h.id) h.id = slug(h.textContent) || "partie-" + (i + 1);
      var a = E("a", { href: "#" + h.id }, [E("span", { class: "som-n" }, String(i + 1).padStart(2, "0")), E("span", null, h.textContent.trim())]);
      a.addEventListener("click", function () { if (innerWidth < 1180) ouvrirSommaire(false); });
      ol.appendChild(E("li", null, a));
      return a;
    });
    nav.replaceChildren(
      E("p", { class: "som-titre" }, ["Sommaire", E("button", { type: "button", class: "bouton-icone som-fermer", "aria-label": "Fermer le sommaire", onclick: function () { ouvrirSommaire(false); } }, ico("croix"))]),
      ol);
    nav.setAttribute("aria-label", "Sommaire du chapitre");
    var exos = $$("details.exo");
    if (exos.length) {
      var tout = false;
      var b = E("button", { type: "button" }, [ico("oeil"), E("span", null, "Afficher toutes les corrections")]);
      b.addEventListener("click", function () {
        tout = !tout;
        exos.forEach(function (d) { d.open = tout; var c = d.querySelector(".exo-corps > .correction"); if (c) { c.hidden = !tout; var bt = d.querySelector(".exo-voir"); if (bt) majBoutonVoir(bt, tout); } });
        b.lastChild.textContent = tout ? "Masquer toutes les corrections" : "Afficher toutes les corrections";
      });
      nav.appendChild(E("div", { class: "outils" }, b));
    }
    document.body.appendChild(E("div", { class: "voile-som", onclick: function () { ouvrirSommaire(false); } }));
    document.addEventListener("cours:sommaire", function () { ouvrirSommaire(); });
    document.addEventListener("cours:echap", function () { ouvrirSommaire(false); });
    document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest('[data-action="sommaire"]'); if (t) { e.preventDefault(); ouvrirSommaire(); } });
    if (!VUE_COURS) {
      var fab = E("button", { type: "button", class: "fab-som", "data-action": "sommaire" }, [ico("liste"), "Sommaire"]);
      document.body.appendChild(fab);
    }
  }

  /* ---------- En-tête du chapitre ---------- */
  var chemin = C ? C.chemin : "";
  function minutesLecture() {
    var mots = (main ? main.textContent : "").split(/\s+/).length;
    var formules = $$(".katex, pre, figure").length;
    return Math.max(5, Math.round((mots / 190 + formules * .15) / 5) * 5);
  }
  function enteteChapitre() {
    var chap = $(".chap");
    if (!VUE_COURS || !chap || !C) return;
    var h1 = $("h1", chap);
    var exos = $$("details.exo"), prio = exos.filter(function (d) { return /♦/.test(d.querySelector("summary").textContent); }).length;
    var meta = E("div", { class: "chap-meta" }, [
      E("span", null, [ico("horloge"), "≈ " + minutesLecture() + " min"]),
      E("span", null, [ico("liste"), titres.length + " parties"]),
      exos.length ? E("span", null, [ico("idee"), exos.length + " exercice" + (exos.length > 1 ? "s" : "") + (prio ? " · " + prio + " ♦" : "")]) : null
    ]);
    var actions = E("div", { class: "chap-actions" });
    function bouton(cle, nom, icone, cls) {
      var b = E("button", { type: "button", class: "bouton secondaire statut-btn " + cls, "aria-pressed": "false" }, [ico(icone), nom]);
      b.addEventListener("click", function () {
        var ch = C.majChapitre(chemin, function (c) { c.statut = c.statut === cle ? null : cle; c.dernier = Date.now(); });
        majStatut();
        if (ch.statut === "termine") C.toast("Chapitre marqué comme terminé.");
        else if (ch.statut === "revoir") C.toast("Chapitre ajouté à tes chapitres à revoir.");
      });
      actions.appendChild(b);
      return b;
    }
    var bT = bouton("termine", "Terminé", "check", "termine"), bR = bouton("revoir", "À revoir", "revoir", "revoir");
    function majStatut() {
      var ch = C.chapitre(chemin) || {};
      bT.setAttribute("aria-pressed", String(ch.statut === "termine"));
      bR.setAttribute("aria-pressed", String(ch.statut === "revoir"));
      $$(".fin-terminer [data-statut]").forEach(function (b) { b.setAttribute("aria-pressed", String(ch.statut === b.dataset.statut)); });
    }
    window.CoursUI.majStatut = majStatut;
    meta.appendChild(actions);
    if (h1) h1.after(meta);
    majStatut();
    /* Puce de la matière dans le surtitre */
    var st = $(".surtitre", chap);
    C.avecSite(function (site) {
      var m = (site.matieres || []).filter(function (x) { return x.slug === racine.dataset.matiere; })[0];
      if (!m || !st) return;
      st.prepend(E("a", { class: "puce-matiere", href: C.racine + "matiere.html?m=" + encodeURIComponent(m.slug) }, [E("i"), m.nom]));
    });
  }

  /* ---------- Exercices de TD ---------- */
  function majBoutonVoir(b, visible) {
    b.replaceChildren(ico(visible ? "oeil" : "check"), document.createTextNode(visible ? "Masquer la correction" : "Voir la correction"));
    b.classList.toggle("secondaire", visible);
  }
  function exercices() {
    var exos = $$("details.exo");
    if (!exos.length) return;
    var marqueurs = {};
    var ch = C && VUE_COURS ? C.chapitre(chemin) || {} : {};
    var etats = ch.exos || {};
    var compte = {};
    exos.forEach(function (d, i) {
      var sum = d.querySelector(":scope > summary"), corr = d.querySelector(":scope > .correction");
      if (!sum) return;
      var tag = sum.querySelector(".tag");
      var tagTexte = tag ? tag.textContent.trim() : "Ex. " + (i + 1);
      var base = slug(tagTexte.replace("♦", "")) || "exo";
      compte[base] = (compte[base] || 0) + 1;
      var id = base + (compte[base] > 1 ? "-" + compte[base] : "");
      d.dataset.exo = id;
      if (!d.id) d.id = "exo-" + id;
      var prio = /♦/.test(tagTexte);
      var titre = [].filter.call(sum.childNodes, function (n) { return n !== tag; }).map(function (n) { return n.textContent; }).join("").trim();
      sum.replaceChildren.apply(sum, [
        E("span", { class: "exo-num" }, tagTexte.replace(/\s*♦\s*/, "").trim() || "Ex."),
        E("span", { class: "exo-titre" }, titre),
        prio ? E("span", { class: "exo-prio", title: "Exercice prioritaire du TD" }, "♦ Prioritaire") : null,
        E("span", { class: "exo-etat", "aria-hidden": "true" }, ico("check"))
      ].filter(Boolean));
      if (etats[id]) d.dataset.etat = etats[id];
      if (!corr) return;
      /* Corps : énoncé, outils, indice, correction masquée, suivi */
      var corps = E("div", { class: "exo-corps" });
      [].slice.call(d.childNodes).forEach(function (n) { if (n !== sum) corps.appendChild(n); });
      d.appendChild(corps);
      corr.hidden = true;
      var outils = E("div", { class: "exo-outils" });
      /* Indice : les titres des étapes de la correction (la méthode), jamais un résultat.
         On écarte les repères de sous-questions (a), 3 b)…), les formules et tout ce qui contient
         un calcul (=, ←, <, >) ; il faut au moins deux étapes pour que l'indice ait un sens. */
      var etapesTitres = $$(":scope > ol.etapes > li > b:first-child", corr).map(function (b) { return b.textContent.replace(/\s*:\s*$/, "").trim(); });
      var sousQuestion = /^(ex\.?\s*\d+|\(?[a-h]\)|\d+\s*\(?[a-h]\)|[a-h]\s*[–-]\s*[a-h]\)|(app|question|q)\.?\s*\d+|i+\))/i;
      var plan = etapesTitres.filter(function (t) {
        return t.length > 5 && t.length < 70 && /[a-zà-ÿ]{3}/i.test(t) && !sousQuestion.test(t) && !/[=←→<>≤≥≠\\$]|\bALGO\d|^(étape|etape)\s*\d/i.test(t);
      });
      var uniques = plan.filter(function (t, k) { return plan.indexOf(t) === k; });
      var reperes = plan.filter(function (t) { return /^[\wÀ-ÿ'’]+\s+\d+$/.test(t); }).length;
      if (plan.length >= 2 && plan.length === etapesTitres.length && uniques.length === plan.length && reperes < 2) {
        var ind = E("div", { class: "exo-indice", hidden: true }, [E("p", null, "Indice · les étapes de la méthode"), E("ol", null, plan.map(function (t) { return E("li", null, t); }))]);
        var bi = E("button", { type: "button", class: "bouton secondaire petit" }, [ico("idee"), "Indice"]);
        bi.addEventListener("click", function () { var o = ind.hidden; animerHauteur(ind, o); bi.setAttribute("aria-expanded", String(o)); });
        outils.appendChild(bi);
        corr.before(ind);
      }
      var bv = E("button", { type: "button", class: "bouton petit exo-voir" });
      majBoutonVoir(bv, false);
      bv.addEventListener("click", function () {
        var o = corr.hidden;
        animerHauteur(corr, o);
        majBoutonVoir(bv, o);
        if (o) { suivi.hidden = false; if (!d.dataset.etat) marquer("vu"); }
      });
      outils.appendChild(bv);
      if (C && VUE_COURS) outils.appendChild(E("button", { type: "button", class: "bouton secondaire petit", title: "Indices progressifs, notion nécessaire, tuteur pas à pas", onclick: function () { lancerExos(id); } }, [ico("cible"), "S'entraîner (guidé)"]));
      corps.insertBefore(outils, corps.querySelector(".exo-indice") || corr);
      var suivi = E("div", { class: "exo-suivi", hidden: !d.dataset.etat || d.dataset.etat === "vu" ? true : null }, [E("span", null, "Ton bilan :")]);
      var bOk = E("button", { type: "button", class: "bouton secondaire petit reussi", "aria-pressed": String(d.dataset.etat === "fait") }, [ico("check"), "Réussi"]);
      var bRv = E("button", { type: "button", class: "bouton secondaire petit a-revoir", "aria-pressed": String(d.dataset.etat === "revoir") }, [ico("revoir"), "À revoir"]);
      bOk.addEventListener("click", function () { marquer(d.dataset.etat === "fait" ? "vu" : "fait"); });
      bRv.addEventListener("click", function () { marquer(d.dataset.etat === "revoir" ? "vu" : "revoir"); });
      suivi.append(bOk, bRv);
      corps.appendChild(suivi);
      function marquer(v) {
        d.dataset.etat = v;
        bOk.setAttribute("aria-pressed", String(v === "fait"));
        bRv.setAttribute("aria-pressed", String(v === "revoir"));
        if (C && VUE_COURS) C.majChapitre(chemin, function (c) { c.exos = c.exos || {}; c.exos[id] = v; c.dernier = Date.now(); });
      }
      marqueurs[id] = marquer;
      /* Ouverture animée de l'exercice */
      sum.addEventListener("click", function (e) {
        e.preventDefault();
        deplierDetails(d, !d.open);
      });
      d.dataset.pret = "1";
    });
    if (C && VUE_COURS) C.majChapitre(chemin, function (c) { c.nbExos = exos.length; });
    /* Exercices d'abord : le bouton principal du chapitre lance les exercices ; le cours reste une ressource. */
    var main = $("main");
    if (C && VUE_COURS && main) {
      var premiere = $("main > section h2") || $("main h2");
      main.insertBefore(E("div", { class: "exos-dabord" }, [
        E("button", { type: "button", class: "bouton", onclick: function () { lancerExos(null); } }, [ico("cible"), "Commencer les exercices"]),
        E("button", { type: "button", class: "bouton secondaire", onclick: function () { if (premiere) premiere.scrollIntoView({ behavior: reduit() ? "auto" : "smooth" }); } }, [ico("livre"), "Lire le cours"]),
        E("p", null, exos.length + " exercice" + (exos.length > 1 ? "s" : "") + " : tu cherches d'abord. Si tu bloques, « Je bloque » donne des indices progressifs et « Voir la notion nécessaire » n'affiche que la partie utile du cours.")
      ]), main.firstChild);
    }
    function lancerExos(depart) {
      chargerApprentissage(function () {
        var M = window.Moteur, k = chemin.split("/").slice(-2).join("/").split(".html")[0];
        var etat = M.charger(), auj = M.aujourdhui();
        var liste = M.exosDe(k).filter(function (x) { return x.src === "td"; });
        if (!liste.length) { C.toast("Exercices pas encore disponibles pour ce chapitre (lance outils/exercices.py)."); return; }
        /* Ordre : d'abord ceux à revoir ou jamais faits, du plus simple au plus dur (♦ en premier à niveau égal). */
        function rang(x) { var s = etat.it[x.id], m = M.maitriseItem(s, auj); return (s && s.due > auj && m > 0.6 ? 100 : 0) + x.niv * 2 - (x.prio ? 1 : 0); }
        if (!depart) liste.sort(function (a, b) { return rang(a) - rang(b); });
        var exo = depart ? liste.filter(function (x) { return x.id === "exo:" + k + "#" + depart; })[0] || liste[0] : liste[0];
        window.Exercice.ouvrir(exo, {
          etat: etat, liste: liste, titre: (M.chapitres[k] ? M.chapitres[k].nom : "Exercices"),
          similaire: function (x) { return M.similaire(etat, x.id, auj); },
          apresBilan: function (r) { var eid = r.exo.id.split("#")[1]; if (marqueurs[eid]) marqueurs[eid](r.g >= 2 ? "fait" : "revoir"); }
        });
      });
    }
    /* Lien direct vers un exercice : l'ouvrir */
    if (location.hash && /^#exo-/.test(location.hash)) { var cible = document.getElementById(location.hash.slice(1)); if (cible && cible.matches("details.exo")) cible.open = true; }
  }

  /* Vérifications : un paragraphe qui commence par « Vérification » devient une ligne de contrôle. */
  /* Titres d'étapes affichés sur leur propre ligne : la ponctuation qui les suivait (« : », « ; »)
     n'a plus de sens en début de ligne. On la retire à l'affichage (les fichiers ne changent pas). */
  function titresEtapes() {
    $$(".etapes > li > b:first-child").forEach(function (b) {
      if (b.textContent.trim().length <= 5) { b.classList.add("lbl-court"); return; }
      var n = b.nextSibling;
      if (n && n.nodeType === 3 && /^\s*[:;,–—-]\s*/.test(n.textContent)) {
        n.textContent = n.textContent.replace(/^\s*[:;,–—-]\s*/, "");
        if (!b.textContent.trim().endsWith(":")) b.dataset.titre = "";
      }
    });
  }

  /* Typographie française dans les titres : pas de retour à la ligne avant « : ; ! ? ». */
  function espacesInsecables() {
    $$("h1, h2, h3, h4, summary").forEach(function (h) {
      if (/\\\(|\\\[/.test(h.textContent)) return;
      var w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) if (/ [:;!?»]/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/ ([:;!?»])/g, " $1");
    });
  }

  function verifications() {
    espacesInsecables();
    titresEtapes();
    $$(".correction p, .exemple p").forEach(function (p) {
      if (!p.classList.contains("res") && /^\s*(V[ée]rification|V[ée]rif\b|Contr[ôo]le)/.test(p.textContent)) p.classList.add("verif");
    });
  }

  /* ---------- Suivi de lecture et reprise ---------- */
  function suiviLecture() {
    if (!C || !VUE_COURS || !main) return;
    var ch0 = C.chapitre(chemin);
    C.majChapitre(chemin, function (c) { c.dernier = Date.now(); c.titre = document.title; c.nbParties = titres.length; });
    var e = C.lire(); e.dernier = chemin; C.sauver(e);
    var pctMax = (ch0 && ch0.pct) || 0, attente = false, aEcrire = false;
    function mesurer() {
      attente = false;
      var haut = main.getBoundingClientRect().top + scrollY, h = main.offsetHeight;
      var lu = Math.max(0, Math.min(1, (scrollY + innerHeight * .85 - haut) / h));
      racine.style.setProperty("--lu", lu.toFixed(4));
      var pct = Math.round(lu * 100);
      if (pct > pctMax + 1) { pctMax = pct; aEcrire = true; }
      aEcrire = true;
    }
    function ecrire() {
      if (!aEcrire) return;
      aEcrire = false;
      var actif = liensSom.filter(function (a) { return a.classList.contains("actif"); })[0];
      C.majChapitre(chemin, function (c) {
        c.pct = Math.max(c.pct || 0, pctMax);
        c.pos = { y: Math.round(scrollY), h: document.documentElement.scrollHeight, id: actif ? actif.hash.slice(1) : null, t: actif ? actif.lastChild.textContent : null };
        c.dernier = Date.now();
      });
    }
    addEventListener("scroll", function () { if (!attente) { attente = true; requestAnimationFrame(mesurer); } }, { passive: true });
    setInterval(ecrire, 2000);
    addEventListener("pagehide", ecrire);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") ecrire(); });
    mesurer();
    /* Reprise de lecture */
    var pos = ch0 && ch0.pos;
    function reprendre() {
      var cible = pos.id && document.getElementById(pos.id);
      var y = pos.h ? pos.y * document.documentElement.scrollHeight / pos.h : pos.y;
      window.scrollTo({ top: cible && Math.abs(cible.getBoundingClientRect().top + scrollY - y) > 2500 ? cible.getBoundingClientRect().top + scrollY - 80 : y, behavior: "auto" });
    }
    if (location.hash === "#reprendre" && pos) { history.replaceState(null, "", location.pathname + location.search); setTimeout(reprendre, 120); }
    else if (!location.hash && pos && pos.y > 900) {
      setTimeout(function () { C.toast("Reprendre là où tu t'étais arrêté" + (pos.t ? " : « " + pos.t + " »" : "") + " ?", { action: ["Reprendre", reprendre], duree: 7000 }); }, 700);
    }
  }

  /* ---------- Scrollspy, sens du défilement, haut de page ---------- */
  function defilement() {
    var fab = E("button", { type: "button", class: "fab-haut", "aria-label": "Remonter en haut", title: "Remonter en haut (H)" }, ico("haut"));
    fab.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduit() ? "auto" : "smooth" }); });
    document.body.appendChild(fab);
    var dernierY = scrollY, attente = false;
    function suivre() {
      attente = false;
      var y = scrollY;
      fab.classList.toggle("visible", y > innerHeight * 1.4);
      if (Math.abs(y - dernierY) > 6) { racine.classList.toggle("defile-bas", y > dernierY && y > 240); dernierY = y; }
      var barre = $(".barre-cours");
      if (barre) { var h1 = $(".chap h1"); barre.classList.toggle("titre-visible", !!h1 && h1.getBoundingClientRect().bottom < 40); }
      if (titres.length) {
        var actif = titres.filter(function (h) { return h.getBoundingClientRect().top < innerHeight * 0.32; }).pop() || titres[0];
        var k = titres.indexOf(actif);
        liensSom.forEach(function (a, i) { a.classList.toggle("actif", i === k); a.classList.toggle("vu", i < k); });
      }
    }
    addEventListener("scroll", function () { if (!attente) { attente = true; requestAnimationFrame(suivre); } }, { passive: true });
    suivre();
  }

  /* ---------- Révisions : brouillon de réponse, mode concentration ---------- */
  function brouillons() {
    if (!C) return;
    $$(".exo-p").forEach(function (art) {
      var id = art.dataset.id || art.id;
      if (!id || art.querySelector(".ma-reponse")) return;
      var cle = chemin + "#" + id;
      var notes = (C.lire().notes || {});
      var ta = E("textarea", { class: "ma-reponse-champ", rows: "3", placeholder: "Écris ta réponse ou ton raisonnement ici (sauvegardé automatiquement)…" });
      ta.value = notes[cle] || "";
      var t;
      ta.addEventListener("input", function () {
        clearTimeout(t);
        t = setTimeout(function () { var e = C.lire(); e.notes = e.notes || {}; if (ta.value.trim()) e.notes[cle] = ta.value; else delete e.notes[cle]; C.sauver(e); }, 400);
      });
      var bloc = E("details", { class: "ma-reponse" }, [E("summary", null, [ico("idee"), ta.value ? "Ma réponse (brouillon enregistré)" : "Noter ma réponse"]), ta]);
      if (ta.value) bloc.open = false;
      var apres = art.querySelector(":scope > .indice") || art.querySelector(":scope > .enonce");
      if (apres) apres.after(bloc);
    });
  }
  function concentration() {
    if (document.body.dataset.page !== "seance") return;
    var chap = $(".chap");
    if (!chap) return;
    var actif = sessionStorage.getItem("cours-concentration") === "1";
    racine.classList.toggle("concentration", actif);
    var b = E("button", { type: "button", class: "bouton secondaire petit bouton-concentration", "aria-pressed": String(actif) }, [ico("cible"), "Mode concentration"]);
    b.addEventListener("click", function () {
      actif = !actif;
      racine.classList.toggle("concentration", actif);
      b.setAttribute("aria-pressed", String(actif));
      try { sessionStorage.setItem("cours-concentration", actif ? "1" : "0"); } catch (e) { /* sans effet */ }
      if (C) C.toast(actif ? "Mode concentration : menu et sommaire masqués." : "Mode concentration désactivé.");
    });
    var h1 = $("h1", chap);
    if (h1) h1.after(E("div", { class: "chap-outils" }, b));
  }

  /* Espaces de révision : recherche et réglages accessibles partout */
  function outilsFlottants() {
    if (!C || VUE_COURS || !$(".prepa-nav")) return;
    document.body.appendChild(E("div", { class: "outils-flottants" }, [
      E("button", { type: "button", class: "bouton-icone", "data-action": "recherche", "aria-label": "Rechercher", title: "Rechercher (⌘K)" }, ico("loupe")),
      E("button", { type: "button", class: "bouton-icone", "data-action": "reglages", "aria-label": "Réglages d'affichage", title: "Réglages d'affichage" }, ico("reglages"))
    ]));
  }

  window.CoursUI = { sommaire: ouvrirSommaire, deplier: deplierDetails, animerHauteur: animerHauteur, majStatut: function () {} };

  /* --- Impression : tout déplier ----------------------------------------------- */

  window.addEventListener("beforeprint", function () {
    document.querySelectorAll("details").forEach(function (d) { d.open = true; });
    document.querySelectorAll(".exo-corps > .correction").forEach(function (c) { c.hidden = false; });
  });

  document.querySelectorAll("pre.algo").forEach(colorier);
  document.querySelectorAll("pre.python").forEach(colorierPython);
  document.querySelectorAll("figure.graphe").forEach(graphe);
  sommaire();
  verifications();
  exercices();
  enteteChapitre();
  defilement();
  suiviLecture();
  brouillons();
  concentration();
  outilsFlottants();
  formules();
})();
