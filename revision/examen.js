/* Mes cours — examen blanc et diagnostic de niveau (page Révision : #examen, #diagnostic, appelés par revision.js).
   Examen blanc : chronomètre, aucune aide ni correction pendant l'épreuve, questions à passer et à reprendre,
   progression sauvegardée (etat.enc, le chrono s'arrête si on quitte la page). À la fin : auto-évaluation des
   parties rédigées avec le barème, note /20, score par chapitre, points perdus et pourquoi, priorités, séance ciblée.
   Les réponses alimentent la répétition espacée et « Mes erreurs ».
   Diagnostic : environ deux QCM et un exercice court (auto-évalué sur corrigé) par chapitre, sans chrono, « Je ne sais pas » autorisé → carte des compétences. */
(function () {
  "use strict";
  var C = window.Cours, M = window.Moteur, X = window.Exercice;
  if (!C || !M || !X) return;
  var el = C.el, ico = C.icone, NOMS = M.NOMS;
  var CAUSES = Object.assign({ vide: "Pas de réponse (temps ou impasse)", redaction: "Justification incomplète" }, M.CATS);
  var CONSEILS = {
    vide: "avance d'abord sur ce que tu sais faire et passe une question bloquante pour y revenir à la fin.",
    calcul: "écris chaque étape sur une ligne et vérifie le résultat (valeur simple, ordre de grandeur, unités).",
    formule: "fais les cartes de mémoire 10 minutes par jour.",
    methode: "avant de calculer, dis-toi quelle méthode tu utilises et pourquoi.",
    cours: "revois la notion avec « Voir la notion nécessaire », puis refais un exercice.",
    raisonnement: "justifie chaque « donc » par une propriété du cours.",
    redaction: "écris la justification demandée par le barème, pas seulement le résultat.",
    enonce: "relis la question et souligne ce qui est demandé avant de commencer.",
    prerequis: "revois d'abord le chapitre prérequis signalé."
  };

  function bouton(t, cls, f, i) { return el("button", { type: "button", class: "bouton " + (cls || ""), onclick: f }, [i ? ico(i) : null, t]); }
  function html(tag, cls, h) { return el(tag, { class: cls, html: h || "" }); }
  function melanger(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function virgule(x) { return String(Math.round(x * 100) / 100).replace(".", ","); }
  function pct(x) { return Math.max(0, Math.min(100, Math.round(100 * (x || 0)))) + "%"; }
  function nomChap(k) { return M.chapitres[k] ? M.chapitres[k].nom : k; }
  function select(label, opts, val) { return el("select", { class: "rv-select", "aria-label": label }, opts.map(function (o) { return el("option", { value: o[0], selected: String(o[0]) === String(val) }, o[1]); })); }
  function champ(label, ctrl) { return el("label", { class: "rv-champ" }, [el("span", null, label), ctrl]); }
  function qcmDe(m) { return M.questions.filter(function (q) { return q.m === m; }); }
  /* Questions rédigées : examens blancs du site (src « examen ») et vrais exercices de DE des chapitres (drapeau de). */
  function deDe(m) { return M.exos.filter(function (x) { return x.m === m && (x.src === "examen" || x.de); }); }
  function court(t) { t = String(t || "").replace(/\s+/g, " ").trim(); t = t.length > 90 ? t.slice(0, 87) + "…" : t; return t.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  /* Temps estimé (min) : 1 min 30 par QCM, environ 3 min par étape de correction pour un exercice de DE. */
  function minutes(it) { return it.type === "qcm" ? 1.5 : it.de ? Math.min(30, Math.max(8, 3 * grilleDe(it).length + 4)) : 7; }
  var POIDS_QCM = 0.25; // sujet mixte : QCM sur 5 points, rédaction sur 15
  /* Valeur sur 20 d'un point brut : QCM et rédaction pèsent POIDS_QCM / 1 − POIDS_QCM quand les deux sont présents. */
  function bareme(ids) {
    var tq = 0, te = 0;
    ids.forEach(function (id) { var it = M.index[id]; if (it.type === "qcm") tq++; else te += grilleDe(it).reduce(function (s, g) { return s + g[0]; }, 0); });
    var wq = tq && te ? POIDS_QCM : tq ? 1 : 0;
    return { tq: tq, te: te, wq: wq, q: tq ? 20 * wq / tq : 0, e: te ? 20 * (1 - wq) / te : 0 };
  }
  function matieres() {
    var auj = M.aujourdhui();
    return Object.keys(NOMS).filter(function (m) { return qcmDe(m).length >= 5; })
      .sort(function (a, b) { var x = M.prochainExamen(a, auj), y = M.prochainExamen(b, auj); return (x ? x.dans : 999) - (y ? y.dans : 999); });
  }
  /* Barème d'une question de DE : [[points, critère, corrigé automatiquement ?], …] */
  function grilleDe(it) {
    if (it.grille && it.grille.length) return it.grille;
    /* Exercice de DE sans barème officiel sur le site : 1 point par étape de la correction, auto-évalué. */
    if (it.de && it.et && it.et.length) return it.et.map(function (e, n) { return [1, "Étape " + (n + 1) + " : " + (e[0] && e[0].length > 4 ? court(e[0]) : court(X.enTexte(e[1]))), false]; });
    return [[2, it.typ === "libre" ? "Réponse juste et justifiée" : "Bonne réponse", it.typ !== "libre"]];
  }
  function autoJuste(it, v) { if (v == null || v === "") return false; return it.typ === "num" ? M.numJuste(v, it.rep, it.tol) : it.typ === "qcm" ? v === it.rep : false; }
  function page(app, o, titre, sous, contenu) {
    app.replaceChildren(el("section", { class: "rv-section rv-examen-page" }, [
      el("p", null, el("a", { href: "#", onclick: function (e) { e.preventDefault(); o.aller(""); } }, "← Tableau de bord")),
      el("h1", null, titre), sous ? el("p", { class: "rv-doux" }, sous) : null].concat(contenu)));
    X.maths(app);
  }

  function ouvrir(app, o) {
    document.title = (o.mode === "diagnostic" ? "Diagnostic" : "Examen blanc") + " — Mes cours";
    if (o.mode === "diagnostic") return configDiag(app, o);
    var enc = o.etat.enc;
    if (enc && enc.type === "examen" && enc.ids && enc.ids.every(function (id) { return M.index[id]; })) return reprise(app, o);
    config(app, o);
  }

  /* ======================= EXAMEN BLANC ======================= */
  function config(app, o) {
    var ms = matieres();
    if (!ms.length) return page(app, o, "Examen blanc", "Pas encore assez de questions pour composer un examen.", []);
    var selM = select("Matière", ms.map(function (m) { return [m, NOMS[m]]; }), ms.indexOf(o.m) >= 0 ? o.m : ms[0]);
    var selF = select("Format", [["de", "Sujet type DE : QCM + exercices rédigés"], ["qcm", "QCM seulement (entraînement rapide)"]], "de");
    var selQ = select("Nombre de QCM", [[5, "5 QCM"], [10, "10 QCM"], [15, "15 QCM"], [20, "20 QCM"], [30, "30 QCM"]], 10);
    var selE = select("Questions de DE", [[0, "Aucune"]], 0);
    var DUREES = [15, 20, 30, 45, 60, 90, 120];
    var selD = select("Durée", DUREES.map(function (v) { return [v, v + " min"]; }), 30);
    var info = el("p", { class: "rv-doux" });
    var dernierM = null;
    function maj() {
      var m = selM.value, nQ = qcmDe(m).length, des = deDe(m), nE = des.length, vrais = des.filter(function (x) { return x.de; }).length, mixte = selF.value === "de";
      var garde = m !== dernierM ? (mixte ? Math.min(3, nE) : 0) : +selE.value || 0;
      dernierM = m;
      if (!mixte) garde = 0;
      selE.disabled = !mixte || !nE;
      selE.replaceChildren.apply(selE, [0, 2, 3, 4, 6, 10].filter(function (v) { return v <= nE; }).map(function (v) { return el("option", { value: v, selected: v === garde }, v ? v + " questions" : "Aucune"); }));
      var moyE = nE ? des.reduce(function (s, x) { return s + minutes(x); }, 0) / nE : 7;
      var min = Math.ceil((Math.min(+selQ.value, nQ) * 1.5 + (+selE.value) * moyE) / 5) * 5;
      selD.value = String(DUREES.filter(function (v) { return v >= min; })[0] || 120);
      info.textContent = NOMS[m] + " : " + nQ + " QCM disponibles" +
        (nE ? " et " + nE + " questions rédigées" + (vrais ? " (dont " + vrais + " exercices de vrais sujets de DE, corrigés avec un barème d'un point par étape de la correction)" : " (examen blanc du site)") + "." : " ; pas encore de question rédigée de DE pour cette matière, l'examen sera en QCM seulement.") +
        (mixte && +selE.value && +selQ.value ? " Barème : QCM sur 5 points, rédaction sur 15." : "") +
        " Durée conseillée : " + min + " min (1 min 30 par QCM, temps estimé d'après la longueur de chaque exercice rédigé).";
    }
    [selM, selF, selQ, selE].forEach(function (s) { s.addEventListener("change", maj); });
    maj();
    page(app, o, "Examen blanc", "Conditions réelles : chronomètre, pas d'indice, pas de correction avant la fin. Tu peux passer une question et y revenir. Si tu quittes la page, le chrono s'arrête et tes réponses sont gardées.", [
      el("div", { class: "rv-form" }, [champ("Matière", selM), champ("Format", selF), champ("QCM", selQ), champ("Questions de DE", selE), champ("Durée", selD)]),
      info,
      el("div", { class: "rv-actions" }, [bouton("Commencer l'examen", "grand", function () { lancer(app, o, selM.value, +selQ.value, selF.value === "de" ? +selE.value : 0, +selD.value); }, "chrono")])
    ]);
  }

  function lancer(app, o, m, nQ, nE, min) {
    /* QCM puis exercices rédigés, chacun réparti sur les chapitres (un par chapitre à tour de rôle),
       du plus facile au plus long : QCM par difficulté, rédaction par temps estimé. */
    function tirer(liste, n) {
      var parK = {}, r = [];
      melanger(liste).forEach(function (q) { (parK[q.k] = parK[q.k] || []).push(q); });
      var ks = melanger(Object.keys(parK));
      while (r.length < n && ks.some(function (k) { return parK[k].length; })) ks.forEach(function (k) { if (r.length < n && parK[k].length) r.push(parK[k].shift()); });
      return r;
    }
    var qs = tirer(qcmDe(m), nQ).sort(function (a, b) { return (a.d || 1) - (b.d || 1); });
    /* un sujet de DE vaut mieux qu'un examen blanc du site : on les tire en premier */
    var vrais = deDe(m).filter(function (x) { return x.de; }), es = tirer(vrais, nE);
    if (es.length < nE) es = es.concat(tirer(deDe(m).filter(function (x) { return !x.de; }), nE - es.length));
    es.sort(function (a, b) { return minutes(a) - minutes(b); });
    var ordre = {};
    qs.forEach(function (q) { ordre[q.id] = melanger(q.choix.map(function (c, i) { return i; })); });
    o.etat.enc = { type: "examen", m: m, ids: qs.map(function (q) { return q.id; }).concat(es.map(function (x) { return x.id; })), ordre: ordre, rep: {}, red: {}, marque: {}, i: 0, duree: min * 60, restant: min * 60, j: M.aujourdhui() };
    M.sauver(o.etat);
    passer(app, o);
  }

  function reprise(app, o) {
    var enc = o.etat.enc, n = Object.keys(enc.rep).filter(function (id) { return enc.rep[id] != null && enc.rep[id] !== ""; }).length;
    page(app, o, "Examen blanc en cours", null, [
      el("p", null, "Examen de " + NOMS[enc.m] + " commencé le " + new Date(enc.j + "T12:00").toLocaleDateString("fr-FR") + " : " + n + "/" + enc.ids.length + " réponses, " + (enc.restant > 0 ? mmss(enc.restant) + " restantes." : "temps écoulé.")),
      el("div", { class: "rv-actions" }, [
        bouton(enc.restant > 0 ? "Reprendre" : "Voir ma note", "", function () { passer(app, o); }, "chrono"),
        bouton("Abandonner", "secondaire", function () { if (!confirm("Abandonner cet examen ? Tes réponses ne seront pas notées.")) return; o.etat.enc = null; M.sauver(o.etat); config(app, o); })])
    ]);
  }

  function passer(app, o) {
    var etat = o.etat, enc = etat.enc, N = enc.ids.length, tick = null;
    if (enc.restant <= 0) return correction(app, o);
    var chrono = el("span", { class: "rv-chrono", role: "timer" });
    var grille = el("div", { class: "rv-grille-q", role: "navigation", "aria-label": "Aller à une question" });
    var zone = el("div", { class: "rv-seance-zone" });
    var bMarque = bouton("Marquer pour y revenir", "fantome petit", function () { var id = enc.ids[enc.i]; if (enc.marque[id]) delete enc.marque[id]; else enc.marque[id] = 1; sauver(); bMarque.setAttribute("aria-pressed", String(!!enc.marque[id])); majGrille(); });
    app.replaceChildren(el("div", { class: "rv-seance rv-examen-run" }, [
      el("div", { class: "rv-seance-tete" }, [el("b", null, "Examen blanc · " + NOMS[enc.m]), chrono, bouton("Terminer", "petit", terminer, "check")]),
      grille, zone,
      el("div", { class: "rv-actions rv-ex-nav" }, [bouton("Précédente", "secondaire petit", function () { aller(enc.i - 1); }, "gauche"), bMarque, bouton("Suivante", "petit", function () { aller(enc.i + 1); }, "droite")])
    ]));
    montrer();
    tick = setInterval(function () {
      if (!chrono.isConnected) return clearInterval(tick);
      if (document.hidden) return;
      enc.restant--;
      majChrono();
      if (enc.restant % 5 === 0) sauver();
      if (enc.restant <= 0) { clearInterval(tick); sauver(); C.toast("Temps écoulé : l'examen est terminé."); correction(app, o); }
    }, 1000);
    document.addEventListener("keydown", touche);

    function touche(e) {
      if (!chrono.isConnected) return document.removeEventListener("keydown", touche);
      if (e.target.closest && e.target.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") aller(enc.i + 1);
      else if (e.key === "ArrowLeft") aller(enc.i - 1);
      else if (/^[1-9]$/.test(e.key)) { var b = zone.querySelectorAll(".rv-option")[+e.key - 1]; if (b) b.click(); }
    }
    function sauver() { M.sauver(etat); }
    function repondu(id) { var v = enc.rep[id]; return v != null && v !== ""; }
    function majChrono() { chrono.textContent = mmss(enc.restant); chrono.classList.toggle("fin", enc.restant < 300); }
    function majGrille() {
      grille.replaceChildren.apply(grille, enc.ids.map(function (id, j) {
        return el("button", { type: "button", class: "rv-gq" + (repondu(id) ? " rep" : "") + (enc.marque[id] ? " marque" : "") + (j === enc.i ? " cur" : ""),
          "aria-label": "Question " + (j + 1) + (repondu(id) ? ", répondue" : "") + (enc.marque[id] ? ", marquée" : ""), "aria-current": j === enc.i ? "true" : null, onclick: function () { aller(j); } }, String(j + 1));
      }));
    }
    function aller(j) { if (j < 0 || j >= N) return; enc.i = j; sauver(); montrer(); window.scrollTo(0, 0); }
    function options(liste, actuelle, choisir) {
      var boite = el("div", { class: "rv-options", role: "radiogroup" }, liste.map(function (x, n) {
        return el("button", { type: "button", class: "rv-option", role: "radio", "aria-checked": String(x[0] === actuelle),
          onclick: function () { var v = choisir(x[0]); [].forEach.call(boite.children, function (b, j) { b.setAttribute("aria-checked", String(liste[j][0] === v)); }); majGrille(); } },
          [el("kbd", null, String(n + 1)), html("span", "", x[1])]);
      }));
      return boite;
    }
    function montrer() {
      majGrille(); majChrono();
      var id = enc.ids[enc.i], it = M.index[id];
      bMarque.setAttribute("aria-pressed", String(!!enc.marque[id]));
      var b = bareme(enc.ids), pts = it.type === "qcm" ? b.q : b.e * grilleDe(it).reduce(function (s, g) { return s + g[0]; }, 0);
      var parties = [el("div", { class: "rv-q-tete" }, [el("span", { class: "ej-niv" }, "Question " + (enc.i + 1) + " / " + N), el("span", { class: "rv-doux" }, virgule(pts) + " point" + (pts >= 2 ? "s" : "") + " sur 20" + (it.type !== "qcm" && it.de ? " · vrai sujet de DE" : ""))])];
      function noter(v) { enc.rep[id] = enc.rep[id] === v ? null : v; sauver(); return enc.rep[id]; }
      if (it.type === "qcm") {
        parties.push(el("div", { class: "rv-q" }, [html("div", "rv-q-enonce", it.q), it.code ? el("pre", { class: "rv-code" }, el("code", null, it.code)) : null]),
          options(enc.ordre[id].map(function (k) { return [k, it.choix[k].t]; }), enc.rep[id], noter),
          el("p", { class: "rv-doux" }, "Clique à nouveau sur ta réponse pour l'effacer."));
      } else {
        parties.push(el("div", { class: "rv-q" }, [el("p", { class: "rv-doux" }, it.titre || ""), html("div", "rv-q-enonce", it.e)]));
        if (it.typ === "qcm") parties.push(options(it.opt.map(function (x) { return [x[0], x[0] + ") " + x[1]]; }), enc.rep[id], noter));
        if (it.typ === "num") {
          var champ = el("input", { type: "text", class: "ej-champ", value: enc.rep[id] || "", placeholder: it.ph || "Ta réponse (ex. 2,5 · -pi/3 · sqrt(2)/2)", "aria-label": it.lab || "Ta réponse" });
          champ.addEventListener("input", function () { enc.rep[id] = champ.value.trim(); sauver(); majGrille(); });
          parties.push(el("div", { class: "ej-reponse" }, [champ]));
        }
        var ta = el("textarea", { class: "ej-tentative", rows: "5", placeholder: it.typ === "libre" ? "Ta réponse rédigée : tu la compareras au barème à la fin." : "Tes calculs et ta justification (une partie des points du barème)." });
        ta.value = enc.red[id] || "";
        ta.addEventListener("input", function () { enc.red[id] = ta.value; if (it.typ === "libre") enc.rep[id] = ta.value.trim(); sauver(); majGrille(); });
        parties.push(ta);
      }
      zone.replaceChildren.apply(zone, parties);
      X.maths(zone);
    }
    function terminer() {
      var vides = enc.ids.filter(function (id) { return !repondu(id); }).length;
      if (!confirm(vides ? "Il reste " + vides + " question(s) sans réponse. Terminer l'examen quand même ?" : "Terminer l'examen et voir la correction ?")) return;
      clearInterval(tick); sauver(); correction(app, o);
    }
  }

  /* Parties rédigées : l'élève compare au corrigé et coche ce qu'il avait vraiment écrit. */
  function correction(app, o) {
    var enc = o.etat.enc;
    var aEval = enc.ids.map(function (id) { return M.index[id]; }).filter(function (it) { return it.type === "exo" && grilleDe(it).some(function (g) { return !g[2]; }); });
    if (!aEval.length) return bilan(app, o, {});
    var coches = {};
    page(app, o, "Avant ta note : auto-évaluation", "Pour la rédaction, compare honnêtement ta réponse au corrigé et coche seulement ce que tu avais vraiment écrit. Les QCM et les résultats numériques sont corrigés automatiquement.",
      aEval.map(function (it) {
        var v = enc.rep[it.id], red = enc.red[it.id], aj = autoJuste(it, v);
        coches[it.id] = [];
        return el("article", { class: "rv-err" }, [
          html("div", "rv-err-enonce", it.e),
          it.typ !== "libre" ? el("p", null, [el("b", null, "Ta réponse : "), v ? String(v) : "(vide)", aj ? " ✓ juste" : " ✗ fausse"]) : null,
          red ? el("p", { class: "rv-redaction" }, [el("b", null, "Ta rédaction : "), red]) : el("p", { class: "rv-doux" }, "Pas de rédaction écrite."),
          el("details", { class: "rv-plie", open: true }, [el("summary", null, "Corrigé"), html("div", "rv-expl", it.c)]),
          el("p", { class: "rv-mini-t" }, "Barème"),
          el("div", { class: "rv-coches" }, grilleDe(it).map(function (g, n) {
            if (g[2]) return html("p", "rv-doux", (aj ? "✓ " : "✗ ") + g[1] + " (" + virgule(g[0]) + " pt, corrigé automatiquement)");
            var cb = el("input", { type: "checkbox" });
            coches[it.id].push([n, cb]);
            var l = el("label", { class: "rv-coche" }, [cb]);
            l.appendChild(html("span", "", g[1] + " <small>(" + virgule(g[0]) + " pt)</small>"));
            return l;
          }))
        ]);
      }).concat([el("div", { class: "rv-actions" }, [bouton("Voir ma note", "grand", function () {
        var ok = {};
        Object.keys(coches).forEach(function (id) { ok[id] = coches[id].filter(function (x) { return x[1].checked; }).map(function (x) { return x[0]; }); });
        bilan(app, o, ok);
      }, "check")])]));
  }

  function bilan(app, o, coches) {
    var etat = o.etat, enc = etat.enc, auj = M.aujourdhui(), pts = 0, tot = 0, parChap = {}, perdus = {}, fautes = [], toutes = [], b = bareme(enc.ids), pq = 0, pe = 0;
    var sec = enc.duree - Math.max(0, enc.restant), moy = sec / enc.ids.length;
    enc.ids.forEach(function (id, idx) {
      var it = M.index[id], v = enc.rep[id], vide = v == null || v === "", p = 0, t, cause = null, ma = "", bonne = "";
      if (it.type === "qcm") {
        t = 1;
        if (!vide && v === 0) p = 1;
        else cause = vide ? "vide" : M.classer(it.choix[v].pourquoi || "", it);
        ma = vide ? "" : X.enTexte(it.choix[v].t); bonne = X.enTexte(it.choix[0].t);
        if (!vide) M.noter(etat, id, p ? 2 : 0, { auj: auj, sec: moy, conf: "sur" });
      } else {
        var g = grilleDe(it), aj = autoJuste(it, v), ok = coches[id] || [], ecrit = !vide || !!(enc.red[id] || "").trim();
        t = g.reduce(function (s, x) { return s + x[0]; }, 0);
        g.forEach(function (x, n) { if (x[2] ? aj : ok.indexOf(n) >= 0) p += x[0]; });
        if (p < t - 1e-9) cause = !ecrit ? "vide" : g.some(function (x) { return x[2]; }) && !aj ? (it.typ === "num" ? "calcul" : "methode") : "redaction";
        ma = it.typ === "libre" ? "" : vide ? "" : String(v);
        bonne = it.typ === "num" ? String(it.rep).split("|")[0] : it.typ === "qcm" ? it.rep : "";
        if (ecrit) M.noter(etat, id, p >= t - 1e-9 ? 2 : p > 0 ? 1 : 0, { auj: auj, sec: moy, conf: "sur" });
      }
      if (cause && cause !== "vide") M.noterErreur(etat, { id: id, auj: auj, cat: cause === "redaction" ? "raisonnement" : cause, ma: ma, bonne: bonne, note: "Examen blanc du " + new Date(auj + "T12:00").toLocaleDateString("fr-FR") });
      tot += t; pts += p;
      if (it.type === "qcm") pq += p; else pe += p;
      var f20 = it.type === "qcm" ? b.q : b.e; // tout est affiché en points sur 20
      toutes.push({ it: it, n: idx + 1, p: p * f20, t: t * f20 });
      var c = parChap[it.k] || (parChap[it.k] = [0, 0]);
      c[0] += p * f20; c[1] += t * f20;
      if (cause) { perdus[cause] = (perdus[cause] || 0) + (t - p) * f20; fautes.push({ it: it, v: v, ma: ma, bonne: bonne, cause: cause, p: p * f20, t: t * f20, n: idx + 1 }); }
    });
    var note = Math.round(10 * (pq * b.q + pe * b.e)) / 10;
    var r = { type: "examen", m: enc.m, j: auj, note: note, n: enc.ids.length, sec: sec, duree: enc.duree, pts: pts, tot: tot, parChap: parChap, perdus: perdus,
      detail: { q: [pq * b.q, b.tq * b.q], e: [pe * b.e, b.te * b.e] } };
    M.noterExamen(etat, r);
    etat.enc = null;
    M.sauver(etat);
    rapport(app, o, r, fautes, toutes);
  }

  function rapport(app, o, r, fautes, toutes) {
    var reussies = (toutes || []).filter(function (x) { return !fautes.some(function (f) { return f.it === x.it; }); });
    var ks = Object.keys(r.parChap).sort(function (a, b) { return (M.chapitres[a] || {}).ordre - (M.chapitres[b] || {}).ordre; });
    var faibles = ks.filter(function (k) { return r.parChap[k][0] / r.parChap[k][1] < 0.75; })
      .sort(function (a, b) { return (r.parChap[b][1] - r.parChap[b][0]) - (r.parChap[a][1] - r.parChap[a][0]); }).slice(0, 3);
    var causes = Object.keys(r.perdus).sort(function (a, b) { return r.perdus[b] - r.perdus[a]; });
    page(app, o, "Résultat de l'examen blanc", NOMS[r.m] + " · " + r.n + " questions · " + mmss(r.sec) + " utilisées sur " + mmss(r.duree), [
      el("div", { class: "rv-note" }, [el("b", null, virgule(r.note)), el("span", null, "/20")]),
      r.detail && r.detail.q[1] && r.detail.e[1] ? el("p", null, [el("b", null, "QCM : "), virgule(r.detail.q[0]) + " / " + virgule(r.detail.q[1]) + " · ", el("b", null, "Exercices rédigés : "), virgule(r.detail.e[0]) + " / " + virgule(r.detail.e[1])]) : null,
      el("p", { class: "rv-doux" }, "Points perdus ci-dessous en points sur 20. Cette note mesure ces " + r.n + " questions, pas ta future note au DE : refais un examen blanc dans quelques jours pour suivre ta progression."),
      el("h2", null, "Par chapitre"),
      el("div", { class: "rv-dims" }, ks.map(function (k) {
        var c = r.parChap[k];
        return el("div", { class: "rv-dim" }, [el("span", null, nomChap(k)), el("div", { class: "rv-dim-barre" + (c[0] / c[1] < 0.5 ? " ko" : "") }, el("i", { style: { width: pct(c[0] / c[1]) } })), el("small", null, virgule(c[0]) + " / " + virgule(c[1]))]);
      })),
      causes.length ? el("h2", null, "Où sont partis les points") : null,
      causes.length ? el("ul", { class: "rv-reco" }, causes.map(function (c) { return el("li", null, [el("b", null, virgule(r.perdus[c]) + " pt · " + CAUSES[c]), " — " + (CONSEILS[c] || "")]); })) : null,
      el("h2", null, "Tes priorités"),
      faibles.length ? el("ol", null, faibles.map(function (k) { return el("li", null, nomChap(k) + " : " + virgule(r.parChap[k][0]) + " / " + virgule(r.parChap[k][1])); }))
        : el("p", null, "Aucun chapitre sous 75 % : continue les séances du jour pour consolider et garder ce niveau."),
      el("div", { class: "rv-actions" }, [
        faibles.length ? bouton("Séance ciblée sur ces chapitres", "", function () { o.aller("seance?mode=matiere&m=" + r.m + "&k=" + faibles.join(",") + "&min=30"); }, "cible") : null,
        bouton("Tableau de bord", "secondaire", function () { o.aller(""); }, "accueil")]),
      fautes.length ? el("h2", null, "Correction des questions ratées (" + fautes.length + ")") : null
    ].concat(fautes.map(function (f) {
      var it = f.it, qcm = it.type === "qcm", choisi = qcm && f.v != null && f.v !== "" ? it.choix[f.v] : null;
      return el("details", { class: "rv-plie rv-faute" }, [
        el("summary", null, [el("b", null, "Question " + f.n), " · " + nomChap(it.k) + " — " + (f.cause === "vide" ? "sans réponse" : virgule(f.p) + "/" + virgule(f.t) + " pt · " + CAUSES[f.cause])]),
        el("div", { class: "rv-q-enonce" + (qcm ? "" : " rv-err-enonce"), html: qcm ? it.q : it.e }),
        qcm && it.code ? el("pre", { class: "rv-code" }, el("code", null, it.code)) : null,
        f.ma ? el("p", null, [el("b", null, "Ta réponse : "), f.ma]) : null,
        f.bonne ? el("p", null, [el("b", null, "Bonne réponse : "), f.bonne]) : null,
        choisi && choisi.pourquoi ? el("p", null, [el("b", null, "Pourquoi c'est faux : "), html("span", "", choisi.pourquoi)]) : null,
        el("div", { class: "rv-expl" }, [el("b", null, qcm ? "Explication : " : "Corrigé : "), html("div", "", qcm ? it.e : it.c)]),
        qcm && it.rc ? el("div", { class: "rv-rappel" }, [el("b", null, "Rappel de cours : "), html("span", "", it.rc)]) : null
      ]);
    })).concat(reussies.length ? [el("h2", null, "Corrigés des questions réussies (" + reussies.length + ")")].concat(reussies.map(function (x) {
      var it = x.it, qcm = it.type === "qcm";
      return el("details", { class: "rv-plie" }, [
        el("summary", null, [el("b", null, "Question " + x.n), " · " + nomChap(it.k) + " — " + virgule(x.p) + "/" + virgule(x.t) + " pt"]),
        el("div", { class: "rv-q-enonce" + (qcm ? "" : " rv-err-enonce"), html: qcm ? it.q : it.e }),
        el("div", { class: "rv-expl" }, [el("b", null, qcm ? "Explication : " : "Corrigé : "), html("div", "", qcm ? it.e : it.c)])]);
    })) : []));
  }

  /* ======================= DIAGNOSTIC ======================= */
  function configDiag(app, o) {
    var ms = matieres();
    if (!ms.length) return page(app, o, "Diagnostic de niveau", "Pas encore assez de questions.", []);
    var selM = select("Matière", ms.map(function (m) { return [m, NOMS[m] + " (" + M.chapitresDe(m).length + " chapitres)"]; }), ms.indexOf(o.m) >= 0 ? o.m : ms[0]);
    page(app, o, "Diagnostic de niveau", "Environ deux QCM et un exercice court par chapitre, sans chrono et sans correction pendant le test. Réponds « Je ne sais pas » plutôt que de deviner : le diagnostic sera plus juste. Les résultats remplissent ta carte des compétences et ton plan.", [
      el("div", { class: "rv-form" }, [champ("Matière", selM)]),
      el("div", { class: "rv-actions" }, [bouton("Commencer le diagnostic", "grand", function () { diag(app, o, selM.value); }, "cible")])
    ]);
  }

  function diag(app, o, m) {
    var etat = o.etat, auj = M.aujourdhui(), liste = [], i = 0, rep = {}, t0 = Date.now();
    M.chapitresDe(m).forEach(function (c) {
      var qs = melanger(M.questions.filter(function (q) { return q.k === c.k; }));
      var p1 = qs.filter(function (q) { return q.d === 1; })[0] || qs[0];
      var p2 = qs.filter(function (q) { return q.d >= 2 && q !== p1; })[0] || qs.filter(function (q) { return q !== p1; })[0];
      [p1, p2].forEach(function (q) { if (q) liste.push(q); });
      /* + un exercice court du chapitre (le plus simple, hors sujets de DE), à faire sur feuille puis à comparer au corrigé */
      var ex = M.exos.filter(function (x) { return x.k === c.k && x.src === "td" && !x.de; })
        .sort(function (a, b) { return (a.niv - b.niv) || (a.c.length - b.c.length); })[0];
      if (ex) liste.push(ex);
    });
    if (!liste.length) return page(app, o, "Diagnostic de niveau", "Pas de question pour cette matière.", []);
    var prog = el("div", { class: "rv-progres" }, el("span")), cpt = el("span", { class: "rv-compteur" }), zone = el("div", { class: "rv-seance-zone" });
    app.replaceChildren(el("div", { class: "rv-seance" }, [
      el("div", { class: "rv-seance-tete" }, [bouton("Quitter", "fantome petit", function () { if (confirm("Quitter le diagnostic ? Tes réponses ne seront pas enregistrées.")) o.aller(""); }, "gauche"), el("b", null, "Diagnostic · " + NOMS[m]), cpt]),
      prog, zone]));
    montrer();

    function montrer() {
      if (i >= liste.length) return fin();
      var q = liste[i], tq = Date.now();
      cpt.textContent = (i + 1) + " / " + liste.length;
      prog.firstChild.style.width = pct(i / liste.length);
      if (q.type === "exo") return exoCourt(q, tq);
      var ordre = melanger(q.choix.map(function (c, k) { return k; })), sel = -1;
      var bV = bouton("Valider", "", function () { suivant(sel); }, "check");
      bV.disabled = true;
      var opts = el("div", { class: "rv-options", role: "radiogroup" }, ordre.map(function (k, n) {
        return el("button", { type: "button", class: "rv-option", role: "radio", "aria-checked": "false", onclick: function () {
          sel = k; bV.disabled = false;
          [].forEach.call(opts.children, function (b, j) { b.setAttribute("aria-checked", String(ordre[j] === k)); });
        } }, [el("kbd", null, String(n + 1)), html("span", "", q.choix[k].t)]);
      }));
      zone.replaceChildren(
        el("div", { class: "rv-q" }, [el("div", { class: "rv-q-tete" }, [el("span", { class: "ej-niv" }, nomChap(q.k))]), html("div", "rv-q-enonce", q.q), q.code ? el("pre", { class: "rv-code" }, el("code", null, q.code)) : null]),
        opts, el("div", { class: "rv-actions" }, [bV, bouton("Je ne sais pas", "secondaire", function () { suivant(-1); })]));
      X.maths(zone);
      window.scrollTo(0, 0);
      function suivant(k) { rep[q.id] = { k: k, sec: (Date.now() - tq) / 1000 }; i++; montrer(); }
    }

    /* Exercice court : pas d'indice ; l'élève cherche, puis compare au corrigé et dit honnêtement où il en était. */
    function exoCourt(x, tq) {
      var ta = el("textarea", { class: "ej-tentative", rows: "4", placeholder: "Cherche sur une feuille ou ici, puis compare au corrigé." });
      var bas = el("div", { class: "rv-actions" });
      function choix(g, t) { return bouton(t, g === 2 ? "" : "secondaire", function () { rep[x.id] = { g: g, sec: (Date.now() - tq) / 1000, ma: ta.value.trim() }; i++; montrer(); }); }
      bas.append(bouton("Voir le corrigé", "", function () {
        bas.replaceChildren(el("p", { class: "rv-mini-t" }, "Compare honnêtement avec ce que tu avais trouvé :"), choix(2, "Juste, sans aide"), choix(1, "En partie juste"), choix(0, "Faux ou pas trouvé"));
        var corr = el("details", { class: "rv-plie", open: true }, [el("summary", null, "Corrigé"), html("div", "rv-expl", x.c)]);
        bas.before(corr);
        X.maths(corr);
      }, "check"), bouton("Je ne sais pas", "secondaire", function () { rep[x.id] = { g: 0, sec: (Date.now() - tq) / 1000, nsp: 1 }; i++; montrer(); }));
      zone.replaceChildren(
        el("div", { class: "rv-q" }, [el("div", { class: "rv-q-tete" }, [el("span", { class: "ej-niv" }, nomChap(x.k)), el("span", { class: "rv-doux" }, "Exercice court")]),
          x.titre ? html("p", "rv-doux", x.titre) : null, html("div", "rv-q-enonce", x.e)]),
        ta, bas);
      X.maths(zone);
      window.scrollTo(0, 0);
    }

    function fin() {
      var parChap = {}, ok = 0, dt = new Date(auj + "T12:00").toLocaleDateString("fr-FR");
      liste.forEach(function (q) {
        var r = rep[q.id], juste, val;
        if (q.type === "exo") {
          juste = r.g === 2; val = r.g / 2;
          M.noter(etat, q.id, r.g, { auj: auj, sec: r.sec, aide: 0 });
          if (r.g < 2 && !r.nsp) M.noterErreur(etat, { id: q.id, auj: auj, cat: "methode", ma: (r.ma || "").slice(0, 600), note: "Diagnostic du " + dt + (r.g ? " (en partie juste)" : "") });
        } else {
          juste = r.k === 0; val = juste ? 1 : 0;
          M.noter(etat, q.id, juste ? 2 : 0, { auj: auj, sec: r.sec, conf: r.k < 0 ? "" : "sur" });
          if (!juste && r.k >= 0) M.noterErreur(etat, { id: q.id, auj: auj, cat: M.classer(q.choix[r.k].pourquoi || "", q), ma: X.enTexte(q.choix[r.k].t), bonne: X.enTexte(q.choix[0].t), note: "Diagnostic du " + dt });
        }
        if (juste) ok++;
        var c = parChap[q.k] || (parChap[q.k] = [0, 0]);
        c[0] += val;
        c[1]++;
      });
      M.noterExamen(etat, { type: "diagnostic", m: m, j: auj, n: liste.length, ok: ok, parChap: parChap, sec: (Date.now() - t0) / 1000, note: Math.round(200 * ok / liste.length) / 10 });
      M.sauver(etat);
      var aTravailler = Object.keys(parChap).filter(function (k) { return parChap[k][0] < parChap[k][1]; });
      page(app, o, "Résultat du diagnostic", NOMS[m] + " · " + ok + " / " + liste.length + " bonnes réponses", [
        el("p", { class: "rv-doux" }, "Deux QCM et un exercice court par chapitre ne suffisent pas pour dire qu'un chapitre est maîtrisé : « bases acquises » veut dire « à confirmer par des exercices sans aide ». Ta carte des compétences et ton plan sont mis à jour ; les questions ratées reviendront dès demain."),
        el("div", { class: "rv-chaps" }, Object.keys(parChap).map(function (k) {
          var c = parChap[k], s = c[0] === c[1] ? ["solide", "Bases acquises (à confirmer)"] : c[0] ? ["en-cours", "Partiel"] : ["fragile", "À travailler"];
          return el("article", { class: "rv-chap " + s[0] }, [el("div", { class: "rv-chap-tete" }, [el("b", null, nomChap(k)), el("span", { class: "rv-statut" }, s[1])]), el("small", null, virgule(c[0]) + " / " + c[1])]);
        })),
        el("div", { class: "rv-actions" }, [
          aTravailler.length ? bouton("Séance ciblée sur les chapitres à travailler", "", function () { o.aller("seance?mode=matiere&m=" + m + "&k=" + aTravailler.join(",") + "&min=30"); }, "cible") : null,
          bouton("Tableau de bord", "secondaire", function () { o.aller(""); }, "accueil")])
      ]);
    }
  }

  window.Examen = { ouvrir: ouvrir };
})();
