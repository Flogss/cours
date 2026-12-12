/* Mes cours — moteur d'apprentissage. Sans DOM : testable avec node (node outils/test-moteur.js).
   Un seul état pour tout le travail : QCM, exercices, cartes de mémoire, erreurs, examens blancs.
   Stockage : localStorage « cours-moteur-v1 ». Reprend automatiquement l'ancien « cours-qcm-v1 »
   et les exercices marqués « Réussi / À revoir » dans les chapitres (« cours-site-v1 »).

   Répétition espacée (inspirée de FSRS) : chaque élément a
   - une stabilité S (en jours : l'écart après lequel on s'en souvient encore à ~90 %),
   - une difficulté D (1 facile … 10 très difficile),
   - un historique [jour, note, aide, secondes, confiance].
   Chaque réponse reçoit une note g : 0 raté · 1 difficile (aidé, hésitant, lent, ou deviné) · 2 bien · 3 facile.
   - g = 0 : oubli, S est divisée par ~3, l'élément revient demain ;
   - g ≥ 1 : S grandit d'autant plus que l'élément est facile (D bas), que S est petite, et qu'on l'a
     revu tard (effet d'espacement). Revoir le même jour n'augmente pas S : il faut de l'espace.
   - « deviné » ou « hésitant » ne compte jamais comme acquis (g = 1, retour sous 2 jours au plus) ;
   - l'écart est plafonné à la moitié du temps restant avant le contrôle de la matière.
   Maîtrise d'un élément = probabilité de s'en souvenir aujourd'hui × solidité (S grand = solide). */
(function (racine) {
  "use strict";
  var CLE = "cours-moteur-v1";
  var NOMS = { algebre: "Algèbre", analyse: "Analyse", electricite: "Électricité", physique: "Physique", python: "Python", algorithmique: "Algorithmique" };
  var CATS = {
    calcul: "Erreur de calcul", cours: "Compréhension (notion mal comprise)", formule: "Mémorisation (formule oubliée)", methode: "Mauvaise méthode",
    enonce: "Énoncé mal lu", prerequis: "Prérequis manquant", raisonnement: "Raisonnement incorrect"
  };
  /* Prérequis entre chapitres (clé = matière/fichier). Sert aux alertes « prérequis manquant » et aux priorités. */
  var PRE = {
    "algebre/02-polynomes": ["algebre/01-nombres-complexes"],
    "algebre/03-arithmetique": ["algebre/04-logique-ensembles"],
    "analyse/02-suites-limites": ["analyse/01-fonctions-reelles", "algebre/04-logique-ensembles"],
    "analyse/03-suites-recurrentes-adjacentes": ["analyse/02-suites-limites", "analyse/01-fonctions-reelles"],
    "analyse/04-limites-continuite": ["analyse/01-fonctions-reelles", "analyse/02-suites-limites"],
    "analyse/05-derivees-developpements-limites": ["analyse/04-limites-continuite"],
    "analyse/06-primitives-integrales": ["analyse/05-derivees-developpements-limites"],
    "electricite/02-lois-et-theoremes": ["electricite/01-dipoles-et-associations"],
    "electricite/03-regime-sinusoidal": ["electricite/02-lois-et-theoremes", "algebre/01-nombres-complexes"],
    "electricite/04-puissance-electrique": ["electricite/03-regime-sinusoidal"],
    "physique/01-reperes-cinematique": ["analyse/05-derivees-developpements-limites"],
    "physique/02-forces-lois-de-newton": ["physique/01-reperes-cinematique"],
    "physique/03-energie-travail-puissance": ["physique/02-forces-lois-de-newton"],
    "physique/05-ondes-mecaniques": ["physique/01-reperes-cinematique", "analyse/01-fonctions-reelles"],
    "python/02-collections": ["python/01-fonctions"],
    "algorithmique/02-variables-operateurs-conditions": ["algorithmique/01-introduction-algorithmique"],
    "algorithmique/03-boucles-trace-execution": ["algorithmique/02-variables-operateurs-conditions"],
    "algorithmique/04-tableaux": ["algorithmique/03-boucles-trace-execution"],
    "algorithmique/05-chaines-de-caracteres": ["algorithmique/04-tableaux"],
    "algorithmique/06-fonctions-procedures": ["algorithmique/03-boucles-trace-execution"],
    "algorithmique/07-matrices-et-fonctions": ["algorithmique/04-tableaux", "algorithmique/06-fonctions-procedures"],
    "algorithmique/08-problemes-decoupage": ["algorithmique/06-fonctions-procedures", "algorithmique/07-matrices-et-fonctions"]
  };

  /* ---------- Dates « AAAA-MM-JJ » en heure locale ---------- */
  function z(n) { return (n < 10 ? "0" : "") + n; }
  function jourDe(d) { return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); }
  function versDate(s) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2], 12); }
  function plus(s, n) { var d = versDate(s); d.setDate(d.getDate() + n); return jourDe(d); }
  function ecart(a, b) { return Math.round((versDate(b) - versDate(a)) / 864e5); }
  function aujourdhui() { return jourDe(new Date()); }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function slug(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  /* ---------- Contrôles ---------- */
  var EXAMENS = [];
  function examens(l) { if (l) EXAMENS = l.slice(); return EXAMENS; }
  function prochainExamen(m, auj) {
    var e = EXAMENS.filter(function (x) { return x.m === m && x.date >= auj; })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
    return e ? { date: e.date, t: e.t, h: e.h, m: e.m, dans: ecart(auj, e.date) } : null;
  }
  function urgence(m, auj) {
    var e = prochainExamen(m, auj);
    if (!e) return 1;
    return e.dans <= 3 ? 5 : e.dans <= 7 ? 4 : e.dans <= 14 ? 3 : e.dans <= 30 ? 2 : 1;
  }

  /* ---------- Banques : QCM, cartes, exercices, notions de cours ---------- */
  var questions = [], cartes = [], exos = [], index = {}, chapitres = {}, notions = {}, nbChap = 0;
  function cleChap(m, fichier) {
    fichier = String(fichier || "").replace(/\.html$/, "");
    return fichier.indexOf("/") >= 0 ? fichier : m + "/" + fichier;
  }
  function chapitre(k, m, nom) {
    var c = chapitres[k];
    if (!c) c = chapitres[k] = { k: k, m: m, nom: nom || k, href: (NOMS[k.split("/")[0]] ? "matieres/" : "") + k + ".html", ordre: nbChap++, items: [] };
    else if (nom && c.nom === c.k) c.nom = nom;
    return c;
  }
  function enregistrer(it) {
    if (index[it.id]) { (racine.console || console).warn("Moteur : identifiant en double " + it.id); return false; }
    index[it.id] = it;
    chapitre(it.k, it.m, it.ch).items.push(it.id);
    return true;
  }
  /* QCM : la BONNE réponse est toujours le premier choix de c (mélangé à l'affichage).
     Un choix est "texte" ou ["texte", "pourquoi c'est faux"]. */
  function ajouter(m, ch, fichier, liste) {
    liste.forEach(function (o) {
      var q = {
        id: m + "-" + o.id, type: "qcm", m: m, k: cleChap(m, fichier || slug(ch)), ch: o.ch || ch, fichier: fichier,
        q: o.q, code: o.code, e: o.e, rc: o.rc, d: o.d || 1, ordre: questions.length,
        choix: o.c.map(function (x) { return typeof x === "string" ? { t: x } : { t: x[0], pourquoi: x[1] }; })
      };
      if (enregistrer(q)) questions.push(q);
    });
  }
  /* Cartes de mémoire : t = "formule" | "def" | "prop" | "methode" | "feynman" ; r = réponse ; p = points clés. */
  function ajouterCartes(m, ch, fichier, liste) {
    liste.forEach(function (o) {
      var c = { id: "carte:" + m + "-" + o.id, type: "carte", t: o.t || "def", m: m, k: cleChap(m, fichier), ch: ch, q: o.q, r: o.r, p: o.p || [], d: o.d || 1 };
      if (enregistrer(c)) cartes.push(c);
    });
  }
  /* Exercices : générés depuis les chapitres par outils/exercices.py (revision/exos-*.js). */
  function ajouterExos(liste) {
    liste.forEach(function (o) { o.type = "exo"; o.niv = o.niv || 3; if (enregistrer(o)) exos.push(o); });
  }
  function ajouterNotions(k, liste, nom, m) { notions[k] = liste; if (nom) { var c = chapitre(k, m || k.split("/")[0], nom); c.nom = nom; if (m) c.m = m; } }

  /* ---------- État ---------- */
  function vide() { return { v: 1, it: {}, br: {}, err: [], ex: [], enc: null, jours: {}, reg: {}, mig: {}, tr: {} }; }
  function lireCle(cle) {
    try { return racine.localStorage ? JSON.parse(racine.localStorage.getItem(cle) || "null") : null; } catch (e) { return null; }
  }
  function charger() {
    var e = lireCle(CLE);
    if (!e || e.v !== 1) e = vide();
    ["it", "br", "jours", "reg", "mig"].forEach(function (k) { e[k] = e[k] || {}; });
    e.err = e.err || []; e.ex = e.ex || [];
    migrer(e, lireCle("cours-qcm-v1"), lireCle("cours-site-v1"));
    return e;
  }
  function sauver(e) { try { if (racine.localStorage) racine.localStorage.setItem(CLE, JSON.stringify(e)); } catch (x) { /* stockage plein ou bloqué */ } }

  /* Reprise des anciennes données (une seule fois). Les anciennes clés ne sont pas effacées. */
  var ANCIENS_S = [0.3, 1, 2, 4, 8, 16];
  function migrer(e, qcm, site) {
    if (!e.mig.qcm) {
      if (qcm && qcm.q) Object.keys(qcm.q).forEach(function (id) {
        var a = qcm.q[id];
        if (!a || !a.n || e.it[id]) return;
        e.it[id] = { s: ANCIENS_S[a.b] || 1, dif: a.ko > a.ok ? 6.5 : 5, n: a.n, ok: a.ok || 0, ko: a.ko || 0, lap: Math.min(a.ko || 0, 3),
          der: a.d, due: a.due || a.d, h: [[a.d, a.b >= 2 ? 2 : 0, 0, 0, ""]] };
        if (a.ko && a.b <= 1) e.err.push({ id: id, m: id.split("-")[0], k: null, j: a.dk || a.d, j0: a.dk || a.d, cat: "cours", ma: "", bonne: "", note: "Erreur d'avant la mise à jour du site", n: a.ko, rev: a.due || a.d, ok: null });
      });
      if (qcm && qcm.jours) Object.keys(qcm.jours).forEach(function (j) {
        var a = qcm.jours[j];
        if (!e.jours[j]) e.jours[j] = { f: a.faits || 0, ok: a.justes || 0, sa: a.justes || 0, sec: 0, nv: a.nouveaux || 0 };
      });
      if (qcm && qcm.reglages && qcm.reglages.off) e.reg.off = qcm.reglages.off;
      e.mig.qcm = 1;
    }
    if (!e.mig.site) {
      var ch = (site && site.chapitres) || {};
      Object.keys(ch).forEach(function (chemin) {
        var x = ch[chemin] && ch[chemin].exos, k = chemin.replace(/^matieres\//, "").replace(/\.html$/, "");
        if (!x) return;
        Object.keys(x).forEach(function (eid) {
          var id = "exo:" + k + "#" + eid, j = ch[chemin].dernier ? jourDe(new Date(ch[chemin].dernier)) : aujourdhui();
          if (e.it[id] || (x[eid] !== "fait" && x[eid] !== "revoir")) return;
          var ok = x[eid] === "fait";
          e.it[id] = { s: ok ? 2 : 0.3, dif: 5, n: 1, ok: ok ? 1 : 0, ko: ok ? 0 : 1, lap: 0, der: j, due: plus(j, ok ? 2 : 1), h: [[j, ok ? 1 : 0, -1, 0, ""]] };
          if (!ok) e.err.push({ id: id, m: k.split("/")[0], k: k, j: j, j0: j, cat: "methode", ma: "", bonne: "", note: "Marqué « À revoir » dans le chapitre", n: 1, rev: plus(j, 1), ok: null });
        });
      });
      e.mig.site = 1;
    }
  }

  /* ---------- Répétition espacée ---------- */
  function R(t, S) { return Math.pow(1 + Math.max(0, t) / (9 * S), -1); }
  var S0 = [0.3, 1, 2.5, 5], MULT = [0, 0.45, 1, 1.5];
  function difficulte0(it) {
    var d = !it ? 2 : it.type === "exo" ? 1 + (it.niv - 1) / 3 : (it.d || 1);
    return borne(4 + 1.5 * (d - 1), 1, 10);
  }
  /* Temps « normal » pour répondre (secondes) : sert à repérer une réponse juste mais très lente ou très rapide. */
  function attendu(it) {
    if (!it) return 60;
    if (it.type === "carte") return it.t === "feynman" ? 240 : 25;
    if (it.type === "exo") return 180 + 120 * (it.niv || 3);
    return 20 + 15 * (it.d || 1) + (it.code ? 20 : 0);
  }
  function jour(etat, j) { return etat.jours[j] || (etat.jours[j] = { f: 0, ok: 0, sa: 0, sec: 0, nv: 0 }); }

  /* info : { auj, aide (indices vus ; 6 = correction lue avant d'avoir fini), sec, conf ("sur"|"hesite"|"devine"|"facile") } */
  function noter(etat, id, g, info) {
    info = info || {};
    var auj = info.auj || aujourdhui(), it = index[id];
    var s = etat.it[id] || (etat.it[id] = { s: 0, dif: difficulte0(it), n: 0, ok: 0, ko: 0, lap: 0, h: [] });
    var t = s.der ? ecart(s.der, auj) : 0;
    if (!s.n || !s.s) s.s = S0[g];
    else if (g === 0) { s.lap++; s.s = Math.max(0.3, s.s * 0.3); }
    else if (t > 0) s.s = Math.min(365, s.s * Math.max(1.05, 1 + 3 * ((11 - s.dif) / 10) * Math.pow(s.s, -0.2) * (1.6 - R(t, s.s)) * MULT[g]));
    s.dif = borne(s.dif + 0.9 * (1.5 - g), 1, 10);
    s.n++; if (g > 0) s.ok++; else s.ko++;
    s.der = auj;
    var iv = g === 0 ? 1 : Math.max(1, Math.round(s.s));
    if (info.conf === "devine" || info.conf === "hesite") iv = Math.min(iv, 2);
    iv = Math.min(iv, 60);
    var e = it && prochainExamen(it.m, auj);
    if (e && e.dans > 1) iv = Math.min(iv, Math.max(1, Math.floor(e.dans / 2)));
    s.due = plus(auj, iv);
    s.h.push([auj, g, info.aide || 0, Math.round(info.sec || 0), info.conf || ""]);
    if (s.h.length > 12) s.h.shift();
    var jj = jour(etat, auj);
    jj.f++; if (g >= 2) jj.ok++; if (g >= 2 && !info.aide) jj.sa++; if (s.n === 1) jj.nv++;
    jj.sec += Math.min(900, Math.round(info.sec || 0));
    validerErreurs(etat, id, g, info, auj);
    suivreTransfert(etat, id, g, info, auj);
    return s;
  }
  /* Notes à partir de ce qui s'est passé */
  function noteQCM(it, juste, conf, sec, rateAvant) {
    if (!juste) return 0;
    if (conf === "devine" || conf === "hesite" || rateAvant) return 1;
    if (sec && sec > 2.5 * attendu(it)) return 1;
    if (sec && sec < 0.35 * attendu(it)) return 3;
    return 2;
  }
  /* resultat : "seul" (trouvé sans aide) | "aide" (avec des indices) | "partiel" | "rate" */
  function noteExo(resultat, aide, conf) {
    if (resultat === "rate") return 0;
    if (resultat === "partiel" || resultat === "aide" || aide > 0) return 1;
    return conf === "facile" ? 3 : conf === "hesite" ? 1 : 2;
  }

  /* ---------- Erreurs ---------- */
  /* Classement automatique d'après l'explication de la mauvaise réponse choisie (ou l'étape où l'on a bloqué). */
  var REGLES = [
    ["calcul", /calcul|signe|arrondi|priorit|oubli(é|e)? (le|la|les|un|une|de)|faute de|multipli|divis|développ|exposant|virgule|unité|conversion/i],
    ["formule", /formule|théorème|identité|loi d|moivre|euler|pythagore|bézout|gauss|thévenin|norton|millman|kirchhoff|newton/i],
    ["enonce", /énoncé|la question|on demande|demandé|lire|lu /i],
    ["raisonnement", /réciproque|contraposée|implication|équivalen|suffi|nécessaire|conclu|raisonnement|contre-exemple|quantificateur|pour tout|il existe/i],
    ["methode", /méthode|il faut d'abord|on ne peut pas|stratégie|il faut|plutôt|technique/i],
    ["cours", /confond|définition|ce n'est pas|vocabulaire|notion|veut dire|signifie|par définition/i]
  ];
  function classer(texte, it) {
    var t = String(texte || "");
    for (var i = 0; i < REGLES.length; i++) if (REGLES[i][1].test(t)) return REGLES[i][0];
    if (it && it.type === "carte") return it.t === "formule" ? "formule" : "cours";
    return it && it.type === "qcm" && it.d === 1 ? "cours" : "methode";
  }
  /* Pour un exercice : là où l'aide a été nécessaire. aide = nombre d'indices vus avant de lire la correction. */
  function classerExo(aide) { return ["methode", "cours", "formule", "methode", "raisonnement", "raisonnement", "raisonnement"][borne(aide | 0, 0, 6)]; }
  function noterErreur(etat, o) {
    var auj = o.auj || aujourdhui(), it = index[o.id] || {};
    var e = etat.err.filter(function (x) { return x.id === o.id && !x.ok; })[0];
    if (e) { e.n++; e.j = auj; e.cat = o.cat || e.cat; if (o.ma) e.ma = o.ma; if (o.note) e.note = o.note; e.rev = plus(auj, 2); }
    else {
      e = { id: o.id, m: it.m || o.m, k: it.k || o.k || null, j: auj, j0: auj, cat: o.cat || classer("", it), ma: o.ma || "", bonne: o.bonne || "", note: o.note || "", n: 1, rev: plus(auj, 2), ok: null };
      etat.err.push(e);
    }
    var pre = prerequisFragiles(etat, e.k, auj);
    e.pre = pre.length ? pre.map(function (b) { return b.k; }) : undefined;
    if (etat.err.length > 400) etat.err = etat.err.filter(function (x, i) { return !x.ok || i > etat.err.length - 300; });
    return e;
  }
  /* Une erreur n'est corrigée qu'après une réussite SANS aide, au moins deux jours plus tard :
     sur la même question, ou (pour un exercice) sur un exercice semblable du même chapitre. */
  function validerErreurs(etat, id, g, info, auj) {
    if (g < 2 || info.aide) return;
    var it = index[id];
    etat.err.forEach(function (e) {
      if (e.ok || e.rev > auj) return;
      var x = index[e.id];
      if (e.id === id || (it && x && it.type === "exo" && x.type === "exo" && e.k === it.k && Math.abs(x.niv - it.niv) <= 1)) e.ok = auj;
    });
  }
  function erreursOuvertes(etat) { return etat.err.filter(function (e) { return !e.ok; }); }
  function recurrentes(etat) {
    var parCat = {}, parChap = {};
    erreursOuvertes(etat).forEach(function (e) {
      parCat[e.cat] = (parCat[e.cat] || 0) + e.n;
      if (e.k) parChap[e.k] = (parChap[e.k] || 0) + e.n;
    });
    function trier(o) { return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
    return { cats: trier(parCat), chapitres: trier(parChap), repetees: erreursOuvertes(etat).filter(function (e) { return e.n >= 2; }).sort(function (a, b) { return b.n - a.n; }) };
  }

  /* ---------- Maîtrise ---------- */
  function maitriseItem(s, auj) {
    if (!s || !s.n || !s.der) return null;
    var m = R(ecart(s.der, auj), s.s) * (1 - Math.exp(-s.s / 6));
    var der = s.h && s.h[s.h.length - 1];
    if (der && der[1] <= 1) m = Math.min(m, 0.45);
    return m;
  }
  function poids(it) { return it.type === "exo" ? (it.niv >= 5 ? 4 : 3) : 1; }
  function reussiSansAide(s) { return !!(s && s.h && s.h.some(function (h) { return h[1] >= 2 && h[2] === 0; })); }
  function bilanChap(etat, k, auj) {
    var c = chapitres[k];
    if (!c) return null;
    var total = 0, pv = 0, somme = 0, nb = 0, sansAide = 0, nbExos = 0, dues = 0, nivSA = {}, nivDispo = {};
    c.items.forEach(function (id) {
      var it = index[id], w = poids(it), s = etat.it[id];
      total += w;
      if (it.type === "exo") { nbExos++; nivDispo[it.niv] = 1; }
      var m = maitriseItem(s, auj);
      if (m == null) return;
      pv += w; somme += w * m; nb++;
      if (s.due <= auj) dues++;
      if (it.type === "exo" && reussiSansAide(s)) { sansAide++; nivSA[it.niv] = 1; }
    });
    var ma = pv ? somme / pv : null, exige = Math.min(2, nbExos), niveauxSA = Object.keys(nivSA).length, niveauxExiges = Math.min(2, Object.keys(nivDispo).length);
    var statut = !nb ? "nouveau" : pv < 3 ? "a-confirmer" : ma < 0.4 ? "fragile" : ma < 0.7 ? "en-cours" : (ma < 0.85 || sansAide < exige || niveauxSA < niveauxExiges) ? "solide" : "maitrise";
    return {
      k: k, m: c.m, nom: c.nom, href: c.href, maitrise: ma, couverture: total ? pv / total : 0,
      bas: total ? somme / total : 0, haut: total ? (somme + (total - pv) * 0.5) / total : 0,
      preuves: pv, nb: nb, total: c.items.length, sansAide: sansAide, nbExos: nbExos, exige: exige, niveauxSA: niveauxSA, niveauxExiges: niveauxExiges, dues: dues, statut: statut
    };
  }
  var STATUTS = { nouveau: "Pas commencé", "a-confirmer": "Trop peu de données", fragile: "Fragile", "en-cours": "En cours", solide: "Solide", maitrise: "Maîtrisé" };
  function chapitresDe(m) {
    return Object.keys(chapitres).map(function (k) { return chapitres[k]; })
      .filter(function (c) { return (!m || c.m === m) && c.items.length; })
      .sort(function (a, b) { return a.k < b.k ? -1 : 1; });
  }
  function prerequisFragiles(etat, k, auj) {
    return (PRE[k] || []).map(function (p) { return bilanChap(etat, p, auj); })
      .filter(function (b) { return b && (b.maitrise == null || b.bas < 0.4); });
  }
  function dependants(k) { return Object.keys(PRE).filter(function (x) { return PRE[x].indexOf(k) >= 0; }); }

  /* Les 7 dimensions demandées, à partir du type de chaque élément. */
  var DIMS = [["theorie", "Connaissances de cours"], ["formules", "Formules"], ["comprehension", "Compréhension"], ["application", "Application directe"],
    ["raisonnement", "Raisonnement"], ["complexe", "Résolution complexe"], ["autonomie", "Autonomie (sans aide)"]];
  function dimension(it) {
    if (it.type === "carte") return it.t === "formule" ? "formules" : "theorie";
    if (it.type === "qcm") return it.d >= 3 ? "raisonnement" : it.d === 2 ? "application" : "comprehension";
    return it.niv >= 5 ? "complexe" : it.niv >= 3 ? "raisonnement" : "application";
  }
  function bilanMatiere(etat, m, auj) {
    var chs = chapitresDe(m).map(function (c) { return bilanChap(etat, c.k, auj); });
    var tot = 0, bas = 0, haut = 0, preuves = 0, dims = {}, exT = 0, exSA = 0;
    chs.forEach(function (b) { var w = chapitres[b.k].items.reduce(function (s, id) { return s + poids(index[id]); }, 0); tot += w; bas += b.bas * w; haut += b.haut * w; preuves += b.preuves; });
    questions.concat(cartes, exos).forEach(function (it) {
      if (it.m !== m) return;
      var s = etat.it[it.id], v = maitriseItem(s, auj);
      if (v == null) return;
      var d = dimension(it), x = dims[d] || (dims[d] = [0, 0]);
      x[0] += v; x[1]++;
      if (it.type === "exo") { exT++; var h = s.h[s.h.length - 1]; if (h && h[1] >= 2 && h[2] === 0) exSA++; }
    });
    var res = {};
    DIMS.forEach(function (d) { var x = dims[d[0]]; res[d[0]] = x ? { v: x[0] / x[1], n: x[1] } : null; });
    res.autonomie = exT ? { v: exSA / exT, n: exT } : null;
    return { m: m, chapitres: chs, bas: tot ? bas / tot : 0, haut: tot ? haut / tot : 0, preuves: preuves, dims: res, examen: prochainExamen(m, auj) };
  }
  /* « Si je passais un contrôle aujourd'hui, où perdrais-je des points ? » */
  function risques(etat, m, auj) {
    var rec = recurrentes(etat).chapitres, errDe = {};
    rec.forEach(function (x) { errDe[x[0]] = x[1]; });
    return chapitresDe(m).map(function (c) {
      var b = bilanChap(etat, c.k, auj), raisons = [];
      if (!b.nb) raisons.push("jamais travaillé ici");
      else if (b.preuves < 3) raisons.push("trop peu d'exercices faits pour juger");
      else if (b.maitrise < 0.7) raisons.push("maîtrise " + Math.round(100 * b.maitrise) + " %");
      if (b.nb && b.nbExos && b.sansAide < b.exige) raisons.push(b.sansAide ? "un seul exercice réussi sans aide" : "aucun exercice réussi sans aide");
      if (errDe[c.k]) raisons.push(errDe[c.k] + " erreur" + (errDe[c.k] > 1 ? "s" : "") + " pas encore corrigée" + (errDe[c.k] > 1 ? "s" : ""));
      var pf = prerequisFragiles(etat, c.k, auj);
      if (pf.length) raisons.push("prérequis à consolider : " + pf.map(function (p) { return p.nom; }).join(", "));
      return { k: c.k, nom: c.nom, m: c.m, risque: (1 - b.bas) * (1 + 0.15 * (errDe[c.k] || 0)) * (1 + 0.2 * pf.length), raisons: raisons, b: b };
    }).sort(function (a, b) { return b.risque - a.risque; });
  }

  /* ---------- Choisir quoi travailler ---------- */
  function niveauCible(b) {
    var m = b && b.maitrise != null ? b.maitrise * Math.sqrt(b.couverture) : 0;
    return m < 0.2 ? 2 : m < 0.4 ? 3 : m < 0.55 ? 4 : m < 0.7 ? 5 : 6;
  }
  function priorites(etat, auj, filtre) {
    var bil = {};
    Object.keys(chapitres).forEach(function (k) { if (chapitres[k].items.length) bil[k] = bilanChap(etat, k, auj); });
    var p = {};
    Object.keys(bil).forEach(function (k) {
      var b = bil[k], c = chapitres[k];
      if (filtre && !filtre(c)) return;
      var faible = 1 - (b.maitrise == null ? 0 : b.maitrise * Math.sqrt(b.couverture));
      var v = urgence(c.m, auj) * (0.25 + faible);
      /* Le dernier examen blanc (ou diagnostic) de la matière, s'il a moins de 3 semaines : un chapitre raté y remonte. */
      var ex = (etat.ex || []).filter(function (r) { return r.m === c.m && r.parChap && r.parChap[k] && ecart(r.j, auj) <= 21; }).slice(-1)[0];
      if (ex) { var q = ex.parChap[k][0] / Math.max(1e-9, ex.parChap[k][1]); if (q < 0.6) v *= 1 + (0.6 - q); }
      dependants(k).forEach(function (d) { var bd = bil[d]; if (bd && b.bas < 0.5) v += 0.3 * urgence(chapitres[d].m, auj) * (1 - bd.bas); });
      p[k] = { k: k, p: v, b: b, examen: ex ? ex.parChap[k][0] / Math.max(1e-9, ex.parChap[k][1]) : null };
    });
    return Object.keys(p).map(function (k) { return p[k]; }).sort(function (a, b) { return b.p - a.p; });
  }
  function raisonChap(x, auj) {
    var c = chapitres[x.k], e = prochainExamen(c.m, auj), r = [];
    if (e) r.push(e.t + (e.dans === 0 ? " aujourd'hui" : e.dans === 1 ? " demain" : " dans " + e.dans + " jours"));
    r.push(!x.b.nb ? "chapitre pas encore travaillé" : "maîtrise " + Math.round(100 * (x.b.maitrise || 0)) + " %");
    if (x.examen != null && x.examen < 0.6) r.push("raté au dernier examen blanc (" + Math.round(100 * x.examen) + " %)");
    if (dependants(x.k).length && x.b.bas < 0.5) r.push("prérequis d'autres chapitres");
    return NOMS[c.m] + " · " + c.nom + " — " + r.join(", ");
  }
  function exosDe(k) { return exos.filter(function (x) { return x.k === k; }); }
  /* ---------- Compétences (= notions d'un chapitre) et exercices de transfert ---------- */
  function clesCompetence(it) {
    if (!it || it.type !== "exo") return [];
    return (it.no && it.no.length ? it.no : ["*"]).map(function (n) { return it.k + "#" + n; });
  }
  function nomCompetence(cle) {
    var p = cle.split("#"), x = (notions[p[0]] || []).filter(function (y) { return y.id === p[1]; })[0];
    return x ? x.t : chapitres[p[0]] ? chapitres[p[0]].nom : p[0];
  }
  function exosCompetence(cle) { var k = cle.split("#")[0]; return exos.filter(function (x) { return x.k === k && clesCompetence(x).indexOf(cle) >= 0; }); }
  /* Exercice semblable mais DIFFÉRENT : même chapitre, de préférence même notion et même niveau (ou le niveau visé),
     jamais fait ou pas réussi seul, pas déjà fait aujourd'hui. */
  function transfertPour(etat, id, auj, niveauVise) {
    var x = index[id];
    if (!x) return null;
    auj = auj || aujourdhui();
    var cles = clesCompetence(x), nv = niveauVise || x.niv;
    function partage(y) { var c = clesCompetence(y); return cles.some(function (k) { return c.indexOf(k) >= 0; }); }
    function cout(y) {
      var s = etat.it[y.id];
      return (partage(y) ? 0 : 20) + 3 * Math.abs(y.niv - nv) + (s && s.n ? 6 + (s.der === auj ? 40 : 0) + (reussiSansAide(s) ? 8 : 0) : 0);
    }
    return exosDe(x.k).filter(function (y) { return y.id !== id; }).sort(function (a, b) { return cout(a) - cout(b); })[0] || null;
  }
  function similaire(etat, id, auj) { return transfertPour(etat, id, auj); }
  /* Transferts : après un exercice raté, réussi avec aide ou dont on a lu la correction, chaque notion de l'exercice
     reste « à valider » jusqu'à la réussite SANS aide d'un AUTRE exercice de cette notion. */
  function suivreTransfert(etat, id, g, info, auj) {
    var it = index[id];
    if (!it || it.type !== "exo") return;
    var tr = etat.tr || (etat.tr = {}), cles = clesCompetence(it);
    if (g >= 2 && !info.aide) {
      Object.keys(tr).forEach(function (c) {
        var t = tr[c], src = index[t.src];
        if (t.src === id) return;
        var autres = exosCompetence(c).filter(function (x) { return x.id !== t.src; }).length;
        if (cles.indexOf(c) >= 0 || (!autres && src && src.k === it.k)) {
          (etat.trOk || (etat.trOk = [])).push([c, t.src, id, auj]);
          if (etat.trOk.length > 200) etat.trOk.shift();
          delete tr[c];
        }
      });
    } else cles.forEach(function (c) { var t = tr[c]; if (t) { t.n++; t.j = auj; t.src = id; } else tr[c] = { src: id, j0: auj, j: auj, n: 1 }; });
  }
  function transferts(etat, auj) {
    var tr = etat.tr || {};
    return Object.keys(tr).map(function (c) {
      var t = tr[c], k = c.split("#")[0];
      return { cle: c, k: k, m: chapitres[k] ? chapitres[k].m : k.split("/")[0], nom: nomCompetence(c), src: t.src, j0: t.j0 || t.j, n: t.n, exo: transfertPour(etat, t.src, auj) };
    }).sort(function (a, b) { return a.j0 < b.j0 ? -1 : 1; });
  }
  var COMP_STATUTS = { maitrisee: "Maîtrisée (réussie seul)", acquisition: "En cours d'acquisition", faible: "Faible", nouvelle: "Pas encore évaluée" };
  /* Maîtrise réelle d'une compétence : réussites SANS aide sur des exercices différents, à des niveaux différents,
     dernière tentative réussie, pas de transfert en attente, et pas oubliée depuis (probabilité de rappel ≥ 70 %). */
  function competences(etat, m, auj) {
    auj = auj || aujourdhui();
    var tr = etat.tr || {}, res = {};
    exos.forEach(function (x) {
      if (m && x.m !== m) return;
      clesCompetence(x).forEach(function (c) {
        var r = res[c] || (res[c] = { cle: c, k: x.k, m: x.m, nom: nomCompetence(c), chap: chapitres[x.k] ? chapitres[x.k].nom : x.k,
          nbExos: 0, nivDispo: {}, nivSeul: {}, seul: 0, aide: 0, rate: 0, tentes: 0, der: "", derG: null, memoire: 0 });
        r.nbExos++; r.nivDispo[x.niv] = 1;
        var s = etat.it[x.id];
        if (!s || !s.n) return;
        r.tentes++;
        if (reussiSansAide(s)) { r.seul++; r.nivSeul[x.niv] = 1; r.memoire = Math.max(r.memoire, R(ecart(s.der, auj), s.s)); }
        else if (s.h.some(function (h) { return h[1] >= 1; })) r.aide++;
        else r.rate++;
        var d = s.h[s.h.length - 1];
        if (d && d[0] >= r.der) { r.der = d[0]; r.derG = d[1]; }
      });
    });
    return Object.keys(res).map(function (c) {
      var r = res[c], nd = Object.keys(r.nivDispo).length;
      r.niveaux = Object.keys(r.nivSeul).map(Number).sort(function (a, b) { return a - b; });
      r.transfert = !!tr[c];
      r.statut = !r.tentes ? "nouvelle"
        : r.seul >= Math.min(2, r.nbExos) && r.niveaux.length >= Math.min(2, nd) && !r.transfert && r.derG >= 2 && r.memoire >= 0.7 ? "maitrisee"
        : r.derG === 0 || (!r.seul && !r.aide) ? "faible" : "acquisition";
      delete r.nivDispo; delete r.nivSeul;
      return r;
    });
  }
  /* Prérequis : la compétence la plus fragile des chapitres prérequis, avec un exercice ciblé (le plus simple pas encore réussi seul). */
  function prerequisCible(etat, k, auj) {
    auj = auj || aujourdhui();
    var pre = PRE[k] || [];
    if (!pre.length) return null;
    var rang = { faible: 0, nouvelle: 1, acquisition: 2, maitrisee: 3 };
    var l = competences(etat, null, auj).filter(function (c) { return pre.indexOf(c.k) >= 0 && c.statut !== "maitrisee"; })
      .sort(function (a, b) { return rang[a.statut] - rang[b.statut] || a.memoire - b.memoire || pre.indexOf(a.k) - pre.indexOf(b.k); });
    for (var i = 0; i < l.length; i++) {
      var ex = exosCompetence(l[i].cle).filter(function (x) { var s = etat.it[x.id]; return !reussiSansAide(s) && !(s && s.der === auj); })
        .sort(function (a, b) { return a.niv - b.niv; })[0];
      if (ex) return { cle: l[i].cle, nom: l[i].nom, k: l[i].k, chap: l[i].chap, statut: l[i].statut, exo: ex };
    }
    return null;
  }
  /* Ce qu'on propose après une erreur, selon son type. Renvoie [[élément, raison], …]. */
  function cibleErreur(etat, e, auj) {
    var it = index[e.id];
    if (!it) return [];
    if (it.type !== "exo") return [[it, "Erreur du " + e.j0 + " : vérifier qu'elle est corrigée"]];
    var res = [], cat = e.cat;
    function carte(formule) {
      return cartes.filter(function (c) { return c.k === it.k && c.t !== "feynman" && (!formule || c.t === "formule"); })
        .sort(function (a, b) { return (maitriseItem(etat.it[a.id], auj) || 0) - (maitriseItem(etat.it[b.id], auj) || 0); })[0];
    }
    if (cat === "prerequis") {
      var p = prerequisCible(etat, it.k, auj);
      if (p) res.push([p.exo, "Prérequis manquant : « " + p.nom + " » (" + p.chap + "), à retravailler avant de refaire l'exercice raté le " + e.j0]);
    }
    if (cat === "formule") { var c1 = carte(true) || carte(false); if (c1) res.push([c1, "Mémorisation : la formule oubliée le " + e.j0]); }
    if (cat === "cours") { var c2 = carte(false); if (c2) res.push([c2, "Compréhension : la notion mal comprise le " + e.j0]); }
    var plusSimple = cat === "cours" || cat === "prerequis";
    var x = transfertPour(etat, e.id, auj, plusSimple ? Math.max(2, it.niv - 1) : it.niv) || it;
    var pourquoi = { calcul: "erreur de calcul : même niveau, vérifie chaque ligne", formule: "formule oubliée : même niveau, sans regarder",
      cours: "notion mal comprise : un cran plus simple d'abord", methode: "mauvaise méthode : même type d'exercice", enonce: "énoncé mal lu : relis la question avant de calculer",
      raisonnement: "raisonnement : justifie chaque étape", prerequis: "après le prérequis, un cran plus simple" }[cat] || "vérifier que l'erreur est corrigée";
    res.push([x, (x === it ? "Erreur du " + e.j0 : "Exercice semblable à celui raté le " + e.j0) + " (" + pourquoi + ")"]);
    return res;
  }
  function entrelacer(liste) {
    var paquets = {}, ordre = [];
    liste.forEach(function (x) { var k = (index[x.id] || {}).k || "?"; if (!paquets[k]) { paquets[k] = []; ordre.push(k); } paquets[k].push(x); });
    var res = [], dernier = null, dernierExo = -3;
    while (res.length < liste.length) {
      var dispo = ordre.filter(function (k) { return paquets[k].length; });
      var choix = dispo.filter(function (k) { return k !== dernier; });
      if (!choix.length) choix = dispo;
      choix.sort(function (a, b) { return paquets[b].length - paquets[a].length; });
      var k = choix[0], i = 0;
      if (res.length - dernierExo < 3) { var j = paquets[k].findIndex(function (x) { return index[x.id] && index[x.id].type !== "exo"; }); if (j > 0) i = j; }
      var x = paquets[k].splice(i, 1)[0];
      if (index[x.id] && index[x.id].type === "exo") dernierExo = res.length;
      res.push(x); dernier = k;
    }
    return res;
  }
  /* Composer une séance.
     o : { auj, minutes, mode, matieres:[…], chapitres:[…], off:{m:1} }
     modes : jour · rapide · chapitre · matiere · difficiles · erreurs · inedites · sansaide · cartes · exos */
  function seance(etat, o) {
    o = o || {};
    var auj = o.auj || aujourdhui(), mode = o.mode || "jour", budget = (o.minutes || (mode === "rapide" ? 10 : 30)) * 60;
    var types = mode === "rapide" ? { qcm: 1, carte: 1 } : mode === "cartes" ? { carte: 1 } : mode === "exos" ? { exo: 1 } : { qcm: 1, carte: 1, exo: 1 };
    function ok(it) {
      return it && types[it.type] && (!o.matieres || o.matieres.indexOf(it.m) >= 0) && (!o.chapitres || o.chapitres.indexOf(it.k) >= 0) && !(o.off && o.off[it.m]);
    }
    var tous = questions.concat(cartes, exos).filter(ok), choix = [], pris = {}, nbFeynman = 0;
    function prendre(it, raison) {
      if (!it || pris[it.id] || budget <= 0 || !ok(it)) return false;
      if (it.t === "feynman") { if (nbFeynman) return false; nbFeynman++; }
      pris[it.id] = 1; choix.push({ id: it.id, raison: raison }); budget -= attendu(it);
      return true;
    }
    function st(it) { return etat.it[it.id]; }
    var prio = priorites(etat, auj, function (c) { return (!o.matieres || o.matieres.indexOf(c.m) >= 0) && (!o.chapitres || o.chapitres.indexOf(c.k) >= 0) && !(o.off && o.off[c.m]); });

    /* 0. Transferts en attente : un exercice différent de la même notion, à réussir sans aide pour valider. */
    if (mode === "jour" || mode === "transferts" || mode === "erreurs" || mode === "sansaide" || mode === "matiere" || mode === "chapitre" || mode === "exos") {
      transferts(etat, auj).forEach(function (t) {
        if (t.exo) prendre(t.exo, "Exercice de transfert : réussis « " + t.nom + " » sans aide pour valider la compétence");
      });
      if (mode === "transferts") return { items: entrelacer(choix), mode: mode };
    }
    /* 1. Erreurs à vérifier (au moins deux jours après), avec une cible adaptée au type d'erreur. */
    if (mode === "jour" || mode === "erreurs" || mode === "sansaide" || mode === "matiere" || mode === "chapitre") {
      erreursOuvertes(etat).filter(function (e) { return mode === "erreurs" || e.rev <= auj; })
        .sort(function (a, b) { return b.n - a.n; })
        .forEach(function (e) {
          cibleErreur(etat, e, auj).forEach(function (x) { prendre(x[0], x[1]); });
        });
      if (mode === "erreurs") return { items: entrelacer(choix), mode: mode };
    }
    /* 2. Révisions dues (répétition espacée), les plus en retard et les plus urgentes d'abord. */
    var plafond = budget * (mode === "inedites" ? 0 : mode === "rapide" || mode === "cartes" ? 1 : 0.65), avant = budget;
    tous.filter(function (it) { var s = st(it); return s && s.n && s.due <= auj; })
      .filter(function (it) { return mode !== "difficiles" || st(it).dif >= 6.5 || st(it).lap >= 2; })
      .sort(function (a, b) {
        function v(it) { var s = st(it); return (ecart(s.due, auj) + 1) * urgence(it.m, auj) * (1 + s.lap) * (1.2 - (maitriseItem(s, auj) || 0)); }
        return v(b) - v(a);
      })
      .forEach(function (it) { if (avant - budget < plafond) prendre(it, "À revoir aujourd'hui (répétition espacée)"); });
    /* 3. Du nouveau, dans les chapitres prioritaires : une carte, des QCM, un exercice au bon niveau. */
    var tour = 0;
    while (budget > 0 && tour < 6) {
      var avance = false;
      prio.slice(0, mode === "chapitre" ? 1 : 4 + tour).forEach(function (x) {
        if (budget <= 0) return;
        var raison = raisonChap(x, auj), dans = tous.filter(function (it) { return it.k === x.k && !pris[it.id]; });
        var neuf = dans.filter(function (it) { return !st(it) || !st(it).n; });
        if (mode === "difficiles") neuf = neuf.filter(function (it) { return it.type === "exo" ? it.niv >= 4 : it.type === "qcm" ? it.d >= 2 : false; });
        var carte = neuf.filter(function (it) { return it.type === "carte" && it.t !== "feynman"; })[0];
        var qcms = neuf.filter(function (it) { return it.type === "qcm"; }).sort(function (a, b) { return a.d - b.d || a.ordre - b.ordre; });
        var cible = niveauCible(x.b);
        var exo = (mode === "inedites" ? neuf : dans).filter(function (it) { return it.type === "exo" && (!st(it) || st(it).der !== auj); })
          .sort(function (a, b) { return Math.abs(a.niv - cible) - Math.abs(b.niv - cible) || (st(a) ? 1 : 0) - (st(b) ? 1 : 0) || (b.prio || 0) - (a.prio || 0); })[0];
        if (prendre(carte, "Rappel actif · " + raison)) avance = true;
        if (prendre(qcms[0], "Nouveau · " + raison)) avance = true;
        if (tour > 0 && prendre(qcms[1], "Nouveau · " + raison)) avance = true;
        if (exo && prendre(exo, "Exercice niveau " + exo.niv + " (adapté à ton niveau) · " + raison)) avance = true;
        if (x.b.nb >= 4 && Math.random() < 0.35) prendre(dans.filter(function (it) { return it.t === "feynman"; })[0], "Explique avec tes mots · " + raison);
      });
      if (!avance) break;
      tour++;
    }
    return { items: entrelacer(choix), mode: mode };
  }

  /* ---------- Planning adaptatif ---------- */
  /* o : { auj, jours (7), dispo(date) → minutes disponibles ce jour-là } */
  function plan(etat, o) {
    o = o || {};
    var auj = o.auj || aujourdhui(), n = o.jours || 7, res = [];
    var dues = {};
    Object.keys(etat.it).forEach(function (id) { var s = etat.it[id]; if (index[id] && s.due) { var d = s.due < auj ? auj : s.due; dues[d] = (dues[d] || 0) + attendu(index[id]); } });
    for (var i = 0; i < n; i++) {
      var date = plus(auj, i), dispo = o.dispo ? o.dispo(date) : 60, taches = [];
      if (!dispo) { res.push({ date: date, minutes: 0, taches: [] }); continue; }
      var rev = Math.min(Math.round((dues[date] || 0) / 60), Math.round(dispo * 0.4));
      if (rev >= 5) taches.push({ min: rev, t: "Révisions dues (QCM, cartes, exercices déjà vus)", pourquoi: "Répétition espacée : c'est le jour où tu risques de les oublier." });
      var reste = dispo - (rev >= 5 ? rev : 0);
      var exDemain = EXAMENS.filter(function (e) { return e.date === plus(date, 1); });
      if (exDemain.length) {
        exDemain.forEach(function (e) { taches.push({ m: e.m, min: Math.max(30, Math.round(reste / exDemain.length)), t: "Examen blanc chronométré puis séance « Mes erreurs » — " + NOMS[e.m], pourquoi: e.t + " demain : conditions réelles, puis on corrige les dernières lacunes. Couche-toi tôt." }); });
        res.push({ date: date, minutes: dispo, taches: taches }); continue;
      }
      var ms = Object.keys(NOMS).map(function (m) {
        var e = prochainExamen(m, date);
        if (!e || !chapitresDe(m).length) return null;
        var b = bilanMatiere(etat, m, auj);
        return { m: m, e: e, w: urgence(m, date) * (1.1 - b.bas) };
      }).filter(Boolean).sort(function (a, b) { return b.w - a.w; }).slice(0, reste >= 75 ? 2 : 1);
      var tw = ms.reduce(function (s, x) { return s + x.w; }, 0);
      ms.forEach(function (x) {
        var min = Math.max(20, Math.round(reste * x.w / tw / 5) * 5);
        var chs = priorites(etat, date, function (c) { return c.m === x.m; }).slice(0, min >= 50 ? 2 : 1);
        taches.push({
          m: x.m, min: min, k: chs.map(function (c) { return c.k; }),
          t: NOMS[x.m] + " : exercices " + chs.map(function (c) { return "« " + c.b.nom + " » (niveau " + niveauCible(c.b) + ")"; }).join(" puis ") + " + rappel actif",
          pourquoi: x.e.t + " dans " + x.e.dans + " jour" + (x.e.dans > 1 ? "s" : "") + " ; " + chs.map(function (c) { return c.b.nom + (c.b.nb ? " à " + Math.round(100 * (c.b.maitrise || 0)) + " %" : " pas encore travaillé"); }).join(", ") + "." + (min > 30 ? " Par blocs de 25 min + 5 min de pause." : "")
        });
      });
      res.push({ date: date, minutes: dispo, taches: taches });
    }
    return res;
  }

  /* ---------- Examens blancs ---------- */
  function noterExamen(etat, r) {
    etat.ex.push(r);
    if (etat.ex.length > 60) etat.ex.shift();
  }

  /* ---------- Réponses numériques (« 2,5 », « -pi/3 », « sqrt(3)/2 », « e^2 »…) ---------- */
  function evaluer(txt) {
    if (txt == null) return NaN;
    var s = String(txt).trim().toLowerCase();
    if (!s) return NaN;
    s = s.replace(/[−–]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/π/g, "pi").replace(/√/g, "sqrt")
      .replace(/\{/g, "(").replace(/\}/g, ")").replace(/(\d),(\d)/g, "$1.$2").replace(/\s+/g, "");
    var inf = s.match(/^([+-]?)(∞|inf|infini|infinity)$/);
    if (inf) return inf[1] === "-" ? -Infinity : Infinity;
    s = s.replace(/(m\/s²|m\/s2|m\/s\^2|m\/s|rad\/s|km\/h|kg|°|[njwmvaω]|ohms?)$/, "");
    if (!/^[0-9.+\-*/^()a-z]*$/.test(s) || s.replace(/sqrt|ln|exp|pi|e/g, "").replace(/[0-9.+\-*/^()]/g, "")) return NaN;
    s = s.replace(/(sqrt|ln|exp)([0-9.]+|pi|e)(?![0-9.a-z])/g, "$1($2)")
      .replace(/([0-9)])(?=[a-z(])/g, "$1*").replace(/\)(?=[0-9])/g, ")*")
      .replace(/\^/g, "**").replace(/sqrt/g, "Math.sqrt").replace(/ln/g, "Math.log").replace(/exp/g, "Math.exp")
      .replace(/pi/g, "Math.PI").replace(/(^|[^a-z.A-Z])e(?![a-z])/g, "$1Math.E");
    try { var v = Function('"use strict";return (' + s + ");")(); return typeof v === "number" && !isNaN(v) ? v : NaN; } catch (e) { return NaN; }
  }
  function numJuste(saisie, attenduTxt, tol) {
    var x = evaluer(saisie);
    if (isNaN(x)) return false;
    return String(attenduTxt).split("|").some(function (r) {
      var y = evaluer(r);
      if (isNaN(y)) return false;
      if (!isFinite(x) || !isFinite(y)) return x === y;
      return Math.abs(x - y) <= (tol == null ? 0.005 : tol) * Math.max(1, Math.abs(y));
    });
  }

  /* ---------- Statistiques ---------- */
  function serie(etat, auj) {
    var n = 0, j = auj;
    if (!(etat.jours[j] && etat.jours[j].f)) j = plus(j, -1);
    while (etat.jours[j] && etat.jours[j].f) { n++; j = plus(j, -1); }
    return n;
  }
  function semaine(etat, auj, decalage) {
    var r = { f: 0, ok: 0, sa: 0, sec: 0, nv: 0, jours: 0 };
    for (var i = 0; i < 7; i++) {
      var j = etat.jours[plus(auj, -i - 7 * (decalage || 0))];
      if (!j || !j.f) continue;
      r.jours++; ["f", "ok", "sa", "sec", "nv"].forEach(function (k) { r[k] += j[k] || 0; });
    }
    return r;
  }
  function tempsMoyenExo(etat) {
    var t = 0, n = 0;
    exos.forEach(function (x) { var s = etat.it[x.id]; if (s) s.h.forEach(function (h) { if (h[3] > 30) { t += h[3]; n++; } }); });
    return n ? t / n : null;
  }
  function dues(etat, auj, jusquA) {
    return Object.keys(etat.it).filter(function (id) { var s = etat.it[id]; return index[id] && s.due && s.due <= (jusquA || auj); });
  }

  var Moteur = {
    CLE: CLE, NOMS: NOMS, CATS: CATS, PRE: PRE, DIMS: DIMS, STATUTS: STATUTS, COMP_STATUTS: COMP_STATUTS,
    competences: competences, transferts: transferts, transfertPour: transfertPour, prerequisCible: prerequisCible, cibleErreur: cibleErreur, clesCompetence: clesCompetence, nomCompetence: nomCompetence,
    jourDe: jourDe, plus: plus, ecart: ecart, aujourdhui: aujourdhui, slug: slug,
    examens: examens, prochainExamen: prochainExamen, urgence: urgence,
    ajouter: ajouter, ajouterCartes: ajouterCartes, ajouterExos: ajouterExos, ajouterNotions: ajouterNotions,
    questions: questions, cartes: cartes, exos: exos, index: index, chapitres: chapitres, notions: notions, cleChap: cleChap,
    vide: vide, charger: charger, sauver: sauver, migrer: migrer,
    R: R, noter: noter, noteQCM: noteQCM, noteExo: noteExo, attendu: attendu,
    classer: classer, classerExo: classerExo, noterErreur: noterErreur, erreursOuvertes: erreursOuvertes, recurrentes: recurrentes,
    maitriseItem: maitriseItem, bilanChap: bilanChap, bilanMatiere: bilanMatiere, chapitresDe: chapitresDe, risques: risques,
    prerequisFragiles: prerequisFragiles, dependants: dependants, niveauCible: niveauCible, priorites: priorites,
    exosDe: exosDe, similaire: similaire, entrelacer: entrelacer, seance: seance, plan: plan,
    noterExamen: noterExamen, evaluer: evaluer, numJuste: numJuste, serie: serie, semaine: semaine, tempsMoyenExo: tempsMoyenExo, dues: dues,
    reussiSansAide: reussiSansAide
  };
  racine.Moteur = Moteur;
  /* Les banques de QCM existantes appellent QCM.ajouter(…) : on garde ce nom. */
  racine.QCM = { ajouter: ajouter, questions: questions, index: index };
  if (typeof module !== "undefined" && module.exports) module.exports = Moteur;
})(typeof window !== "undefined" ? window : globalThis);
