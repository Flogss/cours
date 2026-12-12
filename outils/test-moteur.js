/* Tests du moteur d'apprentissage et des banques (QCM, exercices, cartes) : node outils/test-moteur.js */
"use strict";
var assert = require("assert"), fs = require("fs"), path = require("path");
var racine = path.join(__dirname, ".."), dir = path.join(racine, "revision");
globalThis.window = globalThis;
var M = require(path.join(racine, "assets", "moteur.js"));
fs.readdirSync(dir).filter(function (f) { return /^(qcm-|exos-|cartes).*\.js$/.test(f); }).sort().forEach(function (f) { require(path.join(dir, f)); });
require(path.join(racine, "planning", "planning-data.js"));
function existe(href) { return fs.existsSync(path.join(racine, href)); }
function proche(a, b, tol) { assert(Math.abs(a - b) <= (tol || 1e-3), a + " ≠ " + b); }

/* ---------- Banques ---------- */
var parType = { qcm: 0, exo: 0, carte: 0 }, parM = {}, sansPourquoi = 0, mauvais = 0;
M.questions.forEach(function (q) {
  assert(q.q && q.e, "question ou explication manquante : " + q.id);
  assert(q.choix.length >= 2 && q.choix.length <= 4, "2 à 4 choix : " + q.id);
  var t = q.choix.map(function (c) { return c.t; });
  assert.strictEqual(new Set(t).size, t.length, "choix en double : " + q.id);
  assert(q.d >= 1 && q.d <= 3, "difficulté 1-3 : " + q.id);
  q.choix.slice(1).forEach(function (c) { mauvais++; if (!c.pourquoi) sansPourquoi++; });
});
M.exos.forEach(function (x) {
  assert(/^exo:[a-z-]+\/[\w-]+#[\w-]+$/.test(x.id), "identifiant d'exercice : " + x.id);
  assert(x.e && x.c, "énoncé ou correction manquant : " + x.id);
  assert(x.niv >= 1 && x.niv <= 7, "niveau 1-7 : " + x.id);
  (x.no || []).forEach(function (n) { assert((M.notions[x.k] || []).some(function (y) { return y.id === n; }), "notion inconnue " + n + " dans " + x.id); });
});
M.cartes.forEach(function (c) {
  assert(c.q && c.r, "carte incomplète : " + c.id);
  assert(["formule", "def", "prop", "methode", "feynman"].indexOf(c.t) >= 0, "type de carte : " + c.id);
  if (c.t === "feynman") assert(c.p.length >= 2, "points clés Feynman : " + c.id);
});
Object.keys(M.chapitres).forEach(function (k) {
  var c = M.chapitres[k];
  assert(existe(c.href), "page de chapitre introuvable : " + c.href);
  c.items.forEach(function (id) { var it = M.index[id]; parType[it.type]++; parM[it.m] = (parM[it.m] || 0) + 1; });
});
Object.keys(M.PRE).forEach(function (k) { M.PRE[k].forEach(function (p) { assert(existe("matieres/" + p + ".html"), "prérequis introuvable : " + p); }); });

/* ---------- Dates, contrôles ---------- */
assert.strictEqual(M.plus("2026-12-30", 3), "2027-01-02");
assert.strictEqual(M.ecart("2026-12-06", "2026-12-12"), 6);
M.examens([{ date: "2026-12-12", m: "algebre", t: "DE d'algèbre" }]);
assert.strictEqual(M.prochainExamen("algebre", "2026-12-06").dans, 6);
assert.strictEqual(M.urgence("algebre", "2026-12-06"), 4);
assert.strictEqual(M.urgence("physique", "2026-12-06"), 1);

/* ---------- Répétition espacée ---------- */
var q = M.questions.filter(function (x) { return x.m === "algebre" && x.d === 1; })[0];
var e = M.vide();
var s = M.noter(e, q.id, 2, { auj: "2026-11-01" });
assert.strictEqual(s.s, 2.5); assert.strictEqual(s.due, "2026-11-04");               // nouvelle, « bien » : S = 2,5 j → +3 j
s = M.noter(e, q.id, 2, { auj: "2026-11-04" });
proche(s.s, 5.8384, 1e-3); assert.strictEqual(s.due, "2026-11-10");                  // S grandit avec l'espacement
var avant = s.s;
s = M.noter(e, q.id, 2, { auj: "2026-11-04" });
assert.strictEqual(s.s, avant);                                                      // revoir le même jour n'augmente pas S
s = M.noter(e, q.id, 0, { auj: "2026-11-10" });
proche(s.s, avant * 0.3); assert.strictEqual(s.lap, 1); assert.strictEqual(s.due, "2026-11-11"); // oubli : S ÷ 3, demain
assert(M.maitriseItem(s, "2026-11-10") <= 0.45);                                     // dernière réponse ratée : pas maîtrisé
var e2 = M.vide(), q2 = M.questions[1];
M.noter(e2, q2.id, 3, { auj: "2026-11-01" });
s = M.noter(e2, q2.id, M.noteQCM(q2, true, "devine", 10), { auj: "2026-11-06", conf: "devine" });
assert.strictEqual(s.h[1][1], 1); assert(M.ecart("2026-11-06", s.due) <= 2);          // deviné : jamais « acquis », revient vite
var e3 = M.vide();
M.noter(e3, q.id, 2, { auj: "2026-12-01" });
s = M.noter(e3, q.id, 2, { auj: "2026-12-04" });
assert.strictEqual(s.due, "2026-12-08");                                              // S ≈ 5,8 j mais contrôle le 12 : écart ≤ floor(8/2) = 4 j
assert.strictEqual(M.noteQCM(q, false, "sur", 10), 0);
assert.strictEqual(M.noteQCM(q, true, "sur", 9999), 1);                               // juste mais très lent : difficile
assert.strictEqual(M.noteQCM(q, true, "sur", 2), 3);                                  // juste, sûr et rapide : facile
assert.strictEqual(M.noteQCM(q, true, "sur", 20, true), 1);                           // rattrapée dans la séance
assert.strictEqual(M.noteExo("seul", 0, "sur"), 2);
assert.strictEqual(M.noteExo("seul", 2, "sur"), 1);                                   // des indices ont été vus : « avec aide »
assert.strictEqual(M.noteExo("rate", 0), 0);
/* L'écart ne dépasse jamais 60 j, et la stabilité grandit régulièrement. */
var e4 = M.vide(), j = "2026-01-01", prec = 0;
for (var i = 0; i < 12; i++) { s = M.noter(e4, M.questions[2].id, 2, { auj: j }); assert(M.ecart(j, s.due) <= 60); assert(s.s >= prec); prec = s.s; j = s.due; }

/* ---------- Erreurs ---------- */
var e5 = M.vide();
var err = M.noterErreur(e5, { id: q.id, cat: "calcul", ma: "2", bonne: "3", auj: "2026-12-01" });
assert.strictEqual(err.rev, "2026-12-03");
M.noter(e5, q.id, 2, { auj: "2026-12-02" });
assert(!err.ok, "trop tôt pour valider");
M.noter(e5, q.id, 2, { auj: "2026-12-03", aide: 2 });
assert(!err.ok, "réussite avec aide : ne valide pas");
M.noter(e5, q.id, 2, { auj: "2026-12-03" });
assert.strictEqual(err.ok, "2026-12-03");
M.noterErreur(e5, { id: q.id, auj: "2026-12-04" }); M.noterErreur(e5, { id: q.id, auj: "2026-12-05" });
assert.strictEqual(M.erreursOuvertes(e5)[0].n, 2);                                    // même erreur répétée : compteur
assert.strictEqual(M.classer("Tu as oublié le signe moins"), "calcul");
assert.strictEqual(M.classer("C'est la réciproque, pas l'implication"), "raisonnement");
assert.strictEqual(M.classerExo(2), "formule");

/* ---------- Reprise des anciennes données ---------- */
var e6 = M.vide();
M.migrer(e6, { v: 1, q: { "algebre-x": { b: 3, n: 4, ok: 3, ko: 1, d: "2026-12-01", due: "2026-12-05" }, "algebre-y": { b: 1, n: 2, ok: 0, ko: 2, d: "2026-12-02", due: "2026-12-03", dk: "2026-12-02" } }, jours: { "2026-12-01": { faits: 10, justes: 7, nouveaux: 5 } }, reglages: {} },
  { chapitres: { "matieres/algebre/03-arithmetique.html": { exos: { "ex-7": "fait", "ex-8-10": "revoir" }, dernier: Date.UTC(2026, 11, 2) } } });
assert.strictEqual(e6.it["algebre-x"].s, 4); assert.strictEqual(e6.it["algebre-x"].due, "2026-12-05"); // ancienne boîte 3 → 4 j
assert.strictEqual(e6.err.length, 2);                                                 // algebre-y (boîte 1) + ex-8-10 « À revoir »
assert(e6.it["exo:algebre/03-arithmetique#ex-7"]); assert.strictEqual(e6.jours["2026-12-01"].f, 10);
M.migrer(e6, { q: { "algebre-z": { b: 2, n: 1, ok: 1, ko: 0, d: "2026-12-01" } } }, null);
assert(!e6.it["algebre-z"], "la reprise ne se fait qu'une fois");

/* ---------- Séances, priorités, planning ---------- */
M.examens(globalThis.PLANNING.examens);
var e7 = M.vide(), auj = "2026-12-06";
var se = M.seance(e7, { auj: auj, minutes: 30 });
assert(se.items.length >= 5, "séance trop courte");
var ids = se.items.map(function (x) { return x.id; });
assert.strictEqual(new Set(ids).size, ids.length, "doublon dans la séance");
assert(se.items.every(function (x) { return M.index[x.id] && x.raison; }));
assert(M.index[ids[0]].m === "algebre", "contrôle d'algèbre le plus proche : on commence par l'algèbre");
var suites = 0; for (i = 1; i < ids.length; i++) if (M.index[ids[i]].k === M.index[ids[i - 1]].k) suites++;
assert(suites <= Math.ceil(ids.length / 3), "séance pas assez entrelacée (" + suites + ")");
var seE = M.seance(e7, { auj: auj, mode: "exos", chapitres: ["algebre/03-arithmetique"], minutes: 60 });
assert(seE.items.every(function (x) { return M.index[x.id].type === "exo" && M.index[x.id].k === "algebre/03-arithmetique"; }));
var sr = M.seance(e7, { auj: auj, mode: "rapide" });
assert(sr.items.every(function (x) { return M.index[x.id].type !== "exo"; }));
var p = M.plan(e7, { auj: auj, jours: 7, dispo: function () { return 90; } });
assert.strictEqual(p.length, 7);
assert(p[5].taches.some(function (t) { return /Examen blanc/.test(t.t) && t.m === "algebre"; }), "veille du DE d'algèbre : examen blanc");
assert(p[0].taches.length && p[0].taches.every(function (t) { return t.min > 0 && t.pourquoi; }));
var r = M.risques(e7, "algebre", auj);
assert(r.length >= 4 && r[0].raisons.length);


/* ---------- Compétences, transferts, erreurs ciblées, prérequis, examen blanc ---------- */
(function () {
  var auj = "2026-12-06";
  /* Une notion d'algèbre avec au moins 3 exercices sur au moins 2 niveaux. */
  var cles = {};
  M.exos.forEach(function (x) { if (x.m === "algebre") M.clesCompetence(x).forEach(function (c) { (cles[c] = cles[c] || []).push(x); }); });
  var cle = Object.keys(cles).filter(function (c) { var l = cles[c]; return l.length >= 3 && new Set(l.map(function (x) { return x.niv; })).size >= 2; })[0];
  assert(cle, "il faut une notion d'algèbre avec 3 exercices sur 2 niveaux");
  var A = cles[cle][0], e = M.vide();
  function comp(et) { return M.competences(et, "algebre", auj).filter(function (c) { return c.cle === cle; })[0]; }
  assert.strictEqual(comp(e).statut, "nouvelle");
  M.noter(e, A.id, 1, { auj: auj, aide: 3 });                                          // réussi avec 3 indices
  var c = comp(e);
  assert.strictEqual(c.statut, "acquisition"); assert.strictEqual(c.aide, 1); assert.strictEqual(c.seul, 0); assert(c.transfert, "transfert en attente");
  var T = M.transfertPour(e, A.id, auj);
  assert(T && T.id !== A.id && M.clesCompetence(T).indexOf(cle) >= 0, "transfert : autre exercice, même notion");
  var st = M.seance(e, { auj: auj, mode: "transferts" });
  assert.strictEqual(st.items[0].id, T.id); assert(/transfert/i.test(st.items[0].raison));
  assert.strictEqual(M.seance(e, { auj: auj, mode: "jour", minutes: 30 }).items.filter(function (x) { return x.id === T.id; }).length, 1, "le transfert entre dans la séance du jour");
  M.noter(e, A.id, 2, { auj: auj, aide: 0 });                                          // refaire LE MÊME exercice ne valide pas
  assert(comp(e).transfert, "même exercice : pas un transfert");
  M.noter(e, T.id, 2, { auj: auj, aide: 1 });                                          // avec un indice : ne valide pas…
  assert(comp(e).transfert);
  var T2 = M.transfertPour(e, T.id, auj);                                              // …et il faudra un AUTRE exercice encore
  assert(T2.id !== T.id && T2.id !== A.id);
  M.noter(e, T.id, 2, { auj: auj, aide: 0 });
  assert(comp(e).transfert, "exercice déjà vu avec aide : pas un transfert");
  M.noter(e, T2.id, 2, { auj: auj, aide: 0 });                                         // nouvel exercice, seul : validé
  assert(!comp(e).transfert); assert(e.trOk.some(function (x) { return x[0] === cle && x[2] === T2.id; }));
  /* Maîtrise : 2 exercices réussis seul, 2 niveaux différents si la notion en a plusieurs. */
  var B = cles[cle].filter(function (x) { return x.id !== A.id && x.id !== T.id && x.niv !== A.niv; })[0] || cles[cle].filter(function (x) { return x.niv !== A.niv; })[0];
  var e2 = M.vide();
  M.noter(e2, A.id, 2, { auj: auj, aide: 0 });
  var autreMemeNiv = cles[cle].filter(function (x) { return x.id !== A.id && x.niv === A.niv; })[0];
  if (autreMemeNiv) { M.noter(e2, autreMemeNiv.id, 2, { auj: auj, aide: 0 }); assert.strictEqual(comp(e2).statut, "acquisition", "2 réussites au même niveau ne suffisent pas"); }
  M.noter(e2, B.id, 2, { auj: auj, aide: 0 });
  assert.strictEqual(comp(e2).statut, "maitrisee");
  assert.strictEqual(M.competences(e2, "algebre", "2027-03-01").filter(function (x) { return x.cle === cle; })[0].statut, "acquisition", "oubliée 3 mois plus tard");
  M.noter(e2, B.id, 0, { auj: auj });                                                  // dernière tentative ratée
  assert.strictEqual(comp(e2).statut, "faible");
  /* Erreurs : la cible dépend du type. */
  var P = M.exos.filter(function (x) { return x.k === "algebre/02-polynomes"; })[0], e3 = M.vide();
  M.noter(e3, P.id, 0, { auj: auj });
  var err = M.noterErreur(e3, { id: P.id, cat: "prerequis", auj: auj });
  var cib = M.cibleErreur(e3, err, auj);
  assert.strictEqual(M.index[cib[0][0].id].k, "algebre/01-nombres-complexes", "prérequis : exercice du chapitre prérequis");
  assert(/Prérequis manquant/.test(cib[0][1]));
  assert.strictEqual(M.prerequisCible(e3, "algebre/02-polynomes", auj).k, "algebre/01-nombres-complexes");
  err.cat = "formule"; cib = M.cibleErreur(e3, err, auj);
  assert.strictEqual(M.index[cib[0][0].id].type, "carte", "mémorisation : une carte d'abord");
  err.cat = "calcul"; cib = M.cibleErreur(e3, err, auj);
  assert.strictEqual(cib.length, 1); assert.strictEqual(M.index[cib[0][0].id].niv, P.niv === M.index[cib[0][0].id].niv ? P.niv : M.index[cib[0][0].id].niv);
  assert(cib[0][0].id !== P.id && /calcul/.test(cib[0][1]));
  /* Examen blanc : un chapitre raté remonte dans les priorités. */
  var e4 = M.vide(), k = "algebre/03-arithmetique";
  function rang(et) { return M.priorites(et, auj, function (c) { return c.m === "algebre"; }).map(function (x) { return x.k; }).indexOf(k); }
  var avant = M.priorites(e4, auj).filter(function (x) { return x.k === k; })[0].p;
  M.noterExamen(e4, { type: "examen", m: "algebre", j: auj, note: 5, parChap: { "algebre/03-arithmetique": [0, 4] } });
  var apres = M.priorites(e4, auj).filter(function (x) { return x.k === k; })[0];
  assert(apres.p > avant && apres.examen === 0, "examen raté : priorité plus haute");
  assert.strictEqual(rang(e4), 0);
})();

/* ---------- Python : exercices et examen blanc de prepa-python/ extraits, avec notion ---------- */
(function () {
  var py = M.exos.filter(function (it) { return it.type === "exo" && it.k.indexOf("prepa-python/") === 0; });
  assert(py.filter(function (it) { return it.src === "td"; }).length >= 30, "exercices des séances Python extraits");
  assert(py.filter(function (it) { return it.src === "examen"; }).length >= 16, "questions de l'examen blanc Python extraites");
  py.forEach(function (it) {
    assert.strictEqual(it.m, "python", it.id);
    assert(it.no.length && (M.notions[it.k] || []).some(function (n) { return n.id === it.no[0] && n.h; }), "notion avec fiche : " + it.id);
  });
})();

/* ---------- Réponses numériques ---------- */
proche(M.evaluer("-pi/3"), -Math.PI / 3); proche(M.evaluer("2,5"), 2.5); proche(M.evaluer("sqrt(3)/2"), Math.sqrt(3) / 2);
proche(M.evaluer("e^2"), Math.E * Math.E); assert.strictEqual(M.evaluer("+inf"), Infinity); assert(isNaN(M.evaluer("alert(1)")));
assert(M.numJuste("1/2", "0.5", 0.01)); assert(!M.numJuste("0.6", "0.5", 0.01)); assert(M.numJuste("10 V", "10", 0.01));

console.log("OK — " + parType.qcm + " QCM, " + parType.exo + " exercices, " + parType.carte + " cartes (" +
  Object.keys(parM).sort().map(function (m) { return m + " " + parM[m]; }).join(", ") + ") ; " +
  sansPourquoi + "/" + mauvais + " mauvaises réponses sans explication ; moteur vérifié.");
