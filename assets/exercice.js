/* Mes cours — lecteur d'exercices « exercices d'abord ».
   Utilisé dans les chapitres (bouton « Commencer les exercices ») et dans la page Révision (séances).
   Trois façons de travailler un exercice :
   - Seul : tu cherches. « Je bloque » donne 5 indices de plus en plus précis (notion → formule → méthode →
     prochaine étape → début de résolution), la correction seulement si tu la demandes ;
   - Pas à pas (tuteur) : « comment commencerais-tu ? », puis chaque étape comparée à la correction,
     avec une aide adaptée au type d'erreur (calcul, formule, méthode, énoncé, prérequis…) ;
   - Exemple résolu : la correction déroulée étape par étape, puis un exercice semblable à faire seul.
   Le cours n'est jamais obligatoire : « Voir la notion nécessaire » n'affiche que la partie utile.
   Ta tentative est gardée (moteur, localStorage) : tu peux fermer et revenir sans rien perdre.
   Aucune IA intégrée : les boutons ChatGPT / Claude préparent la question et ouvrent le site (gratuit, sans clé). */
(function () {
  "use strict";
  var C = window.Cours;
  if (!C || window.Exercice) return;
  var el = C.el, ico = C.icone;
  var NIVEAUX = ["", "Compréhension", "Application directe", "Intermédiaire", "Approfondi", "Complexe", "Type examen", "Inédit, plusieurs notions"];
  var LIB_IND = ["La notion", "La propriété ou la formule", "La méthode", "La prochaine étape", "Le début de la résolution"];
  var CATS_ORDRE = ["calcul", "formule", "cours", "methode", "enonce", "prerequis", "raisonnement"];

  if (!document.querySelector("link[data-ej]")) document.head.appendChild(el("link", { rel: "stylesheet", href: C.racine + "assets/exercice.css?v=2", "data-ej": "1" }));

  /* ---------- Outils ---------- */
  var KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/", katexPret = null;
  var OPT = {
    delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }],
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"], throwOnError: false,
    macros: { "\\R": "\\mathbb{R}", "\\N": "\\mathbb{N}", "\\Z": "\\mathbb{Z}", "\\Q": "\\mathbb{Q}", "\\C": "\\mathbb{C}", "\\K": "\\mathbb{K}",
      "\\e": "\\mathrm{e}", "\\i": "\\mathrm{i}", "\\j": "\\mathrm{j}", "\\d": "\\mathrm{d}" }
  };
  function maths(n) {
    if (!n || !/\\\(|\\\[/.test(n.textContent)) return;
    if (!katexPret) katexPret = window.renderMathInElement ? Promise.resolve() : new Promise(function (ok) {
      if (!document.querySelector('link[href*="katex.min.css"]')) document.head.appendChild(el("link", { rel: "stylesheet", href: KATEX + "katex.min.css" }));
      function charger(src, suite) { var s = document.createElement("script"); s.src = src; s.onload = suite; s.onerror = suite; document.head.appendChild(s); }
      if (window.katex) charger(KATEX + "contrib/auto-render.min.js", ok);
      else charger(KATEX + "katex.min.js", function () { charger(KATEX + "contrib/auto-render.min.js", ok); });
    });
    if (C && C.aerer) C.aerer(n);
    katexPret.then(function () { try { if (window.renderMathInElement) window.renderMathInElement(n, OPT); } catch (e) { /* formule laissée en texte */ } });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function bloc(cls, html) { var d = document.createElement("div"); d.className = cls; d.innerHTML = html || ""; return d; }
  function premier(html, sel) { var t = document.createElement("template"); t.innerHTML = html || ""; var b = t.content.querySelector(sel); return b ? b.outerHTML : null; }
  function bouton(texte, cls, f, icone) { return el("button", { type: "button", class: "bouton " + (cls || ""), onclick: f }, [icone ? ico(icone) : null, texte]); }
  function mmss(s) { return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  /* Texte brut avec les formules en LaTeX (pour les questions envoyées à une IA). */
  function enTexte(html) {
    var d = document.createElement("div");
    d.innerHTML = html || "";
    d.querySelectorAll(".katex").forEach(function (k) {
      var a = k.querySelector('annotation[encoding="application/x-tex"]');
      k.replaceWith(a ? "\\(" + a.textContent + "\\)" : k.textContent);
    });
    d.querySelectorAll("br,p,li,div,tr,h4,pre").forEach(function (b) { b.append("\n"); });
    return d.textContent.replace(/[ \t ]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  }
  function copier(t) {
    if (window.CoursIA && window.CoursIA.copier) return window.CoursIA.copier(t);
    var ta = el("textarea", { style: { position: "fixed", opacity: "0" } }); ta.value = t; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) { /* sans effet */ }
    ta.remove();
  }
  function externe(site, t) {
    if (window.CoursIA && window.CoursIA.ouvrirExterne) return window.CoursIA.ouvrirExterne(site, t);
    copier(t);
    window.open(site === "chatgpt" ? "https://chatgpt.com/" : "https://claude.ai/new", "_blank", "noopener");
    C.toast("Question copiée : colle-la dans la conversation (⌘ V).", { duree: 5000 });
  }

  /* ---------- Indices : 5 niveaux, rédigés (exo.ind) ou construits depuis la correction et le cours ---------- */
  function plan(exo) {
    var titres = (exo.et || []).map(function (e) { return e[0]; });
    var sousQ = /^(ex\.?\s*\d+|\(?[a-h]\)|\d+\s*\(?[a-h]?\)?|[a-h]\s*[–-]\s*[a-h]\)|(app|question|q)\.?\s*\d+|i+\))/i;
    var ok = titres.filter(function (t) { return t && t.length > 5 && t.length < 80 && /[a-zà-ÿ]{3}/i.test(t) && !sousQ.test(t) && !/[=←→<>≤≥≠\\$]/.test(t); });
    return ok.length >= 2 && ok.length === titres.length ? ok : null;
  }
  function indices(exo, notions) {
    if (exo.ind && exo.ind.length) return exo.ind.slice(0, 5).map(function (h, i) { return { t: LIB_IND[i] || "Indice " + (i + 1), h: h }; });
    var nh = notions.map(function (n) { return n.h; }).join(""), res = [];
    var idee = premier(nh, ".bloc.astuce") || premier(nh, "p");
    res.push({ t: LIB_IND[0], h: (notions.length ? "<p>Cet exercice utilise : <b>" + notions.map(function (n) { return esc(n.t); }).join("</b>, <b>") + "</b>.</p>" : "<p>Demande-toi d'abord de quelle notion du chapitre il s'agit.</p>") + (idee || "") });
    var prop = exo.ast || premier(nh, ".bloc.prop") || premier(nh, ".bloc.def") || premier(nh, ".bloc.methode");
    res.push({ t: LIB_IND[1], h: prop || "<p>Écris sur ta feuille la définition ou la formule du cours qui correspond (bouton « Voir la notion nécessaire »).</p>" });
    var p = plan(exo);
    res.push({ t: LIB_IND[2], h: exo.meth ? "<p>" + esc(exo.meth) + "</p>"
      : p ? "<p>Les étapes de la méthode :</p><ol>" + p.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol>"
      : premier(nh, ".bloc.methode") || "<p>Note ce qui est <b>donné</b> et ce qui est <b>demandé</b>, puis cherche la propriété du cours qui relie les deux.</p>" });
    var e1 = exo.et && exo.et[0];
    res.push({ t: LIB_IND[3], h: e1 && e1[0] && !/^\W*\d|^[a-h]\s*\)/i.test(e1[0])
      ? "<p>Commence par : <b>" + esc(e1[0]) + "</b>. Fais seulement cette étape.</p>"
      : "<p>Fais seulement la première étape (ou la première sous-question), puis compare avec l'indice suivant.</p>" });
    if (e1) res.push({ t: LIB_IND[4], h: e1[1] });
    return res;
  }

  /* ---------- Le lecteur ---------- */
  /* o : { etat, mode ("seul"|"pas"|"exemple"), sansAide, masquerChapitre, suivant(res), libelleSuivant,
           similaire(exo) → exo, changer(exo, mode), apresBilan(res), fermer() } */
  function rendre(boite, exo, o) {
    o = o || {};
    var M = window.Moteur, etat = o.etat || M.charger();
    var ancien = etat.br[exo.id];
    var br = ancien && !ancien.fin ? ancien : (etat.br[exo.id] = { t: "", ind: 0, no: 0, cor: 0, sec: 0 });
    var toutes = (M.notions[exo.k] || []), notions = toutes.filter(function (n) { return (exo.no || []).indexOf(n.id) >= 0; });
    var IND = indices(exo, notions), fini = false, minuteur, tSave;
    var actifMs = 0, t0 = Date.now(), sec0 = br.sec || 0;
    function tic() { if (!document.hidden) actifMs += Date.now() - t0; t0 = Date.now(); }
    function secondes() { return sec0 + Math.round(actifMs / 1000); }
    function sauver(vite) { br.sec = secondes(); clearTimeout(tSave); if (vite) M.sauver(etat); else tSave = setTimeout(function () { M.sauver(etat); }, 400); }
    document.addEventListener("visibilitychange", tic);

    var chrono = el("b", null, mmss(sec0));
    var mode = o.sansAide ? "seul" : o.mode || "seul";
    var tete = el("div", { class: "ej-tete" }, [
      el("span", { class: "ej-puce", style: { "--c": "var(--m-" + exo.m + ", var(--accent))" } }, (M.NOMS[exo.m] || exo.m) + (o.masquerChapitre ? "" : " · " + exo.ch)),
      el("span", { class: "ej-niv", "data-n": exo.niv }, "Niveau " + exo.niv + " · " + NIVEAUX[exo.niv]),
      exo.src === "examen" ? el("span", { class: "ej-prio" }, "Type examen") : exo.prio ? el("span", { class: "ej-prio" }, "♦ TD") : null,
      el("span", { class: "ej-chrono", title: "Temps passé sur cet exercice" }, [ico("chrono"), chrono])
    ]);
    var titre = el("h3", { class: "ej-titre" }, o.masquerChapitre ? "Exercice" + (exo.num ? " · " + exo.num : "") : [exo.num ? exo.num + " — " : "", exo.titre || ""]);
    var enonce = bloc("ej-enonce", exo.e);
    var zone = el("div", { class: "ej-zone" });
    var racine = el("div", { class: "exo-joueur" }, [tete, titre]);
    if (!o.sansAide) racine.appendChild(el("div", { class: "ej-modes" }, [
      C.segment([["seul", "Seul"], ["pas", "Pas à pas (tuteur)"], ["exemple", "Exemple résolu"]], mode, function (v) { mode = v; dessiner(); })
    ]));
    racine.append(enonce, zone, aideIA());
    boite.replaceChildren(racine);
    maths(titre); maths(enonce);
    minuteur = setInterval(function () { tic(); chrono.textContent = mmss(secondes()); }, 1000);
    dessiner();

    function dessiner() {
      zone.replaceChildren();
      if (mode === "pas") modePas(); else if (mode === "exemple") modeExemple(); else modeSeul();
    }

    /* ----- Seul ----- */
    function modeSeul() {
      var ta = el("textarea", { class: "ej-tentative", rows: "5", placeholder: "Ta démarche, même incomplète. Elle est gardée si tu fermes la page.", "aria-label": "Ta tentative" });
      ta.value = br.t || "";
      ta.addEventListener("input", function () { br.t = ta.value; sauver(); });
      var liste = el("div", { class: "ej-indices" });
      var corr = el("div", { class: "ej-correction", hidden: true });
      var bil = el("div", { class: "ej-bilan", hidden: true });
      var bInd = bouton("", "secondaire", indiceSuivant, "idee");
      var bNot = bouton("Voir la notion nécessaire", "secondaire", ouvrirNotion, "livre");
      var bCor = bouton("J'ai fini : voir la correction", "", function () { demanderCorrection(false); }, "check");
      var outils = el("div", { class: "ej-outils" }, o.sansAide ? [bCor] : [bInd, bNot, bCor]);
      zone.append.apply(zone, [el("label", { class: "ej-lbl" }, "Ta tentative"), ta, champReponse(), outils, liste, corr, bil].filter(Boolean));
      for (var i = 0; i < br.ind; i++) montrerIndice(i, false);
      majInd();
      if (br.cor) demanderCorrection(true);

      function majInd() {
        var n = br.ind;
        bInd.replaceChildren(ico("idee"), document.createTextNode(n >= IND.length ? "Plus d'indices" : n ? "Encore bloqué · indice " + (n + 1) + "/" + IND.length : "Je bloque · indice 1/" + IND.length));
        bInd.disabled = n >= IND.length;
      }
      function indiceSuivant() { if (br.ind >= IND.length) return; montrerIndice(br.ind, true); br.ind++; majInd(); sauver(); }
      function montrerIndice(i, anime) {
        var x = IND[i], c = el("div", { class: "ej-indice" + (anime ? " neuf" : "") }, [el("p", { class: "ej-indice-t" }, "Indice " + (i + 1) + " · " + x.t), bloc("ej-indice-h", x.h)]);
        liste.appendChild(c); maths(c);
        if (anime && c.scrollIntoView) c.scrollIntoView({ block: "nearest", behavior: C.mouvementReduit() ? "auto" : "smooth" });
      }
      function demanderCorrection(direct) {
        if (!direct && !br.cor && !o.sansAide && br.ind === 0 && secondes() < 90 && !corr.dataset.confirme) {
          corr.dataset.confirme = "1";
          var alerte = el("div", { class: "ej-alerte" }, [
            el("p", null, "Tu viens de commencer. Chercher encore un peu (même sans trouver) fait beaucoup plus progresser que lire la correction."),
            el("div", { class: "ej-outils" }, [bouton("Un indice d'abord", "secondaire petit", function () { alerte.remove(); indiceSuivant(); }, "idee"),
              bouton("Voir quand même", "fantome petit", function () { alerte.remove(); demanderCorrection(false); })])
          ]);
          outils.after(alerte);
          return;
        }
        br.cor = 1; sauver();
        corr.hidden = false;
        corr.replaceChildren(el("h4", { class: "ej-corr-t" }, "Correction"), bloc("ej-corr-h", exo.c), exo.grille && exo.grille.length ? bareme() : null);
        maths(corr);
        bCor.hidden = true;
        if (!fini) bilan(bil);
        if (!direct && corr.scrollIntoView) corr.scrollIntoView({ block: "start", behavior: C.mouvementReduit() ? "auto" : "smooth" });
      }
    }
    function bareme() {
      return el("div", { class: "ej-bareme" }, [el("p", { class: "ej-indice-t" }, "Barème de l'examen blanc"),
        el("ul", null, exo.grille.map(function (g) { var li = el("li", null, [el("b", null, g[0] + " pt"), " "]); li.appendChild(bloc("", g[1])); return li; }))]);
    }
    /* Réponse attendue (questions d'examen blanc) : vérifiée tout de suite, sans montrer la solution. */
    function champReponse() {
      if (exo.typ !== "num" && exo.typ !== "qcm") return null;
      var res = el("span", { class: "ej-verdict", "aria-live": "polite" }), champ;
      if (exo.typ === "num") champ = el("input", { type: "text", class: "ej-champ", inputmode: "text", placeholder: exo.ph || "ex. 2,5 · -pi/3 · sqrt(2)/2", "aria-label": exo.lab || "Ta réponse" });
      else champ = el("div", { class: "ej-qcm" }, (exo.opt || []).map(function (op) {
        var lab = el("label", null, [el("input", { type: "radio", name: "ej-" + exo.id, value: op[0] })]); lab.appendChild(bloc("", op[1])); return lab;
      }));
      var b = bouton("Vérifier", "secondaire petit", function () {
        var v = exo.typ === "num" ? champ.value : ((champ.querySelector("input:checked") || {}).value || "");
        if (!v) return;
        var juste = exo.typ === "num" ? M.numJuste(v, exo.rep, exo.tol) : v === exo.rep;
        br.v = juste ? 1 : 0; sauver();
        res.textContent = juste ? "✔ Juste" : "✘ Pas encore : cherche l'erreur avant de regarder la correction.";
        res.className = "ej-verdict " + (juste ? "ok" : "ko");
      });
      var w = el("div", { class: "ej-reponse" }, [el("span", { class: "ej-lbl" }, exo.lab || "Ta réponse"), champ, b, res]);
      maths(w);
      return w;
    }

    /* ----- Bilan : ce que tu avais trouvé AVANT la correction ----- */
    function bilan(boiteBilan, impose) {
      boiteBilan.hidden = false;
      boiteBilan.replaceChildren();
      var aide = Math.max(br.ind, br.no ? 1 : 0);
      if (impose) return enregistrer(impose.res, impose.conf, impose.cat, impose.note);
      var choix = [["seul", "Trouvé seul", "check"], ["aide", "Trouvé avec des indices", "idee"], ["partiel", "En partie", "revoir"], ["rate", "Pas trouvé", "croix"]];
      var suite = el("div", { class: "ej-bilan-suite" });
      boiteBilan.append(el("p", { class: "ej-bilan-q" }, "Avant de regarder la correction, tu avais :"),
        el("div", { class: "ej-choix" }, choix.map(function (c) {
          var b = bouton(c[1], "secondaire", function () { choisir(c[0]); }, c[2]);
          if (c[0] === "seul" && aide) { b.disabled = true; b.title = "Tu as utilisé des indices ou la notion : c'est « avec des indices »."; }
          return b;
        })), suite);
      if (exo.typ && br.v != null) boiteBilan.appendChild(el("p", { class: "ej-doux" }, "Ta réponse vérifiée était " + (br.v ? "juste." : "fausse.")));
      function choisir(r) {
        suite.replaceChildren();
        if (r === "seul") {
          suite.append(el("p", { class: "ej-bilan-q" }, "Et c'était :"), el("div", { class: "ej-choix" }, [
            bouton("Facile", "secondaire petit", function () { enregistrer("seul", "facile"); }),
            bouton("Sûr de moi", "secondaire petit", function () { enregistrer("seul", "sur"); }),
            bouton("Pas sûr", "secondaire petit", function () { enregistrer("seul", "hesite"); })]));
        } else if (r === "aide") enregistrer("aide", "");
        else {
          var auto = M.classerExo(br.ind), cat = auto;
          var chips = el("div", { class: "ej-chips" }, CATS_ORDRE.map(function (k) {
            var b = el("button", { type: "button", class: "ej-chip", "aria-pressed": String(k === auto) }, M.CATS[k]);
            b.addEventListener("click", function () { cat = k; [].forEach.call(chips.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); });
            return b;
          }));
          var note = el("textarea", { class: "ej-tentative petit", rows: "2", placeholder: "Où as-tu bloqué ? (facultatif, utile pour « Mes erreurs » et pour demander à une IA)" });
          suite.append(el("p", { class: "ej-bilan-q" }, "Qu'est-ce qui a coincé ? (proposé d'après les aides utilisées, change si besoin)"), chips, note,
            el("div", { class: "ej-choix" }, [bouton("Enregistrer", "", function () { br.note = note.value; enregistrer(r, "", cat, note.value); }, "check")]));
        }
      }
    }
    function enregistrer(res, conf, cat, note) {
      if (fini) return;
      fini = true;
      tic();
      var aide = Math.max(br.ind, br.no ? 1 : 0), sec = secondes();
      var g = M.noteExo(res, aide, conf);
      var s = M.noter(etat, exo.id, g, { aide: aide, sec: sec, conf: conf });
      if (res === "partiel" || res === "rate") M.noterErreur(etat, { id: exo.id, cat: cat || M.classerExo(aide), ma: (br.t || "").slice(0, 600), note: note || "" });
      br.fin = 1; br.res = res;
      sauver(true);
      if (o.apresBilan) o.apresBilan({ res: res, g: g, exo: exo });
      var dans = M.ecart(M.aujourdhui(), s.due);
      /* Transfert : un exercice DIFFÉRENT de la même notion, à réussir sans aide pour valider la compétence. */
      var tx = g < 2 ? (o.transfertPrevu ? o.transfertPrevu() : M.transfertPour(etat, exo.id)) : null;
      var noms = notions.length ? "« " + notions.map(function (n) { return n.t; }).join(" », « ") + " »" : "cette compétence";
      /* Prérequis : si l'on a bloqué sur une notion de base d'un chapitre précédent, un exercice ciblé dessus. */
      var pre = (res === "partiel" || res === "rate") && (cat === "prerequis" || M.prerequisFragiles(etat, exo.k, M.aujourdhui()).length) ? M.prerequisCible(etat, exo.k) : null;
      var zoneFin = el("div", { class: "ej-fin" }, [
        el("p", { class: "ej-fin-t" }, [ico(g >= 2 ? "check" : "revoir"), g >= 2 ? " Bravo, réussi sans aide." : res === "partiel" ? " Enregistré : réussi en partie, l'erreur est dans « Mes erreurs »." : g === 1 ? " Enregistré : réussi avec aide, à consolider." : " Enregistré dans « Mes erreurs »."]),
        el("p", { class: "ej-doux" }, "Il reviendra " + (dans <= 1 ? "demain" : "dans " + dans + " jours") + " (répétition espacée)" + (g < 2 ? " ; pour valider la compétence, il faudra réussir un exercice semblable sans aide." : ".")),
        o.masquerChapitre ? el("p", { class: "ej-doux" }, "C'était : " + exo.ch + (notions.length ? " — " + notions.map(function (n) { return n.t; }).join(", ") : "") + ". Retiens comment tu l'as reconnu.") : null,
        tx ? el("div", { class: "ej-transfert" }, [
          el("p", { class: "ej-indice-t" }, "Exercice de transfert"),
          el("p", null, "Pour valider " + noms + ", réussis un exercice différent, sans aucune aide : " + (tx.titre || tx.ch) + " (niveau " + tx.niv + ")." + (o.transfertPrevu ? " Il arrive juste après dans ta séance." : "")),
          o.transfertPrevu || !o.changer ? null : el("div", { class: "ej-choix" }, [bouton("Faire l'exercice de transfert", "", function () { o.changer(tx, "seul"); }, "cible")])
        ]) : null,
        pre ? el("div", { class: "ej-transfert" }, [
          el("p", { class: "ej-indice-t" }, "Prérequis à retravailler"),
          el("p", null, "Notion de base la plus fragile : « " + pre.nom + " » (" + pre.chap + "). Un exercice simple dessus avant de refaire celui-ci."),
          o.changer ? el("div", { class: "ej-choix" }, [bouton("Exercice ciblé sur ce prérequis", "secondaire", function () { o.changer(pre.exo, "seul"); }, "livre")]) : null
        ]) : null,
        el("div", { class: "ej-choix" }, [
          o.similaire && !tx ? bouton("Exercice semblable", g < 2 ? "" : "secondaire", function () { var x = o.similaire(exo); if (x && o.changer) o.changer(x, "seul"); else C.toast("Pas d'autre exercice semblable dans ce chapitre."); }, "revoir") : null,
          o.suivant ? bouton(o.libelleSuivant || "Continuer", g < 2 ? "secondaire" : "", function () { o.suivant({ res: res, g: g }); }, "droite") : null
        ])
      ]);
      var cible = zone.querySelector(".ej-bilan") || zone;
      cible.hidden = false;
      cible.replaceChildren(zoneFin);
      maths(zoneFin);
    }

    /* ----- Pas à pas (tuteur) ----- */
    function modePas() {
      var etapes = exo.et && exo.et.length ? exo.et : [["", exo.c]];
      var fil = el("div", { class: "ej-fil" }), erreurs = [];
      zone.appendChild(fil);
      var ta0 = el("textarea", { class: "ej-tentative", rows: "3", placeholder: "Par exemple : « je mets sous forme exponentielle puis j'utilise Moivre »" });
      var c0 = carte("Comment commencerais-tu ?", "Écris l'idée ou la méthode que tu utiliserais. Pas besoin de calculer.", [ta0]);
      var b0 = bouton("Je propose", "", function () {
        b0.remove(); ta0.readOnly = true;
        var m = el("div", { class: "ej-sol" }, [el("p", { class: "ej-indice-t" }, "La méthode attendue"), bloc("", IND[2].h)]);
        c0.appendChild(m); maths(m);
        c0.appendChild(el("p", { class: "ej-bilan-q" }, "Ton idée ressemblait-elle à ça ?"));
        c0.appendChild(el("div", { class: "ej-choix" }, [
          bouton("Oui", "secondaire petit", function () { verrou(c0); etape(0); }),
          bouton("En partie", "secondaire petit", function () { aideDepart(); }),
          bouton("Non", "secondaire petit", function () { erreurs.push("methode"); aideDepart(); })
        ]));
      });
      c0.appendChild(el("div", { class: "ej-choix" }, [b0]));
      function aideDepart() {
        verrou(c0);
        var a = carte("Ce qu'il fallait repérer", "", [bloc("", IND[0].h), bloc("", IND[1].h)]);
        a.appendChild(el("div", { class: "ej-choix" }, [bouton("Voir la notion nécessaire", "secondaire petit", ouvrirNotion, "livre"), bouton("On avance étape par étape", "petit", function () { verrou(a); etape(0); }, "droite")]));
        maths(a);
      }
      function etape(i) {
        if (i >= etapes.length) return finPas();
        var e = etapes[i], ta = el("textarea", { class: "ej-tentative", rows: "3", placeholder: "Ton résultat pour cette étape" });
        var c = carte("Étape " + (i + 1) + " sur " + etapes.length + (e[0] && !/^\W*\d/.test(e[0]) ? " — " + e[0] : ""), "Fais cette étape (sur ta feuille ou ici), puis compare.", [ta]);
        var bComp = bouton("Comparer avec la correction", "", comparer, "oeil");
        var actions = el("div", { class: "ej-choix" }, [bComp]);
        c.appendChild(actions);
        var sol = el("div", { class: "ej-sol", hidden: true }, [el("p", { class: "ej-indice-t" }, "La correction de cette étape"), bloc("", e[1])]);
        c.insertBefore(sol, actions);
        maths(sol);
        function comparer() {
          sol.hidden = false;
          actions.replaceChildren(
            bouton("J'ai trouvé pareil", "secondaire petit", function () { verrou(c); etape(i + 1); }, "check"),
            bouton("C'est différent", "secondaire petit", different, "croix"));
        }
        function different() {
          actions.replaceChildren();
          var chips = el("div", { class: "ej-chips" }, CATS_ORDRE.map(function (k) {
            return el("button", { type: "button", class: "ej-chip", onclick: function () { chips.remove(); erreurs.push(k); remede(k, c, i, ta, sol, actions); } }, M.CATS[k]);
          }));
          c.insertBefore(el("p", { class: "ej-bilan-q" }, "D'où vient la différence ?"), actions);
          c.insertBefore(chips, actions);
        }
      }
      function remede(k, c, i, ta, sol, actions) {
        var R = {
          calcul: [bloc("", "<p>Refais ce calcul <b>ligne par ligne</b>, sans sauter d'étape : signes, priorités, puissances, fractions. Repère la <b>première</b> ligne où ton calcul diffère de la correction. Astuce : teste avec une valeur simple pour vérifier.</p>")],
          formule: [bloc("", "<p>Écris la formule sur ta feuille <b>avant</b> de l'appliquer :</p>" + IND[1].h)],
          cours: [bloc("", "<p>La notion n'est pas encore claire : lis seulement la partie utile, puis reviens.</p>" + IND[0].h), bouton("Voir la notion nécessaire", "secondaire petit", ouvrirNotion, "livre")],
          methode: [bloc("", "<p>Demande-toi : qu'est-ce que l'énoncé <b>donne</b> ? qu'est-ce qu'il <b>demande</b> ? Quelle méthode relie les deux ?</p>" + IND[2].h)],
          enonce: [bloc("", "<p>Relis l'énoncé lentement : souligne ce qui est <b>donné</b> et ce qui est <b>demandé</b> (unités, conditions, « montrer que » ou « calculer »).</p>")],
          prerequis: prerequis(),
          raisonnement: [bloc("", "<p>Chaque « donc » doit s'appuyer sur une propriété du cours. Laquelle justifie ce passage dans la correction ? Écris-la, puis vérifie qu'elle s'applique bien ici (hypothèses).</p>")]
        }[k];
        if (k === "enonce") { enonce.classList.remove("flash"); void enonce.offsetWidth; enonce.classList.add("flash"); enonce.scrollIntoView({ block: "center", behavior: "smooth" }); }
        var r = el("div", { class: "ej-remede" }, [el("p", { class: "ej-indice-t" }, "Aide · " + M.CATS[k])].concat(R));
        c.insertBefore(r, actions);
        maths(r);
        actions.replaceChildren(
          bouton("Réessayer cette étape", "petit", function () { r.remove(); sol.hidden = true; c.querySelectorAll(".ej-bilan-q").forEach(function (x) { x.remove(); }); actions.replaceChildren(bouton("Comparer avec la correction", "", function () { sol.hidden = false; actions.replaceChildren(bouton("J'ai trouvé pareil", "secondaire petit", function () { verrou(c); etape(i + 1); }, "check"), bouton("Continuer quand même", "fantome petit", function () { verrou(c); etape(i + 1); })); }, "oeil")); ta.focus(); }, "revoir"),
          bouton("Continuer", "fantome petit", function () { verrou(c); etape(i + 1); }, "droite"));
      }
      function finPas() {
        var cat = erreurs.length ? erreurs.slice().sort(function (a, b) { return erreurs.filter(function (x) { return x === b; }).length - erreurs.filter(function (x) { return x === a; }).length; })[0] : "";
        var f = carte(erreurs.length ? "Exercice terminé, avec " + erreurs.length + " étape" + (erreurs.length > 1 ? "s" : "") + " à reprendre" : "Exercice terminé : toutes les étapes justes", "En mode guidé, l'exercice compte comme « réussi avec aide ». Pour valider la compétence, refais un exercice semblable en mode Seul.", []);
        var b = el("div", { class: "ej-bilan" });
        f.appendChild(b);
        if (!fini) bilan(b, { res: erreurs.length ? "partiel" : "aide", conf: "", cat: cat, note: erreurs.length ? "Pas à pas : " + erreurs.map(function (x) { return M.CATS[x]; }).join(", ") : "" });
      }
      function carte(t, sous, enfants) {
        var c = el("div", { class: "ej-carte" }, [el("p", { class: "ej-carte-t" }, t), sous ? el("p", { class: "ej-doux" }, sous) : null].concat(enfants || []));
        fil.appendChild(c);
        if (c.scrollIntoView && fil.children.length > 1) c.scrollIntoView({ block: "nearest", behavior: C.mouvementReduit() ? "auto" : "smooth" });
        return c;
      }
      function verrou(c) { c.classList.add("fait"); c.querySelectorAll("button").forEach(function (b) { if (!b.closest(".ej-remede")) b.disabled = true; }); c.querySelectorAll("textarea").forEach(function (t) { t.readOnly = true; }); }
    }

    /* ----- Exemple résolu ----- */
    function modeExemple() {
      var etapes = exo.et && exo.et.length ? exo.et : [["", exo.c]], i = 0;
      var liste = el("ol", { class: "ej-exemple" });
      var b = bouton("Étape suivante", "", suivante, "droite");
      zone.append(el("p", { class: "ej-doux" }, "Lis chaque étape et demande-toi POURQUOI on la fait avant de passer à la suivante. Ensuite, tu feras un exercice semblable seul."), liste, el("div", { class: "ej-choix" }, [b]));
      if (exo.ast) { var a = bloc("ej-sol", exo.ast); zone.insertBefore(a, liste); maths(a); }
      suivante();
      function suivante() {
        if (i >= etapes.length) {
          b.remove();
          var fin = el("div", { class: "ej-fin" }, [el("p", { class: "ej-fin-t" }, "À toi maintenant."),
            el("p", { class: "ej-doux" }, "Un exemple lu ne compte pas comme réussi : fais un exercice semblable sans regarder."),
            el("div", { class: "ej-choix" }, [
              o.similaire ? bouton("Faire un exercice semblable seul", "", function () { var x = o.similaire(exo); if (x && o.changer) o.changer(x, "seul"); else { mode = "seul"; dessiner(); } }, "droite") : null,
              bouton("Refaire celui-ci seul", "secondaire", function () { mode = "seul"; br.ind = 0; br.cor = 0; dessiner(); racine.querySelectorAll(".segment button").forEach(function (x, k) { x.setAttribute("aria-pressed", String(k === 0)); }); })])]);
          zone.appendChild(fin);
          return;
        }
        var e = etapes[i], li = el("li", { class: "ej-carte" }, [e[0] ? el("p", { class: "ej-carte-t" }, e[0]) : null, bloc("", e[1])]);
        liste.appendChild(li); maths(li);
        i++;
        if (i >= etapes.length) b.replaceChildren(ico("check"), document.createTextNode("J'ai compris toutes les étapes"));
      }
    }

    /* ----- La notion nécessaire (sans quitter l'exercice) ----- */
    function prerequis() {
      return (M.PRE[exo.k] || []).map(function (p) {
        var b = M.bilanChap(etat, p, M.aujourdhui()), ch = M.chapitres[p];
        return el("p", null, [el("a", { href: C.racine + "matieres/" + p + ".html", target: "_blank" }, "Prérequis : " + (ch ? ch.nom : p)),
          b && b.maitrise != null ? " — maîtrise " + Math.round(100 * b.maitrise) + " %" : " — pas encore travaillé"]);
      });
    }
    function ouvrirNotion() {
      br.no = 1; sauver();
      var feuille = el("div", { class: "ej-notion", role: "dialog", "aria-label": "La notion nécessaire" });
      var corps = el("div", { class: "ej-notion-corps" });
      var retour = bouton("Retourner à l'exercice", "", fermerN, "gauche");
      feuille.append(el("div", { class: "ej-notion-tete" }, [el("b", null, "La notion nécessaire"), retour]), corps);
      function montrer(liste) {
        corps.replaceChildren();
        liste.forEach(function (n) {
          var art = el("section", { class: "ej-notion-partie" }, [el("h4", null, n.t)]);
          art.appendChild(bloc("cours-extrait", n.h));
          art.appendChild(el("a", { class: "ej-doux", href: C.racine + (M.chapitres[exo.k] ? M.chapitres[exo.k].href : "") + "#" + n.id, target: "_blank" }, "Ouvrir le chapitre à cet endroit ↗"));
          corps.appendChild(art);
        });
        var pre = prerequis();
        if (pre.length) corps.appendChild(el("div", { class: "ej-pre" }, [el("p", { class: "ej-indice-t" }, "Si une notion de base te manque")].concat(pre)));
        corps.querySelectorAll("details.exo").forEach(function (d) { d.remove(); });
        maths(corps);
        corps.scrollTop = 0;
      }
      if (notions.length) montrer(notions);
      else {
        corps.appendChild(el("p", { class: "ej-doux" }, "Quelle partie du chapitre veux-tu revoir ?"));
        corps.appendChild(el("div", { class: "ej-choix colonne" }, toutes.map(function (n) { return bouton(n.t, "secondaire", function () { montrer([n]); }); })));
      }
      racine.appendChild(feuille);
      requestAnimationFrame(function () { feuille.classList.add("ouverte"); retour.focus(); });
      function fermerN() { feuille.classList.remove("ouverte"); setTimeout(function () { feuille.remove(); }, 220); }
      ctrl.fermerNotion = fermerN;
    }

    /* ----- IA externe (sans clé) ----- */
    function question(avecCorrection) {
      var vus = IND.slice(0, br.ind).map(function (x) { return x.t; });
      return [
        "Je suis étudiant en 1re année d'école d'ingénieurs (Efrei). Je travaille un exercice de " + (M.NOMS[exo.m] || exo.m) + ", chapitre « " + exo.ch + " »" + (notions.length ? ", notion : " + notions.map(function (n) { return n.t; }).join(", ") : "") + ".",
        "", "ÉNONCÉ :", enTexte(exo.e),
        "", "MA TENTATIVE :", (br.t || "").trim() || "(je n'ai encore rien écrit)",
        "", "OÙ JE BLOQUE : " + ((br.note || "").trim() || "je ne sais pas comment continuer."),
        "Aides déjà vues sur mon site : " + (vus.length ? vus.join(", ") : "aucune") + " ; correction " + (br.cor ? "lue" : "pas encore lue") + ".",
        avecCorrection ? "\nLA CORRECTION DE MON COURS :\n" + enTexte(exo.c) : "",
        "", "Agis comme un professeur particulier : ne me donne pas la solution complète tout de suite. Dis-moi si ma démarche est juste, identifie précisément mon erreur (calcul, formule, méthode, compréhension de l'énoncé, prérequis…), puis donne-moi UN indice pour que je trouve la suite moi-même. Réponds en français, avec les mêmes notations que l'énoncé, étape par étape, et vérifie chaque calcul."
      ].join("\n").replace(/\n{3,}/g, "\n\n");
    }
    function aideIA() {
      return el("div", { class: "ej-ia" }, [
        el("span", { class: "ej-doux" }, "Encore bloqué ? Le site prépare ta question (énoncé, ta tentative, les aides vues) pour une IA gratuite. Rien n'est envoyé sans toi."),
        el("div", { class: "ej-choix" }, [
          bouton("Demander à ChatGPT", "fantome petit", function () { externe("chatgpt", question(!!br.cor)); }, "ia"),
          bouton("Demander à Claude", "fantome petit", function () { externe("claude", question(!!br.cor)); }, "ia"),
          bouton("Copier le contexte", "fantome petit", function () { copier(question(true)); C.toast("Contexte copié (exercice, tentative, correction) : colle-le où tu veux."); }, "fiche")
        ])
      ]);
    }

    var ctrl = {
      detruire: function () { tic(); clearInterval(minuteur); document.removeEventListener("visibilitychange", tic); if (!fini) sauver(true); },
      fermerNotion: null, exo: exo
    };
    return ctrl;
  }

  /* ---------- En plein écran (chapitres) ---------- */
  /* o : comme rendre(), plus liste (exercices du chapitre), titre */
  function ouvrir(exo, o) {
    o = Object.assign({}, o || {});
    var liste = o.liste || [exo], i = Math.max(0, liste.indexOf(exo)), ctrl;
    var fond = el("div", { class: "ej-ecran", role: "dialog", "aria-modal": "true", "aria-label": "Exercices" });
    var pos = el("span", { class: "ej-pos" });
    var bPrec = el("button", { type: "button", class: "bouton-icone", "aria-label": "Exercice précédent", onclick: function () { aller(i - 1); } }, ico("gauche"));
    var bSuiv = el("button", { type: "button", class: "bouton-icone", "aria-label": "Exercice suivant", onclick: function () { aller(i + 1); } }, ico("droite"));
    var barre = el("div", { class: "ej-barre" }, [
      el("button", { type: "button", class: "bouton-icone", "aria-label": "Fermer (Échap)", onclick: fermer }, ico("croix")),
      el("span", { class: "ej-barre-titre" }, o.titre || "Exercices"), liste.length > 1 ? bPrec : null, liste.length > 1 ? pos : null, liste.length > 1 ? bSuiv : null
    ]);
    var boite = el("div", { class: "ej-boite" });
    fond.append(barre, boite);
    document.body.appendChild(fond);
    document.documentElement.classList.add("ej-ouvert");
    var opts = Object.assign({}, o, {
      changer: function (x, mode) { var k = liste.indexOf(x); if (k < 0) { liste.splice(i + 1, 0, x); k = i + 1; } aller(k, mode); },
      suivant: i < liste.length - 1 || o.suivant ? function (r) { if (i < liste.length - 1) aller(i + 1); else if (o.suivant) o.suivant(r); } : null,
      libelleSuivant: "Exercice suivant"
    });
    aller(i);
    function aller(k, mode) {
      if (k < 0 || k >= liste.length) return;
      if (ctrl) ctrl.detruire();
      i = k;
      pos.textContent = (i + 1) + " / " + liste.length;
      bPrec.disabled = i === 0; bSuiv.disabled = i === liste.length - 1;
      opts.mode = mode || o.mode;
      opts.suivant = i < liste.length - 1 ? function () { aller(i + 1); } : (o.suivant || null);
      ctrl = rendre(boite, liste[i], opts);
      boite.scrollTop = 0;
    }
    function clavier(e) {
      if (e.key !== "Escape") return;
      if (fond.querySelector(".ej-notion.ouverte") && ctrl.fermerNotion) ctrl.fermerNotion(); else fermer();
      e.stopPropagation();
    }
    document.addEventListener("keydown", clavier, true);
    function fermer() {
      if (ctrl) ctrl.detruire();
      document.removeEventListener("keydown", clavier, true);
      fond.remove();
      document.documentElement.classList.remove("ej-ouvert");
      if (o.surFermeture) o.surFermeture();
    }
    return { fermer: fermer, aller: aller };
  }

  window.Exercice = { rendre: rendre, ouvrir: ouvrir, maths: maths, enTexte: enTexte, indices: indices, NIVEAUX: NIVEAUX, copier: copier, externe: externe };
})();
