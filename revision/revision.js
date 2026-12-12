/* Mes cours — page Révision : le centre d'entraînement.
   - Tableau de bord : que travailler aujourd'hui et pourquoi, préparation aux contrôles (avec incertitude),
     bilan du jour et de la semaine, plan adaptatif des 7 jours, carte des compétences (7 dimensions,
     prérequis), erreurs récurrentes, examens blancs, modes d'entraînement, sauvegarde.
   - Séance : QCM (avec niveau de confiance), cartes de mémoire (rappel actif, Feynman), exercices rédigés
     (lecteur assets/exercice.js), entrelacés ; une erreur revient dans la séance puis quelques jours après.
   - Mes erreurs : toutes les erreurs, classées, à refaire ; corrigées seulement après une réussite sans aide.
   - Examen blanc et diagnostic : revision/examen.js.
   Tout le calcul (répétition espacée, maîtrise, priorités) est dans assets/moteur.js. */
(function () {
  "use strict";
  var C = window.Cours, M = window.Moteur, X = window.Exercice, app = document.getElementById("rv-app");
  if (!C || !M || !X || !app) return;
  var el = C.el, ico = C.icone, NOMS = M.NOMS;
  var PL = window.PLANNING || { examens: [], jours: [] };
  M.examens(PL.examens || []);
  var auj = M.aujourdhui(), etat = M.charger();
  M.sauver(etat);
  var TITRES = { transferts: "Exercices de transfert", jour: "Séance du jour", rapide: "Révision rapide", chapitre: "Entraînement par chapitre", matiere: "Entraînement par matière", difficiles: "Questions difficiles",
    erreurs: "Mes erreurs", inedites: "Questions inédites", sansaide: "Mode sans aide", cartes: "Cartes de mémoire", exos: "Exercices", refaire: "Refaire" };

  /* ---------- Petits outils ---------- */
  function reg(k, d) { var v = etat.reg[k]; return v == null ? d : v; }
  function setReg(k, v) { etat.reg[k] = v; M.sauver(etat); }
  function couleur(m) { return "var(--m-" + m + ", var(--accent))"; }
  function pc(x) { return Math.round(100 * (x || 0)) + " %"; }
  function pct(x) { return Math.max(0, Math.min(100, Math.round(100 * (x || 0)))) + "%"; }
  function pluriel(n, mot, motP) { return n + " " + (n > 1 ? motP || mot + "s" : mot); }
  function lien(href) { return "../" + href; }
  function bouton(t, cls, f, i) { return el("button", { type: "button", class: "bouton " + (cls || ""), onclick: f }, [i ? ico(i) : null, t]); }
  function html(tag, cls, h) { return el(tag, { class: cls, html: h || "" }); }
  function melanger(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function duree(sec) { var m = Math.round((sec || 0) / 60); return m < 60 ? m + " min" : Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0"); }
  function jourCourt(d) { return new Date(d + "T12:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }); }
  function dans(n) { return n === 0 ? "aujourd'hui" : n === 1 ? "demain" : "dans " + n + " jours"; }
  function chiffre(v, l) { return el("div", { class: "rv-chiffre" }, [el("b", null, String(v)), el("span", null, l)]); }
  function section(titre, sous, contenu, cls) {
    return el("section", { class: "rv-section " + (cls || "") }, [el("h2", null, titre), sous ? el("p", { class: "rv-doux" }, sous) : null].concat(contenu));
  }
  function matieres() { var p = {}; M.chapitresDe().forEach(function (c) { p[c.m] = 1; }); return Object.keys(NOMS).filter(function (m) { return p[m] && !reg("off", {})[m]; }); }
  function nomChap(k) { return M.chapitres[k] ? M.chapitres[k].nom : k; }
  var clavierFn = null;
  function clavier(f) { if (clavierFn) document.removeEventListener("keydown", clavierFn); clavierFn = f; if (f) document.addEventListener("keydown", f); }

  /* ---------- Navigation ---------- */
  function route() {
    var h = decodeURIComponent(location.hash.replace(/^#/, "")), p = h.split("?"), q = {};
    (p[1] || "").split("&").forEach(function (kv) { var a = kv.split("="); if (a[0]) q[a[0]] = a.slice(1).join("="); });
    clavier(null);
    window.scrollTo(0, 0);
    etat = M.charger();
    if (p[0] === "seance") return lancerSeance(q);
    if (p[0] === "erreurs") return vueErreurs();
    if ((p[0] === "examen" || p[0] === "diagnostic") && window.Examen) return window.Examen.ouvrir(app, { etat: etat, mode: p[0], m: q.m, aller: aller });
    tableau();
  }
  function aller(h) { if (location.hash.replace(/^#/, "") === h) route(); else location.hash = h; }
  window.addEventListener("hashchange", route);

  /* ======================= TABLEAU DE BORD ======================= */
  function tableau() {
    document.title = "Révision — Mes cours";
    var se = M.seance(etat, { auj: auj, minutes: reg("min", 30), off: reg("off", {}) });
    app.replaceChildren.apply(app, [hero(se), sectionExamens(), sectionBilan(), sectionPlan(), sectionNotions(), sectionCompetences(), sectionErreurs(), sectionExamensBlancs(), sectionModes(), ressources(), sectionSauvegarde(), commentCaMarche()].filter(Boolean));
    X.maths(app);
  }

  function hero(se) {
    var types = { qcm: 0, carte: 0, exo: 0 }, raisons = [], dues = M.dues(etat, auj).length, jj = etat.jours[auj] || {};
    se.items.forEach(function (x) {
      types[M.index[x.id].type]++;
      var r = x.raison.indexOf(" · ") >= 0 ? x.raison.split(" · ").slice(1).join(" · ") : x.raison;
      if (raisons.indexOf(r) < 0 && raisons.length < 3) raisons.push(r);
    });
    var contenu = [types.exo && pluriel(types.exo, "exercice rédigé", "exercices rédigés"), types.qcm && types.qcm + " QCM", types.carte && pluriel(types.carte, "carte de mémoire", "cartes de mémoire")].filter(Boolean);
    var choixDuree = C.segment([["15", "15 min"], ["30", "30 min"], ["45", "45 min"], ["60", "1 h"]], String(reg("min", 30)), function (v) { setReg("min", +v); tableau(); });
    return el("section", { class: "rv-hero" }, [
      el("p", { class: "rv-surtitre" }, new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })),
      el("h1", null, "Qu'est-ce que je travaille aujourd'hui ?"),
      el("p", { class: "rv-hero-phrase" }, se.items.length ? "Ta séance est prête : " + contenu.join(", ") + (dues ? " (dont " + pluriel(dues, "révision due", "révisions dues") + ")" : "") + ". Choisie selon tes contrôles, tes lacunes et ce que tu risques d'oublier." : "Rien d'urgent : choisis un mode d'entraînement plus bas."),
      raisons.length ? el("div", { class: "rv-pourquoi" }, [el("p", { class: "rv-mini-t" }, "Pourquoi ces choix ?"), el("ul", null, raisons.map(function (r) { return el("li", null, r); }))]) : null,
      el("div", { class: "rv-hero-actions" }, [bouton("Commencer ma séance", "grand", function () { aller("seance?mode=jour&min=" + reg("min", 30)); }, "cible"), choixDuree]),
      jj.f ? el("p", { class: "rv-doux" }, "Déjà aujourd'hui : " + pluriel(jj.f, "élément") + ", " + pc(jj.ok / jj.f) + " réussis, " + pc(jj.sa / jj.f) + " sans aide, " + duree(jj.sec) + " de travail effectif.") : null
    ]);
  }

  function jauge(bas, haut) {
    return el("div", { class: "rv-jauge", role: "img", "aria-label": "Préparation entre " + pc(bas) + " et " + pc(haut) }, [
      el("span", { class: "rv-jauge-bas", style: { width: pct(bas) } }), el("span", { class: "rv-jauge-haut", style: { left: pct(bas), width: pct(haut - bas) } })]);
  }
  function sectionExamens() {
    var l = (PL.examens || []).filter(function (e) { return e.date >= auj && M.chapitresDe(e.m).length; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 3);
    if (!l.length) return null;
    return section("Suis-je prêt pour mes prochains contrôles ?", "Ce n'est pas une note prédite : c'est la part du programme que tu sais refaire aujourd'hui d'après tes réponses. La fourchette est large tant que tu n'as pas travaillé tous les chapitres.",
      [el("div", { class: "rv-grille" }, l.map(function (e) {
        var b = M.bilanMatiere(etat, e.m, auj), r = M.risques(etat, e.m, auj).slice(0, 3), n = M.ecart(auj, e.date);
        var couv = b.chapitres.reduce(function (s, c) { return s + c.couverture; }, 0) / Math.max(1, b.chapitres.length);
        return el("article", { class: "rv-carte rv-examen", style: { "--c": couleur(e.m) } }, [
          el("div", { class: "rv-carte-tete" }, [el("b", null, e.t), el("span", { class: "rv-pastille" }, n === 0 ? "Aujourd'hui" : "J−" + n)]),
          jauge(b.bas, b.haut),
          el("p", { class: "rv-doux" }, "Préparation : entre " + pc(b.bas) + " et " + pc(b.haut) + " · fiabilité " + (couv < 0.3 ? "faible" : couv < 0.7 ? "moyenne" : "bonne") + " (" + pc(couv) + " du programme testé)"),
          el("p", { class: "rv-mini-t" }, "Si le contrôle était aujourd'hui, tu risquerais de perdre des points sur :"),
          el("ol", { class: "rv-risques" }, r.map(function (x) { return el("li", null, [el("b", null, x.nom), x.raisons.length ? " — " + x.raisons.join(" ; ") : ""]); })),
          el("div", { class: "rv-actions" }, [bouton("Séance ciblée", "petit", function () { aller("seance?mode=matiere&m=" + e.m + "&min=" + reg("min", 30)); }, "cible"),
            bouton("Examen blanc", "secondaire petit", function () { aller("examen?m=" + e.m); }, "chrono")])
        ]);
      }))]);
  }

  function recommandations(s0, s1) {
    var r = [], rec = M.recurrentes(etat), dues = M.dues(etat, auj).length;
    if (dues) r.push("Fais d'abord tes " + pluriel(dues, "révision due", "révisions dues") + " : c'est aujourd'hui que tu risques de les oublier.");
    var ex = (PL.examens || []).filter(function (e) { return e.date >= auj && M.chapitresDe(e.m).length; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
    if (ex) {
      var risk = M.risques(etat, ex.m, auj)[0];
      if (risk) r.push(NOMS[ex.m] + " (" + ex.t + " " + dans(M.ecart(auj, ex.date)) + ") : travaille en priorité « " + risk.nom + " »" + (risk.raisons.length ? " (" + risk.raisons[0] + ")" : "") + ".");
      var dernier = etat.ex.filter(function (x) { return x.m === ex.m && x.type !== "diagnostic"; }).slice(-1)[0];
      if (M.ecart(auj, ex.date) <= 10 && (!dernier || M.ecart(dernier.j, auj) > 5)) r.push("Fais un examen blanc chronométré (" + NOMS[ex.m] + "), sans aide : c'est le meilleur test de ta préparation.");
    }
    var aide = 0, nb = 0;
    M.exos.forEach(function (x) { var s = etat.it[x.id]; if (s && s.h.length) { nb++; if (s.h[s.h.length - 1][2] > 0) aide++; } });
    if (nb >= 5 && aide / nb >= 0.6) r.push("Tu réussis surtout avec des indices : avant « Je bloque », cherche au moins 5 minutes et écris une piste, même fausse. C'est cet effort qui fait progresser.");
    rec.cats.forEach(function (c) {
      if (c[1] < 3) return;
      if (c[0] === "calcul") r.push("Erreurs de calcul fréquentes (" + c[1] + ") : écris chaque étape sur une ligne, puis vérifie le résultat autrement (valeur simple, ordre de grandeur, unités).");
      if (c[0] === "formule") r.push("Formules oubliées (" + c[1] + ") : fais le mode « Cartes de mémoire » chaque jour, 10 minutes suffisent.");
      if (c[0] === "methode") r.push("Méthodes mal choisies (" + c[1] + ") : fais les séances entrelacées (Séance du jour) et, à chaque exercice, dis-toi d'abord quelle méthode tu vas utiliser et pourquoi.");
      if (c[0] === "cours") r.push("Notions mal comprises (" + c[1] + ") : utilise « Voir la notion nécessaire » puis explique la notion avec tes mots (cartes Feynman).");
      if (c[0] === "raisonnement") r.push("Raisonnements fragiles (" + c[1] + ") : en mode « Pas à pas », justifie chaque « donc » par une propriété du cours.");
    });
    if (s1.f && s0.f) r.push("Cette semaine : " + pluriel(s0.f, "élément") + " (" + (s0.f >= s1.f ? "+" : "") + (s0.f - s1.f) + " par rapport à la semaine dernière), réussite " + pc(s0.ok / s0.f) + " (" + pc(s1.ok / s1.f) + " la semaine dernière).");
    if (!M.serie(etat, auj) && !(etat.jours[auj] || {}).f) r.push("Une séance de 15 minutes aujourd'hui suffit pour garder le rythme : la régularité compte plus que la durée.");
    return r.length ? r : ["Commence par une séance du jour : le tableau de bord s'affinera avec tes réponses."];
  }
  function activite() {
    var jours = [], max = 1;
    for (var i = 13; i >= 0; i--) { var d = M.plus(auj, -i), j = etat.jours[d] || {}; jours.push([d, j.f || 0, j.ok || 0]); max = Math.max(max, j.f || 0); }
    return el("div", { class: "rv-activite", role: "img", "aria-label": "Activité des 14 derniers jours" }, jours.map(function (j) {
      return el("div", { class: "rv-barre", title: jourCourt(j[0]) + " : " + j[1] + " éléments, " + j[2] + " réussis" }, [
        el("div", { class: "rv-barre-fond" }, el("span", { style: { height: pct(j[1] / max) } }, el("i", { style: { height: j[1] ? pct(j[2] / j[1]) : "0%" } }))), el("small", null, j[0].slice(8))]);
    }));
  }
  function sectionBilan() {
    var s0 = M.semaine(etat, auj, 0), s1 = M.semaine(etat, auj, 1), tm = M.tempsMoyenExo(etat);
    var demain = M.dues(etat, auj, M.plus(auj, 1)).length - M.dues(etat, auj).length;
    return section("Mon bilan", "Ta progression réelle : ce que tu réussis, surtout sans aide, et pas le temps passé.", [
      el("div", { class: "rv-chiffres" }, [
        chiffre(M.serie(etat, auj), "jours de suite"), chiffre(s0.f ? pc(s0.ok / s0.f) : "—", "réussite (7 jours)"),
        chiffre(s0.f ? pc(s0.sa / s0.f) : "—", "sans aide (7 jours)"), chiffre(duree(s0.sec), "travail effectif (7 j)"),
        chiffre(tm ? duree(tm) : "—", "par exercice"), chiffre(demain, "à revoir demain")]),
      activite(),
      el("h3", null, "Mes recommandations"),
      el("ul", { class: "rv-reco" }, recommandations(s0, s1).map(function (t) { return el("li", null, t); }))
    ]);
  }

  function dispo(date) {
    var j = (PL.jours || []).filter(function (x) { return x.date === date; })[0];
    return j && j.total != null ? j.total : reg("dispo", 90);
  }
  function sectionPlan() {
    var p = M.plan(etat, { auj: auj, jours: 7, dispo: dispo });
    var choix = el("select", { class: "rv-select", "aria-label": "Temps disponible les jours sans planning" }, [30, 45, 60, 90, 120, 150].map(function (v) { return el("option", { value: v, selected: v === reg("dispo", 90) }, duree(v * 60)); }));
    choix.addEventListener("change", function () { setReg("dispo", +choix.value); tableau(); });
    return section("Mon plan des 7 prochains jours", "Recalculé chaque jour d'après tes résultats : si tu prends du retard ou si une notion devient fragile, le plan se réorganise tout seul. Priorités : prérequis, notions fragiles, contrôles proches, ce que tu risques d'oublier.", [
      el("p", { class: "rv-doux" }, ["Temps par soir (quand ton planning Efrei ne le précise pas) : ", choix]),
      el("ol", { class: "rv-plan" }, p.map(function (j) {
        return el("li", { class: j.date === auj ? "auj" : "" }, [
          el("div", { class: "rv-plan-j" }, [el("b", null, j.date === auj ? "Aujourd'hui" : jourCourt(j.date)), el("span", null, j.minutes ? duree(j.minutes * 60) : "repos")]),
          el("ul", null, j.taches.map(function (t) {
            return el("li", { style: { "--c": couleur(t.m || "x") } }, [el("b", null, t.min + " min · "), t.t, el("small", null, t.pourquoi),
              t.k && t.k.length && j.date === auj ? bouton("Lancer", "petit secondaire", function () { aller("seance?mode=" + (t.k.length > 1 ? "matiere&m=" + t.m : "chapitre") + "&k=" + t.k.join(",") + "&min=" + t.min); }, "cible") : null]);
          }))
        ]);
      })),
      el("p", { class: "rv-doux" }, el("a", { href: "../planning/index.html" }, "Mon emploi du temps et le planning du soir (Efrei) →"))
    ]);
  }

  /* Compétences par notion : maîtrise réelle (réussites SANS aide, sur des exercices et des niveaux différents). */
  function sectionNotions() {
    var ms = matieres(), comps = M.competences(etat, null, auj).filter(function (c) { return ms.indexOf(c.m) >= 0; });
    var tr = M.transferts(etat, auj).filter(function (t) { return ms.indexOf(t.m) >= 0 && t.exo; });
    var seul = 0, aide = 0;
    M.exos.forEach(function (x) {
      var s = etat.it[x.id];
      if (!s || !s.h.length || ms.indexOf(x.m) < 0) return;
      if (s.h.some(function (h) { return h[1] >= 2 && !h[2]; })) seul++; else if (s.h.some(function (h) { return h[1] >= 1; })) aide++;
    });
    var groupes = [["maitrisee", "maitrise", "Maîtrisées (réussies seul)"], ["acquisition", "en-cours", "En cours d'acquisition"], ["faible", "fragile", "Faibles"]];
    function detail(c) {
      var t = [];
      if (c.seul) t.push(pluriel(c.seul, "exercice réussi seul", "exercices réussis seul"));
      if (c.aide) t.push(c.aide + " avec aide ou en partie");
      if (c.rate) t.push(c.rate + " raté" + (c.rate > 1 ? "s" : ""));
      if (c.niveaux.length) t.push("niveau" + (c.niveaux.length > 1 ? "x " : " ") + c.niveaux.join(", ") + " sans aide");
      return t.join(" · ");
    }
    function carteComp(c, cls) {
      return el("div", { class: "rv-chap " + cls }, [
        el("div", { class: "rv-chap-t" }, [el("b", null, c.nom)]),
        el("small", { class: "rv-doux" }, NOMS[c.m] + " · " + c.chap),
        el("small", null, detail(c)),
        c.transfert ? el("small", { class: "rv-alerte" }, "Transfert à réussir sans aide") : null,
        c.statut === "acquisition" && !c.transfert && c.seul < 2 ? el("small", { class: "rv-doux" }, "Il faut 2 exercices différents réussis sans aide (2 niveaux si possible).") : null
      ].filter(Boolean));
    }
    var nb = {}; comps.forEach(function (c) { nb[c.statut] = (nb[c.statut] || 0) + 1; });
    var contenu = [
      el("div", { class: "rv-chiffres" }, [chiffre(nb.maitrisee || 0, "maîtrisées"), chiffre(nb.acquisition || 0, "en acquisition"), chiffre(nb.faible || 0, "faibles"), chiffre(seul, "exercices réussis seul"), chiffre(aide, "réussis avec aide seulement")]),
      tr.length ? el("div", { class: "rv-transferts" }, [
        el("p", { class: "rv-mini-t" }, pluriel(tr.length, "transfert", "transferts") + " à valider : un exercice différent, réussi sans aide"),
        el("ul", { class: "rv-liste" }, tr.slice(0, 5).map(function (t) { return el("li", null, [el("b", null, t.nom), " — " + NOMS[t.m] + " · " + nomChap(t.k)]); })),
        el("div", { class: "rv-actions" }, [bouton("Faire les transferts", "", function () { aller("seance?mode=transferts"); }, "cible")])
      ]) : null
    ];
    groupes.forEach(function (g) {
      var l = comps.filter(function (c) { return c.statut === g[0]; }).sort(function (a, b) { return a.der < b.der ? 1 : -1; });
      if (!l.length) return;
      contenu.push(el("p", { class: "rv-mini-t" }, g[2] + " (" + l.length + ")"));
      contenu.push(el("div", { class: "rv-chaps" }, l.slice(0, 6).map(function (c) { return carteComp(c, g[1]); })));
      if (l.length > 6) contenu.push(el("details", { class: "rv-plie" }, [el("summary", null, "Voir les " + (l.length - 6) + " autres"), el("div", { class: "rv-chaps" }, l.slice(6).map(function (c) { return carteComp(c, g[1]); }))]));
    });
    if (!comps.some(function (c) { return c.tentes; })) contenu.push(el("p", { class: "rv-doux" }, "Fais quelques exercices : chaque notion apparaîtra ici dès ta première tentative."));
    return section("Compétences (par notion)", (nb.nouvelle || 0) + " notions pas encore évaluées · une réussite avec indice ne compte pas comme maîtrise", contenu.filter(Boolean));
  }
  function sectionCompetences() {
    var ms = matieres();
    return section("Carte des compétences", "Un chapitre n'est « maîtrisé » que s'il est réussi sans aide, sur des exercices, et qu'il tient dans le temps. Les prérequis fragiles sont signalés.",
      ms.map(function (m) {
        var b = M.bilanMatiere(etat, m, auj), e = b.examen;
        var d = el("details", { class: "rv-matiere", style: { "--c": couleur(m) }, open: e && e.dans <= 14 ? true : null }, [
          el("summary", null, [el("b", null, NOMS[m]), el("span", { class: "rv-doux" }, (e ? e.t + " " + dans(e.dans) + " · " : "") + "préparation " + pc(b.bas) + "–" + pc(b.haut))]),
          el("div", { class: "rv-dims" }, M.DIMS.map(function (dm) {
            var v = b.dims[dm[0]];
            return el("div", { class: "rv-dim" }, [el("span", null, dm[1]), el("div", { class: "rv-dim-barre" }, el("i", { style: { width: v ? pct(v.v) : "0%" } })), el("small", null, v ? pc(v.v) + " · " + v.n : "pas de données")]);
          })),
          el("div", { class: "rv-chaps" }, b.chapitres.map(function (c) {
            var pf = M.prerequisFragiles(etat, c.k, auj);
            return el("article", { class: "rv-chap " + c.statut }, [
              el("div", { class: "rv-chap-tete" }, [el("b", null, c.nom), el("span", { class: "rv-statut" }, M.STATUTS[c.statut])]),
              el("div", { class: "rv-dim-barre" }, el("i", { style: { width: c.maitrise == null ? "0%" : pct(c.maitrise) } })),
              el("small", null, (c.maitrise == null ? "pas encore travaillé" : "maîtrise " + pc(c.maitrise)) + " · " + pc(c.couverture) + " testé" + (c.nbExos ? " · " + c.sansAide + "/" + c.exige + " exercice(s) sans aide" : "") + (c.dues ? " · " + c.dues + " à revoir" : "")),
              pf.length ? el("small", { class: "rv-alerte" }, "Prérequis à consolider : " + pf.map(function (p) { return p.nom; }).join(", ")) : null,
              el("div", { class: "rv-actions" }, [bouton("S'entraîner", "petit", function () { aller("seance?mode=chapitre&k=" + c.k + "&min=" + reg("min", 30)); }, "cible"),
                el("a", { class: "bouton fantome petit", href: lien(c.href) }, [ico("livre"), "Chapitre"])])
            ]);
          }))
        ]);
        return d;
      }));
  }

  function sectionErreurs() {
    var ouv = M.erreursOuvertes(etat), rec = M.recurrentes(etat);
    if (!etat.err.length) return section("Mes erreurs", "Chaque erreur est gardée, classée, et revient quelques jours plus tard pour vérifier qu'elle est vraiment corrigée.", [el("p", { class: "rv-doux" }, "Aucune erreur enregistrée pour l'instant.")]);
    var max = rec.cats.length ? rec.cats[0][1] : 1;
    return section("Mes erreurs", ouv.length + " erreur" + (ouv.length > 1 ? "s" : "") + " pas encore corrigée" + (ouv.length > 1 ? "s" : "") + " · " + etat.err.filter(function (e) { return e.ok; }).length + " corrigée(s) (réussies sans aide, au moins deux jours après).", [
      el("div", { class: "rv-cats" }, rec.cats.map(function (c) { return el("div", { class: "rv-dim" }, [el("span", null, M.CATS[c[0]] || c[0]), el("div", { class: "rv-dim-barre ko" }, el("i", { style: { width: pct(c[1] / max) } })), el("small", null, String(c[1]))]); })),
      rec.chapitres.length ? el("p", { class: "rv-doux" }, "Chapitres concernés : " + rec.chapitres.slice(0, 4).map(function (c) { return nomChap(c[0]) + " (" + c[1] + ")"; }).join(", ")) : null,
      el("div", { class: "rv-actions" }, [bouton("Séance « Mes erreurs »", "", function () { aller("seance?mode=erreurs"); }, "revoir"), bouton("Voir toutes mes erreurs", "secondaire", function () { aller("erreurs"); }, "liste")])
    ]);
  }

  function sectionExamensBlancs() {
    var l = etat.ex.filter(function (x) { return x.type !== "diagnostic"; });
    var contenu = [el("div", { class: "rv-actions" }, [bouton("Nouvel examen blanc", "", function () { aller("examen"); }, "chrono"), bouton("Diagnostic de niveau", "secondaire", function () { aller("diagnostic"); }, "cible")])];
    if (l.length) {
      contenu.unshift(courbe(l), el("ul", { class: "rv-liste" }, l.slice(-5).reverse().map(function (x) {
        return el("li", null, [el("b", null, String(x.note).replace(".", ",") + "/20"), " · " + NOMS[x.m] + " · " + jourCourt(x.j) + " · " + duree(x.sec) + " · " + x.n + " questions"]);
      })));
    }
    return section("Examens blancs", "Conditions réelles : chronomètre, aucune aide, correction seulement à la fin, note sur 20 et points perdus expliqués.", contenu);
  }
  function courbe(l) {
    var L = 600, H = 150, n = l.length, pts = l.map(function (x, i) { return [n > 1 ? 30 + i * (L - 50) / (n - 1) : L / 2, H - 20 - (x.note / 20) * (H - 40), x]; });
    var svg = '<svg viewBox="0 0 ' + L + " " + H + '" class="rv-courbe" role="img" aria-label="Évolution des notes aux examens blancs">' +
      [0, 10, 20].map(function (v) { var y = H - 20 - (v / 20) * (H - 40); return '<line x1="24" x2="' + (L - 10) + '" y1="' + y + '" y2="' + y + '" class="g"/><text x="2" y="' + (y + 4) + '">' + v + "</text>"; }).join("") +
      '<polyline points="' + pts.map(function (p) { return p[0] + "," + p[1]; }).join(" ") + '"/>' +
      pts.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" style="fill:var(--m-' + p[2].m + ')"><title>' + NOMS[p[2].m] + " : " + p[2].note + "/20</title></circle>"; }).join("") + "</svg>";
    return html("div", "rv-courbe-boite", svg);
  }

  function sectionModes() {
    var ms = matieres();
    var selM = el("select", { class: "rv-select", "aria-label": "Matière" }, ms.map(function (m) { return el("option", { value: m }, NOMS[m]); }));
    var selC = el("select", { class: "rv-select", "aria-label": "Chapitre" }, ms.map(function (m) {
      return el("optgroup", { label: NOMS[m] }, M.chapitresDe(m).map(function (c) { return el("option", { value: c.k }, c.nom); }));
    }));
    function carte(t, d, i, f, extra) { return el("article", { class: "rv-mode" }, [el("div", { class: "rv-mode-t" }, [ico(i), el("b", null, t)]), el("p", null, d), extra || null, bouton("Lancer", "petit secondaire", f)]); }
    return section("Modes d'entraînement", null, [el("div", { class: "rv-modes" }, [
      carte("Révision rapide", "10 minutes de QCM et de cartes dues : idéal dans les transports.", "eclair", function () { aller("seance?mode=rapide"); }),
      carte("Par chapitre", "Exercices, QCM et cartes d'un seul chapitre, du plus simple au plus dur.", "livre", function () { aller("seance?mode=chapitre&k=" + selC.value + "&min=" + reg("min", 30)); }, selC),
      carte("Par matière", "Tout le programme d'une matière, entrelacé, priorités d'abord.", "fiche", function () { aller("seance?mode=matiere&m=" + selM.value + "&min=" + reg("min", 30)); }, selM),
      carte("Questions difficiles", "Ce qui te résiste (oublis répétés) et les niveaux élevés.", "alerte", function () { aller("seance?mode=difficiles"); }),
      carte("Mes erreurs", "Refaire ce que tu as raté ; un exercice semblable pour vérifier.", "revoir", function () { aller("seance?mode=erreurs"); }),
      carte("Questions inédites", "Seulement ce que tu n'as jamais vu : pour tester ton autonomie.", "idee", function () { aller("seance?mode=inedites"); }),
      carte("Sans aide", "Comme le jour J : pas d'indice, pas de notion, juste toi.", "chrono", function () { aller("seance?mode=sansaide"); }),
      carte("Cartes de mémoire", "Rappel actif des formules, définitions et méthodes, + Feynman.", "cible", function () { aller("seance?mode=cartes"); }),
      carte("Examen blanc", "Chronométré, sans aide, noté sur 20 avec les points perdus expliqués.", "horloge", function () { aller("examen"); }),
      carte("Diagnostic de niveau", "Une évaluation rapide de chaque chapitre pour construire ta carte des compétences.", "graphe", function () { aller("diagnostic"); })
    ])]);
  }

  function ressources() {
    var R = window.RESSOURCES;
    if (!R) return null;
    var ms = Object.keys(R).sort(function (a, b) { var x = M.prochainExamen(a, auj), y = M.prochainExamen(b, auj); return (x ? x.dans : 999) - (y ? y.dans : 999); });
    return section("Annales, CC et fiches (Ef'Réussite, Moodle)", "Connecte-toi d'abord sur efreussite.fr. Quelques jours avant un contrôle : un sujet de DE en temps limité, puis corrige-toi avec le corrigé.", [
      el("div", { class: "rv-ress" }, ms.map(function (m) {
        return el("details", { class: "rv-plie", style: { "--c": couleur(m) } }, [el("summary", null, NOMS[m] || m),
          el("div", null, R[m].map(function (sec) {
            return el("div", { class: "rv-ress-sec" }, [el("h4", null, sec[0]), el("ul", null, sec[1].map(function (l) { return el("li", null, el("a", { href: l[1], target: "_blank", rel: "noopener" }, l[0])); }))]);
          }))]);
      }))]);
  }
  function sectionSauvegarde() {
    return section("Sauvegarde", "Ta progression reste dans ce navigateur. Exporte-la de temps en temps (ou pour la mettre sur un autre appareil) : exercices, QCM, cartes, erreurs, examens, planning.", [
      el("div", { class: "rv-actions" }, [bouton("Exporter ma progression", "secondaire", C.exporter, "archive"), bouton("Importer une sauvegarde", "fantome", C.importer)]),
      el("details", { class: "rv-plie" }, [el("summary", null, "Matières affichées"), el("div", { class: "rv-actions" }, Object.keys(NOMS).filter(function (m) { return M.chapitresDe(m).length; }).map(function (m) {
        var off = reg("off", {}), cb = el("input", { type: "checkbox", checked: !off[m] });
        cb.addEventListener("change", function () { var o = Object.assign({}, reg("off", {})); if (cb.checked) delete o[m]; else o[m] = 1; setReg("off", o); });
        return el("label", { class: "rv-coche" }, [cb, NOMS[m]]);
      }))])
    ]);
  }
  function commentCaMarche() {
    return el("details", { class: "rv-plie rv-comment" }, [el("summary", null, "Comment ça marche (méthodes d'apprentissage utilisées)"), html("div", "", [
      "<p><b>Exercices d'abord.</b> Tu cherches avant de lire. Le cours ne sert que quand tu bloques (« Voir la notion nécessaire »), et les indices vont du plus vague au plus précis.</p>",
      "<p><b>Rappel actif.</b> Retrouver une formule ou une méthode de mémoire (cartes, QCM, exercices) ancre beaucoup mieux que relire.</p>",
      "<p><b>Répétition espacée.</b> Chaque élément a sa stabilité (en jours) et sa difficulté. Réussi sans aide : il revient plus tard. Raté, deviné ou hésitant : il revient vite. Jamais au-delà de la moitié du temps qui reste avant le contrôle.</p>",
      "<p><b>Entrelacement.</b> La séance mélange chapitres et matières, sans dire de quel chapitre vient un exercice : tu apprends à reconnaître la méthode, comme le jour du contrôle.</p>",
      "<p><b>Difficulté progressive et autonomie.</b> Niveaux 1 à 7 ; le niveau proposé suit ta maîtrise. Exemple résolu → pas à pas (tuteur) → seul : l'aide disparaît peu à peu.</p>",
      "<p><b>Méthode Feynman.</b> Certaines cartes te demandent d'expliquer une notion avec tes mots, puis de vérifier les points clés.</p>",
      "<p><b>Exercices de transfert.</b> Raté, réussi avec un indice ou correction lue : un exercice DIFFÉRENT de la même notion est ajouté juste après. La notion n'est validée que s'il est réussi sans aucune aide.</p>",
      "<p><b>Compétences réelles.</b> Une notion est « maîtrisée » seulement avec 2 exercices différents réussis seul, à 2 niveaux différents (s'il y en a), la dernière tentative réussie et pas d'oubli depuis. Une réussite avec indice compte « en cours d'acquisition ».</p>",
      "<p><b>Erreurs.</b> Chaque erreur est classée : calcul, compréhension, mémorisation, méthode, énoncé, raisonnement, prérequis manquant. La suite s'adapte : mémorisation → carte de la formule puis exercice ; compréhension → exercice un cran plus simple ; prérequis → exercice ciblé sur la notion la plus fragile du chapitre précédent ; calcul → même niveau. Une erreur n'est corrigée qu'après une réussite sans aide, au moins deux jours plus tard.</p>",
      "<p><b>Examens blancs.</b> Un chapitre raté au dernier examen blanc (moins de 3 semaines) remonte dans les priorités des séances et du plan.</p>",
      "<p><b>Honnêteté.</b> La préparation affichée est une fourchette, pas une note : elle ne mesure que ce que tu as testé.</p>"].join(""))]);
  }

  /* ======================= SÉANCE ======================= */
  function lancerSeance(q) {
    var mode = q.mode || "jour", opts = { auj: auj, mode: mode, minutes: +q.min || reg("min", 30), off: reg("off", {}) };
    if (q.m) opts.matieres = q.m.split(",");
    if (q.k) opts.chapitres = q.k.split(",");
    var items = q.ids ? q.ids.split(",").filter(function (id) { return M.index[id]; }).map(function (id) { return { id: id, raison: "Tu as choisi de le refaire" }; }) : M.seance(etat, opts).items;
    document.title = (TITRES[mode] || "Séance") + " — Mes cours";
    if (!items.length) {
      app.replaceChildren(el("section", { class: "rv-fin" }, [el("h1", null, TITRES[mode] || "Séance"), el("p", null, mode === "erreurs" ? "Aucune erreur à revoir : bravo !" : "Rien à travailler dans ce mode pour l'instant."),
        bouton("Retour au tableau de bord", "", function () { aller(""); }, "accueil")]));
      return;
    }
    seance(items, { mode: mode, titre: TITRES[mode] || "Séance", masquer: mode !== "chapitre" && mode !== "refaire", sansAide: mode === "sansaide" });
  }

  function seance(items, cfg) {
    var file = items.slice(), i = 0, faits = [], debut = Date.now(), pause = false, reins = {}, ctrlExo = null, dernierG = null, erreursAvant = M.erreursOuvertes(etat).length;
    var progres = el("div", { class: "rv-progres" }, el("span"));
    var compteur = el("span", { class: "rv-compteur" });
    var zone = el("div", { class: "rv-seance-zone" });
    app.replaceChildren(el("div", { class: "rv-seance" }, [
      el("div", { class: "rv-seance-tete" }, [bouton("Quitter", "fantome petit", function () { if (ctrlExo) ctrlExo.detruire(); aller(""); }, "gauche"), el("b", null, cfg.titre), compteur]), progres, zone]));
    suivant();

    function suivant() {
      if (ctrlExo) { ctrlExo.detruire(); ctrlExo = null; }
      clavier(null);
      if (!pause && Date.now() - debut > 25 * 60e3) { pause = true; C.toast("25 minutes de concentration : fais une pause de 5 minutes (lève-toi, bois de l'eau), puis reprends.", { duree: 9000 }); }
      if (i >= file.length) return fin();
      compteur.textContent = (i + 1) + " / " + file.length;
      progres.firstChild.style.width = pct(i / file.length);
      var x = file[i], it = M.index[x.id];
      zone.replaceChildren(el("p", { class: "rv-raison" }, [ico("cible"), cfg.masquer ? x.raison.split(" · " + nomChap(it.k)).join("") : x.raison]));
      if (it.type === "qcm") qcm(it, x); else if (it.type === "carte") carte(it, x); else exo(it, x);
      window.scrollTo(0, 0);
    }
    function avancer(r) { faits.push(r); i++; suivant(); }
    function reinserer(x) { var n = reins[x.id] = (reins[x.id] || 0) + 1; if (n <= 2) file.splice(Math.min(file.length, i + 4), 0, { id: x.id, raison: "Ratée tout à l'heure : on la revoit maintenant", rate: true }); }
    function tete(it, label) {
      return el("div", { class: "rv-q-tete" }, [el("span", { class: "ej-puce", style: { "--c": couleur(it.m) } }, NOMS[it.m] + (cfg.masquer ? "" : " · " + it.ch)), el("span", { class: "ej-niv" }, label)]);
    }

    /* ----- QCM ----- */
    function qcm(q, x) {
      var t0 = Date.now(), sel = -1, fini = false;
      var choix = melanger(q.choix.map(function (c, k) { return { t: c.t, pourquoi: c.pourquoi, bon: k === 0 }; }));
      var opts = el("div", { class: "rv-options", role: "radiogroup" }, choix.map(function (c, k) {
        return el("button", { type: "button", class: "rv-option", role: "radio", "aria-checked": "false", onclick: function () { choisir(k); } }, [el("kbd", null, String(k + 1)), html("span", "", c.t)]);
      }));
      var bSur = bouton("Valider (sûr)", "", function () { valider("sur"); }, "check"), bHes = bouton("J'hésite", "secondaire", function () { valider("hesite"); }), bHas = bouton("Au hasard", "secondaire", function () { valider("devine"); });
      var actions = el("div", { class: "rv-actions" }, [bSur, bHes, bHas, bouton("Je ne sais pas", "fantome", function () { valider("nsp"); })]);
      var retour = el("div", { class: "rv-retour", "aria-live": "polite" });
      zone.append(el("div", { class: "rv-q" }, [tete(q, ["", "Facile", "Moyen", "Difficile"][q.d]), html("div", "rv-q-enonce", q.q), q.code ? el("pre", { class: "rv-code" }, el("code", null, q.code)) : null]), opts, actions, retour);
      majBoutons();
      X.maths(zone);
      clavier(function (e) {
        if (e.target.closest && e.target.closest("input, textarea, select")) return;
        if (!fini && /^[1-4]$/.test(e.key)) choisir(+e.key - 1);
        else if (e.key === "Enter") { e.preventDefault(); if (!fini && sel >= 0) valider("sur"); else if (fini) avancer({ id: q.id, g: g }); }
      });
      var g = null;
      function choisir(k) { if (fini || k >= choix.length) return; sel = k; [].forEach.call(opts.children, function (b, j) { b.setAttribute("aria-checked", String(j === k)); }); majBoutons(); }
      function majBoutons() { [bSur, bHes, bHas].forEach(function (b) { b.disabled = sel < 0; }); }
      function valider(conf) {
        if (fini) return;
        fini = true;
        var nsp = conf === "nsp", juste = !nsp && choix[sel].bon, sec = (Date.now() - t0) / 1000;
        g = M.noteQCM(q, juste, conf, sec, x.rate);
        M.noter(etat, q.id, g, { sec: sec, conf: nsp ? "" : conf });
        [].forEach.call(opts.children, function (b, j) { b.disabled = true; if (choix[j].bon) b.classList.add("bon"); else if (j === sel) b.classList.add("faux"); });
        actions.remove();
        var bon = choix.filter(function (c) { return c.bon; })[0], parts = [];
        parts.push(el("p", { class: "rv-verdict " + (juste ? "ok" : "ko") }, juste ? (g === 1 ? "Juste, mais " + (conf === "devine" ? "au hasard : la question reviendra vite (une réponse devinée ne compte pas comme acquise)." : conf === "hesite" ? "tu hésitais : elle reviendra bientôt pour consolider." : x.rate ? "après une erreur : elle reviendra." : "lentement : elle reviendra bientôt.") : "Juste !") : nsp ? "Voici la réponse." : "Pas tout à fait."));
        if (!juste) {
          parts.push(el("p", null, [el("b", null, "Bonne réponse : "), html("span", "", bon.t)]));
          if (!nsp && choix[sel].pourquoi) parts.push(el("p", null, [el("b", null, "Pourquoi « " + X.enTexte(choix[sel].t) + " » est faux : "), html("span", "", choix[sel].pourquoi)]));
          else if (!nsp) parts.push(el("p", { class: "rv-doux" }, "Compare ta réponse à l'explication ci-dessous : où est la différence ?"));
        }
        parts.push(el("div", { class: "rv-expl" }, [el("b", null, "Explication : "), html("span", "", q.e)]));
        if (q.rc) parts.push(el("div", { class: "rv-rappel" }, [el("b", null, "Rappel de cours : "), html("span", "", q.rc)]));
        if (cfg.masquer) parts.push(el("p", { class: "rv-doux" }, "Chapitre : " + q.ch + "."));
        parts.push(el("a", { class: "rv-lien", href: lien(M.chapitres[q.k] ? M.chapitres[q.k].href : ""), target: "_blank" }, "Revoir la notion dans le chapitre ↗"));
        if (!juste) {
          var err = M.noterErreur(etat, { id: q.id, cat: nsp ? (q.d === 1 ? "cours" : "methode") : M.classer(choix[sel].pourquoi || "", q), ma: nsp ? "Je ne sais pas" : X.enTexte(choix[sel].t), bonne: X.enTexte(bon.t) });
          parts.push(chipsCat(err));
          reinserer(x);
        }
        M.sauver(etat);
        parts.push(el("div", { class: "rv-actions" }, [bouton("Continuer", "", function () { avancer({ id: q.id, g: g }); }, "droite"),
          bouton("Demander à ChatGPT", "fantome petit", function () { ia("chatgpt"); }, "ia"), bouton("Demander à Claude", "fantome petit", function () { ia("claude"); }, "ia")]));
        retour.append.apply(retour, parts);
        function ia(site) {
          X.externe(site, "Je révise " + NOMS[q.m] + " (" + q.ch + "), 1re année d'école d'ingénieurs. QCM :\n" + X.enTexte(q.q) + (q.code ? "\n" + q.code : "") + "\nChoix : " + choix.map(function (c) { return X.enTexte(c.t); }).join(" | ") +
            "\nJ'ai répondu : " + (nsp ? "je ne sais pas" : X.enTexte(choix[sel].t)) + ". Bonne réponse : " + X.enTexte(bon.t) + ".\nExplication de mon cours : " + X.enTexte(q.e) + "\nExplique-moi simplement, étape par étape, pourquoi c'est la bonne réponse et où était mon erreur, puis donne-moi une question semblable pour vérifier.");
        }
        X.maths(retour);
      }
    }
    function chipsCat(err) {
      var w = el("div", { class: "rv-cat" }, [el("span", { class: "rv-doux" }, "Type d'erreur (deviné automatiquement, change si besoin) :")]);
      var chips = el("div", { class: "ej-chips" }, Object.keys(M.CATS).map(function (k) {
        var b = el("button", { type: "button", class: "ej-chip", "aria-pressed": String(k === err.cat) }, M.CATS[k]);
        b.addEventListener("click", function () { err.cat = k; M.sauver(etat); [].forEach.call(chips.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); });
        return b;
      }));
      w.appendChild(chips);
      return w;
    }

    /* ----- Carte de mémoire (rappel actif) ou Feynman ----- */
    function carte(c, x) {
      var t0 = Date.now(), feyn = c.t === "feynman";
      var lab = { formule: "Rappel actif · formule", def: "Rappel actif · définition", prop: "Rappel actif · propriété", methode: "Rappel actif · méthode", feynman: "Méthode Feynman" }[c.t];
      var ta = el("textarea", { class: "ej-tentative", rows: feyn ? "6" : "3", placeholder: feyn ? "Explique avec tes mots, comme à un ami qui n'a pas suivi le cours. Donne un exemple chiffré." : "Écris la réponse de mémoire (ou dis-la à voix haute), puis vérifie." });
      var actions = el("div", { class: "rv-actions" }, [bouton("Voir la réponse", "", voir, "oeil")]);
      zone.append(el("div", { class: "rv-q" }, [tete(c, lab), html("div", "rv-q-enonce", c.q)]), ta, actions);
      X.maths(zone);
      setTimeout(function () { ta.focus(); }, 50);
      function voir() {
        actions.remove(); ta.readOnly = true;
        var r = el("div", { class: "rv-retour" }, [el("p", { class: "rv-mini-t" }, feyn ? "Une bonne explication contient :" : "Réponse"), html("div", "rv-expl", c.r)]);
        if (feyn) {
          var coches = c.p.map(function (p) { var cb = el("input", { type: "checkbox" }); var l = el("label", { class: "rv-coche" }, [cb]); l.appendChild(html("span", "", p)); return [cb, l]; });
          r.append(el("p", { class: "rv-mini-t" }, "Coche ce que ton explication contenait vraiment :"), el("div", { class: "rv-coches" }, coches.map(function (x) { return x[1]; })),
            el("div", { class: "rv-actions" }, [bouton("Valider", "", function () { var n = coches.filter(function (x) { return x[0].checked; }).length / coches.length; noter(n >= 0.8 ? 2 : n >= 0.5 ? 1 : 0); }, "check")]));
        } else if (c.p && c.p.length) r.appendChild(el("ul", null, c.p.map(function (p) { return html("li", "", p); })));
        if (!feyn) r.append(el("p", { class: "rv-mini-t" }, "Tu la connaissais ?"), el("div", { class: "rv-actions" }, [
          bouton("Non", "secondaire", function () { noter(0); }), bouton("En partie", "secondaire", function () { noter(1); }),
          bouton("Oui", "", function () { noter(2); }, "check"), bouton("Facile", "secondaire", function () { noter(3); })]));
        zone.appendChild(r);
        X.maths(r);
      }
      function noter(g) {
        var sec = (Date.now() - t0) / 1000;
        M.noter(etat, c.id, g, { sec: sec, conf: g === 3 ? "facile" : "" });
        if (g === 0) { M.noterErreur(etat, { id: c.id, cat: c.t === "formule" ? "formule" : "cours", ma: ta.value.slice(0, 300), bonne: X.enTexte(c.r).slice(0, 300) }); reinserer(x); }
        M.sauver(etat);
        avancer({ id: c.id, g: g });
      }
    }

    /* ----- Exercice rédigé ----- */
    var transfert = null;
    function exo(e, x) {
      var boite = el("div", { class: "rv-exo" });
      zone.appendChild(boite);
      dernierG = null;
      ctrlExo = X.rendre(boite, e, {
        etat: etat, masquerChapitre: cfg.masquer, sansAide: cfg.sansAide, libelleSuivant: "Continuer la séance",
        apresBilan: function (r) {
          dernierG = r.g;
          /* Raté, réussi avec aide ou correction lue : l'exercice de transfert est ajouté automatiquement juste après. */
          transfert = null;
          if (r.g < 2) {
            var t = M.transfertPour(etat, e.id, auj);
            if (t && !file.slice(i + 1).some(function (f) { return f.id === t.id; })) {
              file.splice(i + 1, 0, { id: t.id, raison: "Exercice de transfert : réussis cette notion sans aide pour valider la compétence" });
              transfert = t;
            }
          }
        },
        transfertPrevu: function () { return transfert; },
        suivant: function (r) { avancer({ id: e.id, g: r.g }); },
        similaire: function (y) { return M.similaire(etat, y.id, auj); },
        changer: function (y) { file.splice(i + 1, 0, { id: y.id, raison: "Exercice semblable : pour vérifier que tu as compris" }); avancer({ id: e.id, g: dernierG }); }
      });
    }

    /* ----- Fin ----- */
    function fin() {
      clavier(null);
      var notes = faits.filter(function (f) { return f.g != null; }), ok = notes.filter(function (f) { return f.g >= 2; }).length;
      var demain = M.dues(etat, auj, M.plus(auj, 1)).length - M.dues(etat, auj).length;
      var nouvelles = M.erreursOuvertes(etat).length - erreursAvant, rates = {};
      notes.forEach(function (f) { if (f.g < 2) { var k = M.index[f.id].k; rates[k] = (rates[k] || 0) + 1; } });
      var aRevoir = Object.keys(rates).sort(function (a, b) { return rates[b] - rates[a]; }).slice(0, 3);
      app.replaceChildren(el("section", { class: "rv-fin" }, [
        el("h1", null, "Séance terminée"),
        el("div", { class: "rv-chiffres" }, [chiffre(notes.length, "éléments"), chiffre(notes.length ? pc(ok / notes.length) : "—", "réussis sans aide"), chiffre(duree((Date.now() - debut) / 1000), "de travail")]),
        aRevoir.length ? el("p", null, "À consolider : " + aRevoir.map(nomChap).join(", ") + ". Ces éléments reviendront automatiquement.") : el("p", null, "Tout réussi : ces éléments reviendront plus tard pour s'ancrer."),
        nouvelles > 0 ? el("p", { class: "rv-doux" }, pluriel(nouvelles, "nouvelle erreur", "nouvelles erreurs") + " dans « Mes erreurs » : elles reviendront dans deux jours pour vérifier qu'elles sont corrigées.") : null,
        el("p", { class: "rv-doux" }, "Demain : " + pluriel(demain, "élément") + " à revoir."),
        el("div", { class: "rv-actions" }, [bouton("Tableau de bord", "", function () { aller(""); }, "accueil"), bouton("Encore 15 minutes", "secondaire", function () { aller("seance?mode=jour&min=15&t=" + Date.now()); }, "cible"), bouton("Mes erreurs", "secondaire", function () { aller("erreurs"); }, "revoir")])
      ]));
    }
  }

  /* ======================= MES ERREURS ======================= */
  function vueErreurs() {
    document.title = "Mes erreurs — Mes cours";
    var filtre = null;
    var ouv = M.erreursOuvertes(etat).slice().sort(function (a, b) { return b.n - a.n || (a.j < b.j ? 1 : -1); });
    var corr = etat.err.filter(function (e) { return e.ok; }).slice(-30).reverse();
    var liste = el("div", { class: "rv-errs" });
    var cats = {}; ouv.forEach(function (e) { cats[e.cat] = (cats[e.cat] || 0) + 1; });
    var filtres = el("div", { class: "ej-chips" }, [["", "Toutes (" + ouv.length + ")"]].concat(Object.keys(cats).map(function (k) { return [k, (M.CATS[k] || k) + " (" + cats[k] + ")"]; })).map(function (f) {
      var b = el("button", { type: "button", class: "ej-chip", "aria-pressed": String(!f[0]) }, f[1]);
      b.addEventListener("click", function () { filtre = f[0] || null; [].forEach.call(filtres.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); remplir(); });
      return b;
    }));
    app.replaceChildren(el("section", { class: "rv-section" }, [
      el("p", null, el("a", { href: "#", onclick: function (e) { e.preventDefault(); aller(""); } }, "← Tableau de bord")),
      el("h1", null, "Mes erreurs"),
      el("p", { class: "rv-doux" }, "Lire une correction ne suffit pas : une erreur est corrigée seulement quand tu réussis, sans aide et au moins deux jours plus tard, la même question ou un exercice semblable."),
      el("div", { class: "rv-actions" }, [bouton("Séance « Mes erreurs »", "", function () { aller("seance?mode=erreurs"); }, "revoir")]),
      filtres, liste,
      corr.length ? el("details", { class: "rv-plie" }, [el("summary", null, "Erreurs corrigées (" + corr.length + ")"), el("div", { class: "rv-errs" }, corr.map(ligne))]) : null
    ]));
    remplir();
    function remplir() {
      liste.replaceChildren.apply(liste, ouv.filter(function (e) { return !filtre || e.cat === filtre; }).map(ligne));
      if (!liste.children.length) liste.appendChild(el("p", { class: "rv-doux" }, "Aucune erreur ici."));
      X.maths(liste);
    }
    function ligne(e) {
      var it = M.index[e.id], enonce = !it ? "<p>(question retirée du site)</p>" : it.type === "exo" ? it.e : it.q;
      var corrige = !it ? "" : it.type === "qcm" ? it.e + (it.rc ? "<p><b>Rappel :</b> " + it.rc + "</p>" : "") : it.type === "carte" ? it.r : it.c;
      var sel = el("select", { class: "rv-select", "aria-label": "Type d'erreur" }, Object.keys(M.CATS).map(function (k) { return el("option", { value: k, selected: k === e.cat }, M.CATS[k]); }));
      sel.addEventListener("change", function () { e.cat = sel.value; M.sauver(etat); });
      return el("article", { class: "rv-err", style: { "--c": couleur(e.m) } }, [
        el("div", { class: "rv-err-tete" }, [el("span", { class: "ej-puce", style: { "--c": couleur(e.m) } }, (NOMS[e.m] || "") + (it ? " · " + it.ch : "")),
          e.n > 1 ? el("span", { class: "rv-pastille ko" }, "×" + e.n) : null, el("span", { class: "rv-doux" }, (e.ok ? "corrigée le " + jourCourt(e.ok) : "le " + jourCourt(e.j) + (e.rev > auj ? " · vérification " + jourCourt(e.rev) : " · à vérifier")))]),
        html("div", "rv-err-enonce", enonce),
        e.ma ? el("p", null, [el("b", null, "Ta réponse : "), e.ma]) : null,
        e.bonne ? el("p", null, [el("b", null, "Bonne réponse : "), e.bonne]) : null,
        e.note ? el("p", { class: "rv-doux" }, e.note) : null,
        e.pre ? el("p", { class: "rv-alerte" }, "Prérequis à revoir : " + e.pre.map(nomChap).join(", ")) : null,
        corrige ? el("details", { class: "rv-plie" }, [el("summary", null, "Voir la correction"), html("div", "rv-expl", corrige)]) : null,
        e.ok ? null : el("div", { class: "rv-actions" }, [sel, it ? bouton("Refaire maintenant", "petit", function () { aller("seance?mode=refaire&ids=" + encodeURIComponent(e.id)); }, "revoir") : null,
          it && it.type === "exo" && M.similaire(etat, e.id, auj) ? bouton("Un exercice semblable", "secondaire petit", function () { aller("seance?mode=refaire&ids=" + encodeURIComponent(M.similaire(etat, e.id, auj).id)); }) : null])
      ]);
    }
  }

  route();
})();
