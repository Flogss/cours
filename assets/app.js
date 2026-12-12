/* Accueil (tableau de bord personnel) et page d'une matière.
   Données : data.js (liste des cours), window.Cours (progression des chapitres, assets/core.js),
   et l'état des espaces de révision (lecture seule de leurs clés localStorage). */
(function () {
  "use strict";

  /* replaceChildren(a, null, b) afficherait « null » : on ignore les enfants absents. */
  var remplacerOrig = Element.prototype.replaceChildren;
  Element.prototype.replaceChildren = function () {
    return remplacerOrig.apply(this, [].filter.call(arguments, function (x) { return x != null && x !== false; }));
  };

  var site = window.COURS_SITE || { matieres: [] };
  var C = window.Cours;
  var E = C.el, ico = C.icone;
  var html = document.documentElement;
  var page = document.body.dataset.page;

  /* ---------- Outils ---------- */
  function couleur(m) { return "var(--m-" + m.slug + ", " + m.couleur + ")"; }
  function numero(c, i) { var r = /^Ch\.\s*(\d+)/.exec(c.titre); return r ? +r[1] : i + 1; }
  function sansNumero(t) { return String(t).replace(/^Ch\.\s*\d+\s*—\s*/, ""); }
  function pluriel(n, mot, motP) { return n + " " + (n > 1 ? (motP || mot + "s") : mot); }
  function tuile(m, grande) {
    return E("span", { class: "tuile" + (grande ? " grande" : ""), style: { "--c": couleur(m) } }, ico("m-" + m.slug));
  }
  function barre(p, c) {
    var b = E("div", { class: "progression", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(Math.round(p * 100)), style: c ? { "--c": c } : null }, E("i"));
    requestAnimationFrame(function () { requestAnimationFrame(function () { b.firstChild.style.setProperty("--p", Math.round(p * 100) + "%"); }); });
    return b;
  }
  function compter(n, cible, suffixe) {
    suffixe = suffixe || "";
    if (C.mouvementReduit() || cible < 2) { n.textContent = cible + suffixe; return; }
    var t0 = performance.now(), d = 700;
    (function pas(t) {
      var k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3);
      n.textContent = Math.round(cible * e) + suffixe;
      if (k < 1) requestAnimationFrame(pas);
    })(t0);
  }
  function anneau(p, taille, epais, contenu) {
    var r = (taille - epais) / 2, l = 2 * Math.PI * r;
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 " + taille + " " + taille);
    svg.setAttribute("aria-hidden", "true");
    [["fond-a", l], ["val", l * (1 - p)]].forEach(function (x, k) {
      var c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", taille / 2); c.setAttribute("cy", taille / 2); c.setAttribute("r", r);
      c.setAttribute("class", x[0]);
      if (k) { c.setAttribute("stroke-dasharray", l); c.setAttribute("stroke-dashoffset", l); requestAnimationFrame(function () { requestAnimationFrame(function () { c.setAttribute("stroke-dashoffset", x[1]); }); }); }
      svg.appendChild(c);
    });
    return [svg, contenu];
  }
  function infosChapitres(m) {
    return m.cours.map(function (c, i) {
      var ch = C.chapitre(c.chemin);
      return { c: c, i: i, n: numero(c, i), ch: ch, st: C.statut(ch), p: C.avancement(ch) };
    });
  }
  function bilan(m) {
    var l = infosChapitres(m);
    return {
      liste: l,
      termines: l.filter(function (x) { return x.st === "termine"; }).length,
      revoir: l.filter(function (x) { return x.st === "revoir"; }).length,
      encours: l.filter(function (x) { return x.st === "encours"; }).length,
      p: l.length ? l.reduce(function (s, x) { return s + x.p; }, 0) / l.length : 0,
      dernier: l.reduce(function (s, x) { return Math.max(s, (x.ch && x.ch.dernier) || 0); }, 0)
    };
  }
  function trouverChapitre(chemin) {
    var r = null;
    site.matieres.some(function (m) { return m.cours.some(function (c, i) { if (c.chemin === chemin) { r = { m: m, c: c, i: i }; return true; } return false; }); });
    return r;
  }
  function detailChapitre(ch) {
    if (!ch) return "Pas encore ouvert";
    var parts = [];
    if (ch.statut === "termine") parts.push("Terminé");
    else if (ch.pct) parts.push("Lu à " + ch.pct + " %");
    if (ch.nbExos) parts.push(Object.keys(ch.exos || {}).filter(function (k) { return ch.exos[k] === "fait"; }).length + "/" + ch.nbExos + " exercices");
    return parts.join(" · ") || "Ouvert";
  }

  /* ---------- Barre supérieure commune ---------- */
  var rp = document.querySelector(".rp-ico"); if (rp) rp.replaceWith(ico("loupe"));
  var rm = document.querySelector(".recherche-mobile"); if (rm) rm.appendChild(ico("loupe"));
  var rg = document.querySelector('.haut-droite [data-action="reglages"]'); if (rg) rg.appendChild(ico("reglages"));
  var haut = document.querySelector(".haut");
  addEventListener("scroll", function () { if (haut) haut.classList.toggle("ombre", scrollY > 8); }, { passive: true });

  /* ---------- Espaces de révision (lecture seule) ---------- */
  var ESPACES = [{ dossier: "prepa-python", c: "var(--m-python)" }, { dossier: "prepa-algo", c: "var(--m-algorithmique)" }, { dossier: "prepa", c: "var(--m-algebre)" }];
  function isoLocal(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  var AUJ = isoLocal(new Date());
  function ecart(a, b) { return Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5); }
  function chargerEspaces(fin) {
    var k = 0;
    (function suivant() {
      if (k >= ESPACES.length) return fin();
      var esp = ESPACES[k++];
      var s = document.createElement("script");
      s.src = esp.dossier + "/prepa-data.js";
      s.onload = function () {
        var D = window.PREPA_DATA; window.PREPA_DATA = undefined;
        if (D) {
          var Et = {};
          try { Et = JSON.parse(localStorage.getItem(D.cleStockage) || "{}") || {}; } catch (e) { Et = {}; }
          esp.D = D; esp.E = Et;
          esp.j = ecart(AUJ, D.controles);
          esp.dues = (Et.erreurs || []).filter(function (e) { return (e.statut === "arevoir" && e.revoir <= AUJ) || (e.statut === "corrigee" && e.retest && e.retest <= AUJ); }).length;
          var blocs = Et.blocs || {};
          var tous = [].concat.apply([], D.seances.filter(function (x) { return !x.facultatif; }).map(function (x) { return x.blocs; }));
          esp.p = tous.length ? tous.filter(function (b) { return blocs[b.id]; }).length / tous.length : 0;
          esp.S = D.seances.filter(function (x) { return x.date === AUJ; })[0] || D.seances.filter(function (x) { return x.date > AUJ; })[0] || null;
        }
        suivant();
      };
      s.onerror = suivant;
      document.head.appendChild(s);
    })();
  }

  /* ==========================================================================
     Accueil
     ========================================================================== */
  function accueil() {
    var h = new Date().getHours();
    document.getElementById("salut").textContent = (h < 5 ? "Bonne nuit" : h < 12 ? "Bonjour" : h < 18 ? "Bon après-midi" : "Bonsoir") + ".";
    document.getElementById("date").textContent = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    var phrase = document.getElementById("phrase");
    phrase.textContent = "Un chapitre à la fois : tout finit par rentrer.";

    var etat = C.lire();
    var total = 0, termines = 0;
    site.matieres.forEach(function (m) { var b = bilan(m); total += m.cours.length; termines += b.termines; });
    document.getElementById("stats-matieres").textContent = pluriel(site.matieres.length, "matière") + " · " + pluriel(total, "chapitre") + (termines ? " · " + pluriel(termines, "terminé") : "");

    /* --- Continuer --- */
    var zone = document.getElementById("continuer");
    var recents = Object.keys(etat.chapitres || {}).map(function (k) { return { k: k, d: etat.chapitres[k].dernier || 0 }; })
      .filter(function (x) { return trouverChapitre(x.k); }).sort(function (a, b) { return b.d - a.d; });
    var dernier = recents[0] && trouverChapitre(recents[0].k);
    if (dernier) {
      var ch = C.chapitre(dernier.c.chemin), p = C.avancement(ch);
      zone.style.setProperty("--c", couleur(dernier.m));
      zone.replaceChildren(
        E("p", { class: "etiquette" }, [E("span", { class: "point" }), "Continuer à travailler"]),
        E("p", { class: "reprise-matiere" }, dernier.m.nom + " · Chapitre " + numero(dernier.c, dernier.i)),
        E("h2", { class: "reprise-titre" }, sansNumero(dernier.c.titre)),
        E("p", { class: "reprise-ou" }, (ch.pos && ch.pos.t ? "Dernière partie lue : « " + ch.pos.t + " » · " : "Ouvert ") + C.ilYA(ch.dernier)),
        E("div", { class: "reprise-pied" }, [
          E("div", { class: "reprise-prog" }, [barre(p, couleur(dernier.m)), E("small", null, [E("span", null, detailChapitre(ch)), E("span", null, Math.round(p * 100) + " %")])]),
          E("a", { class: "bouton", href: encodeURI(dernier.c.chemin) + "#reprendre", style: { "--accent": couleur(dernier.m) } }, [ico("lecture"), "Reprendre"])
        ]),
        recents.length > 1 ? E("div", { class: "aussi" }, [E("span", null, "Aussi récemment :")].concat(recents.slice(1, 4).map(function (r) {
          var x = trouverChapitre(r.k);
          return E("a", { href: encodeURI(x.c.chemin) + "#reprendre", style: { "--c": couleur(x.m) } }, [E("i"), E("span", null, sansNumero(x.c.titre))]);
        }))) : null
      );
    } else {
      var m0 = site.matieres[0];
      zone.replaceChildren(
        E("p", { class: "etiquette" }, [E("span", { class: "point" }), "Pour commencer"]),
        E("h2", { class: "reprise-titre" }, "Ouvre un chapitre, on retiendra où tu t'es arrêté."),
        E("p", { class: "reprise-ou" }, "Ta progression (lecture, exercices réussis, chapitres terminés) s'affichera ici et dans chaque matière."),
        E("div", { class: "reprise-pied" }, [
          m0 && m0.cours[0] ? E("a", { class: "bouton", href: encodeURI(m0.cours[0].chemin) }, [ico("lecture"), "Commencer : " + m0.nom]) : null,
          E("button", { type: "button", class: "bouton secondaire", "data-action": "recherche" }, [ico("loupe"), "Trouver un chapitre"])
        ])
      );
    }

    /* --- Planning du jour --- */
    var PL = window.PLANNING, zonePl = document.getElementById("planning-jour");
    if (PL && zonePl) {
      var jPl = PL.jours.filter(function (j) { return j.date === AUJ && j.creneaux.length; })[0]
        || PL.jours.filter(function (j) { return j.date > AUJ && j.creneaux.length; })[0];
      if (jPl) {
        var etatPl = function () { var e = C.lire(); e.planning = e.planning || {}; return e; };
        var NOMSM = { algebre: "Algèbre", analyse: "Analyse", electricite: "Électricité", physique: "Physique", python: "Python" };
        var lignes = [];
        jPl.creneaux.forEach(function (cr, ci) {
          lignes.push(E("p", { class: "pl-quand" }, [ico(/Soir/.test(cr.quand) ? "lune" : /Matin/.test(cr.quand) ? "soleil" : "horloge"), cr.quand]));
          var ul = E("ul", { class: "pl-taches" });
          cr.items.forEach(function (x, ii) {
            var id = jPl.date + "-" + ci + "-" + ii, cb = E("input", { type: "checkbox", "aria-label": "Fait : " + x.t });
            cb.checked = !!etatPl().planning[id];
            var li = E("li", { class: "pl-tache" + (cb.checked ? " faite" : ""), style: { "--c": "var(--m-" + x.m + ")" } }, [
              E("label", { class: "pl-coche" }, [cb, E("span", { class: "pl-case", "aria-hidden": "true" }, ico("check"))]),
              E("span", { class: "pl-mat" }, [E("i"), NOMSM[x.m] || x.m]),
              E("span", { class: "pl-texte" }, x.t),
              E("span", { class: "pl-min" }, x.min + " min"),
              x.lien ? E("a", { class: "pl-ouvrir", href: x.lien, target: /^https?:/.test(x.lien) ? "_blank" : null, "aria-label": "Ouvrir" }, ico("fleche")) : null
            ]);
            cb.addEventListener("change", function () { var e = etatPl(); if (cb.checked) e.planning[id] = 1; else delete e.planning[id]; C.sauver(e); li.classList.toggle("faite", cb.checked); });
            ul.appendChild(li);
          });
          lignes.push(ul);
        });
        var estAujPl = jPl.date === AUJ;
        zonePl.hidden = false;
        zonePl.replaceChildren.apply(zonePl, [
          E("div", { class: "pl-aj-tete" }, [
            E("div", null, [E("p", { class: "etiquette" }, [E("span", { class: "point" }), estAujPl ? "Au programme aujourd'hui" : "Prochaine séance"]),
              E("h2", null, new Date(jPl.date + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }).replace(/^./, function (c) { return c.toUpperCase(); }))]),
            E("span", { class: "pl-total" }, [ico("horloge"), jPl.total + " min"])
          ]),
          jPl.note ? E("p", { class: "pl-note" }, jPl.note) : null
        ].concat(lignes).concat([E("div", { class: "pl-pied" }, [E("span", { class: "pl-note", style: { margin: "0" } }, jPl.evts.join(" · ")), E("a", { class: "bouton secondaire petit", href: "planning/index.html" }, [ico("calendrier"), "Tout le planning"])])]));
      }
    }

    /* --- Matières --- */
    var grille = document.getElementById("matieres");
    grille.replaceChildren.apply(grille, site.matieres.map(function (m, k) {
      var b = bilan(m), fil = ico("m-" + m.slug, "filigrane");
      return E("a", { class: "carte-matiere anime", href: "matiere.html?m=" + encodeURIComponent(m.slug), style: { "--c": couleur(m), "--i": k } }, [
        fil,
        tuile(m),
        b.revoir ? E("span", { class: "pastille attention cm-revoir" }, b.revoir + " à revoir") : null,
        E("div", null, [E("h3", null, m.nom), E("p", { class: "cm-sous" }, b.dernier ? "Vu " + C.ilYA(b.dernier) : pluriel(m.cours.length, "chapitre"))]),
        E("div", { class: "cm-bas" }, [barre(b.p, couleur(m)), E("div", { class: "cm-chiffres" }, [E("span", null, [E("b", null, b.termines + "/" + m.cours.length), " terminés"]), E("span", null, Math.round(b.p * 100) + " %")])])
      ]);
    }));

    /* --- Révision et accès rapides --- */
    var rev = document.getElementById("revision");
    rev.replaceChildren(E("p", { class: "etiquette" }, [ico("cible"), "Révision"]), E("p", { class: "rev-sous" }, "Chargement…"));
    chargerEspaces(function () {
      var actif = ESPACES.filter(function (e) { return e.D && e.j >= 0; }).sort(function (a, b) { return a.j - b.j; })[0];
      var algo = ESPACES[0].D ? ESPACES[0] : null;
      if (actif) {
        var D = actif.D, S = actif.S, blocs = (actif.E.blocs || {});
        var nb = E("b", null, "0");
        var fait = S ? S.blocs.filter(function (b) { return blocs[b.id]; }).length : 0;
        var aujourdhui = S && S.date === AUJ;
        rev.style.setProperty("--rev", actif.c);
        rev.replaceChildren(
          E("p", { class: "etiquette" }, [ico("cible"), "Révision en cours"]),
          E("div", { class: "compte-rebours" }, [actif.j > 0 ? nb : E("b", null, "Jour J"), E("span", null, actif.j > 0 ? [pluriel(actif.j, "jour") + " avant le contrôle", E("br"), (D.titreControles || "") + " · " + D.controlesTexte] : "Contrôle " + (D.titreControles || "") + " aujourd'hui. Bonne chance !")]),
          S ? E("p", { class: "rev-titre" }, (aujourdhui ? "Aujourd'hui : " : "Prochaine séance : ") + S.titre) : E("p", { class: "rev-titre" }, "Toutes les séances sont passées"),
          S ? E("p", { class: "rev-sous" }, (aujourdhui ? "" : new Date(S.date + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + " · ") + S.duree + " min · " + fait + "/" + S.blocs.length + " blocs faits" + (S.facultatif ? " · facultative" : "")) : null,
          S ? E("div", { class: "blocs-mini", "aria-hidden": "true" }, S.blocs.map(function (b) { return E("i", { class: blocs[b.id] ? "fait" : null, style: { "--f": String(b.min) } }); })) : null,
          E("div", { class: "reprise-pied" }, [
            E("a", { class: "bouton", href: actif.dossier + "/" + (S ? S.page : "index.html"), style: { "--accent": actif.c } }, [ico("lecture"), S ? (fait ? "Reprendre la séance" : "Ouvrir la séance") : "Tableau de bord"]),
            E("div", { class: "rev-liens" }, [
              E("a", { href: actif.dossier + "/index.html" }, "Tableau de bord"),
              E("a", { href: actif.dossier + "/erreurs.html" }, ["Mes erreurs", actif.dues ? E("span", { class: "pastille erreur" }, String(actif.dues)) : null])
            ])
          ])
        );
        if (actif.j > 0) compter(nb, actif.j);
        phrase.textContent = actif.j > 0
          ? (S && aujourdhui && fait === S.blocs.length ? "Séance du jour terminée : bravo. Repose-toi, ou relis la fiche." : "J−" + actif.j + " avant ton contrôle " + (D.titreControles || "") + " : une séance par jour, et ce sera prêt.")
          : "C'est le jour du contrôle. Respire : tu t'es préparé.";
      } else {
        /* Pas d'espace de révision en cours : prochain examen du planning */
        var PL = window.PLANNING, proch = PL && PL.examens.filter(function (x) { return x.date >= AUJ; })[0];
        if (proch) {
          var nbp = E("b", null, "0"), jp = ecart(AUJ, proch.date);
          rev.style.setProperty("--rev", "var(--m-" + proch.m + ")");
          rev.replaceChildren(
            E("p", { class: "etiquette" }, [ico("calendrier"), "Prochain contrôle"]),
            E("div", { class: "compte-rebours" }, [jp > 0 ? nbp : E("b", null, "Jour J"), E("span", null, [jp > 0 ? pluriel(jp, "jour") + " avant le" : "Aujourd'hui :", E("br"), proch.t + " · " + new Date(proch.date + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })])]),
            E("p", { class: "rev-sous" }, "Le planning du soir prépare chaque contrôle, un peu chaque jour."),
            E("div", { class: "reprise-pied" }, [E("a", { class: "bouton", href: "planning/index.html", style: { "--accent": "var(--m-" + proch.m + ")" } }, [ico("calendrier"), "Mon planning"])])
          );
          if (jp > 0) compter(nbp, jp);
          phrase.textContent = jp > 0 ? "J−" + jp + " avant le " + proch.t + " : suis le planning du soir, un peu chaque jour." : "C'est le jour du " + proch.t + ". Respire : tu t'es préparé.";
        } else {
          rev.replaceChildren(E("p", { class: "etiquette" }, [ico("cible"), "Révision"]), E("p", { class: "rev-titre" }, "Aucun contrôle en préparation"),
            E("p", { class: "rev-sous" }, "Les espaces de révision passés restent consultables dans les accès rapides."));
        }
      }

      /* Accès rapides */
      var acces = [];
      function tuileAcces(href, icone, titre, sous, c, extra) {
        return E("a", { class: "acces anime", href: href, style: { "--i": acces.length } }, [E("span", { class: "tuile", style: { "--c": c } }, ico(icone)), E("div", null, [E("b", null, titre), E("span", null, sous)]), extra || null]);
      }
      /* Séance du jour (progression de revision/revision.js, moteur assets/moteur.js : clé cours-moteur-v1) */
      var mo = null; try { mo = JSON.parse(localStorage.getItem("cours-moteur-v1")); } catch (e) { /* ignoré */ }
      var dAuj = new Date(), auj = dAuj.getFullYear() + "-" + ("0" + (dAuj.getMonth() + 1)).slice(-2) + "-" + ("0" + dAuj.getDate()).slice(-2);
      var qDues = mo && mo.it ? Object.keys(mo.it).filter(function (k) { return mo.it[k].due && mo.it[k].due <= auj; }).length : 0;
      var jAuj = mo && mo.jours && mo.jours[auj], nbErr = mo && mo.err ? mo.err.filter(function (x) { return !x.ok; }).length : 0;
      var bSeance = document.querySelector("#seance-accueil .bouton");
      if (bSeance && !bSeance.querySelector(".ico")) bSeance.insertBefore(ico("cible"), bSeance.firstChild);
      var info = document.getElementById("seance-info");
      if (info) info.textContent = jAuj && jAuj.f ? "Déjà " + pluriel(jAuj.f, "élément") + " travaillé" + (jAuj.f > 1 ? "s" : "") + " aujourd'hui" + (qDues ? " · encore " + qDues + " à revoir" : "") + "."
        : qDues ? qDues + " révision" + (qDues > 1 ? "s" : "") + " due" + (qDues > 1 ? "s" : "") + " aujourd'hui, puis du nouveau sur tes chapitres prioritaires." : "Exercices d'abord, choisis selon tes contrôles et tes erreurs.";
      acces.push(tuileAcces("revision/index.html", "cible", "Révision : tableau de bord", qDues ? qDues + " élément" + (qDues > 1 ? "s" : "") + " à revoir" + (nbErr ? " · " + nbErr + " erreur" + (nbErr > 1 ? "s" : "") + " à corriger" : "") : "Séance, examens blancs, erreurs, carte des compétences", "var(--ok)",
        qDues ? E("span", { class: "pastille ok" }, String(qDues)) : null));
      if (window.PLANNING) acces.push(tuileAcces("planning/index.html", "calendrier", "Mon planning de révision", "Le programme de chaque soir", "var(--accent)"));
      var esp = actif || ESPACES.filter(function (e) { return e.D; })[0];
      if (esp) {
        var Dx = esp.D, nomC = (Dx.titreControles || "").replace(/^d[e'’]\s*/, "");
        acces.push(tuileAcces(esp.dossier + "/index.html", "cible", "Mes révisions", "Contrôle " + (Dx.titreControles || "") + " · " + Dx.controlesTexte, esp.c));
        acces.push(tuileAcces(esp.dossier + "/erreurs.html", "revoir", "Mes erreurs", esp.dues ? "À revoir aujourd'hui" : "Erreurs notées et mini-exercices", "var(--erreur)", esp.dues ? E("span", { class: "pastille erreur" }, String(esp.dues)) : null));
        var ex0 = (Dx.examens || [])[0], tent = ex0 ? (((esp.E.examens || {})[ex0.id] || {}).tentatives || []) : [], der = tent[tent.length - 1];
        if (ex0) acces.push(tuileAcces(esp.dossier + "/examens.html", "chrono", "Examen blanc", der && der.total != null ? "Dernière note : " + String(Math.round(der.total * 10) / 10).replace(".", ",") + "/20" : ex0.titre, "var(--attention)"));
        acces.push(tuileAcces(esp.dossier + "/formules.html", "fiche", Dx.ficheTitre || "Fiche", nomC ? "Révision " + nomC : "Formules et méthodes", esp.c));
      }
      ESPACES.forEach(function (e) {
        if (!e.D || e === esp) return;
        acces.push(tuileAcces(e.dossier + "/formules.html", "fiche", e.D.ficheTitre || "Toutes les formules", "Contrôle " + (e.D.titreControles || "") + " · " + e.D.controlesTexte, e.c));
      });
      var sp = trouverChapitre("matieres/electricite/05-fiche-de-revision-sp106.html");
      if (sp) acces.push(tuileAcces(encodeURI(sp.c.chemin), "eclair", "Fiche de révision SP106", "Électricité : résumé et auto-test", "var(--m-electricite)"));
      if (dernier) acces.push(tuileAcces(encodeURI(dernier.c.chemin) + "#reprendre", "livre", "Dernier chapitre", sansNumero(dernier.c.titre), couleur(dernier.m)));
      var g = document.getElementById("acces");
      g.replaceChildren.apply(g, acces);
    });
  }

  /* ==========================================================================
     Page d'une matière
     ========================================================================== */
  function matiere() {
    var slug = new URLSearchParams(location.search).get("m");
    var m = site.matieres.filter(function (x) { return x.slug === slug; })[0];
    var entete = document.getElementById("entete");
    var liste = document.getElementById("cours");
    var fil = document.getElementById("fil-accueil");
    fil.prepend(ico("retour"));
    if (!m) {
      entete.replaceChildren(E("div", null, [E("h1", null, "Matière introuvable"), E("p", { class: "m-sous" }, [E("a", { href: "index.html" }, "Revenir à l'accueil")])]));
      return;
    }
    document.title = m.nom + " — Mes cours";
    html.dataset.matiere = m.slug;
    document.body.style.setProperty("--c", couleur(m));
    var b = bilan(m);
    var pct = E("b", null, "0 %");
    entete.replaceChildren(
      tuile(m, true),
      E("div", null, [
        E("h1", null, m.nom),
        E("p", { class: "m-sous" }, pluriel(m.cours.length, "chapitre") + (b.dernier ? " · dernière visite " + C.ilYA(b.dernier) : "")),
        E("div", { class: "m-stats" }, [
          E("span", { class: "pastille ok" }, [ico("check"), b.termines + " terminé" + (b.termines > 1 ? "s" : "")]),
          b.encours ? E("span", { class: "pastille accent" }, b.encours + " en cours") : null,
          b.revoir ? E("span", { class: "pastille attention" }, [ico("revoir"), b.revoir + " à revoir"]) : null
        ])
      ]),
      E("div", { class: "anneau", style: { "--c": couleur(m) }, title: "Progression de la matière" }, anneau(b.p, 84, 7, pct))
    );
    compter(pct, Math.round(b.p * 100), " %");

    /* Reprendre dans cette matière */
    var der = b.liste.filter(function (x) { return x.ch && x.ch.dernier && x.st !== "termine"; }).sort(function (a, c) { return c.ch.dernier - a.ch.dernier; })[0];
    if (der) {
      var r = document.getElementById("reprise");
      r.hidden = false;
      r.replaceChildren(
        E("p", null, [E("b", null, "Reprendre : Chapitre " + der.n + " · " + sansNumero(der.c.titre)), der.ch.pos && der.ch.pos.t ? "Dernière partie lue : « " + der.ch.pos.t + " » · " + C.ilYA(der.ch.dernier) : C.ilYA(der.ch.dernier)]),
        E("a", { class: "bouton", href: encodeURI(der.c.chemin) + "#reprendre" }, [ico("lecture"), "Reprendre"])
      );
    }

    /* Filtres */
    var filtre = "tous", q = "";
    var FILTRES = [["tous", "Tous", m.cours.length], ["encours", "En cours", b.encours], ["revoir", "À revoir", b.revoir], ["termine", "Terminés", b.termines], ["nouveau", "Non commencés", m.cours.length - b.encours - b.revoir - b.termines]];
    var seg = E("div", { class: "segment", role: "group", "aria-label": "Filtrer les chapitres" });
    FILTRES.forEach(function (f) {
      if (f[0] !== "tous" && !f[2]) return;
      var bt = E("button", { type: "button", "aria-pressed": String(f[0] === filtre) }, [f[1], E("small", null, String(f[2]))]);
      bt.addEventListener("click", function () { filtre = f[0]; [].forEach.call(seg.children, function (x) { x.setAttribute("aria-pressed", String(x === bt)); }); afficher(); });
      seg.appendChild(bt);
    });
    var champ = E("input", { type: "search", placeholder: "Filtrer les chapitres…", "aria-label": "Filtrer les chapitres" });
    champ.addEventListener("input", function () { q = C.normaliser(champ.value.trim()); afficher(); });
    var outils = document.getElementById("outils");
    outils.replaceChildren(seg.children.length > 1 ? seg : null, m.cours.length > 4 ? E("label", { class: "filtre-champ" }, [ico("loupe"), champ]) : null);

    var NOMS = { nouveau: ["Non commencé", ""], encours: ["En cours", "accent"], revoir: ["À revoir", "attention"], termine: ["Terminé", "ok"] };
    function afficher() {
      var l = b.liste.filter(function (x) {
        return (filtre === "tous" || x.st === filtre) && (!q || C.normaliser(x.c.titre + " " + x.c.description).indexOf(q) >= 0);
      });
      if (!l.length) { liste.replaceChildren(E("li", { class: "vide" }, q ? "Aucun chapitre ne correspond." : "Aucun chapitre dans cette catégorie.")); return; }
      liste.replaceChildren.apply(liste, l.map(function (x, k) {
        var num = E("span", { class: "ch-num" }, x.st === "termine" ? [E("b", null, ico("check"))] : anneau(x.p, 48, 3.5, E("b", null, String(x.n).padStart(2, "0"))));
        return E("li", { class: "anime", style: { "--i": k } }, E("a", { class: "ch-ligne", href: encodeURI(x.c.chemin) + (x.ch && x.st !== "termine" ? "#reprendre" : ""), "data-statut": x.st, style: { "--c": couleur(m) } }, [
          num,
          E("div", { class: "ch-texte" }, [E("h3", null, sansNumero(x.c.titre)), x.c.description ? E("p", null, x.c.description) : null]),
          E("div", { class: "ch-meta" }, [
            E("span", { class: "pastille " + NOMS[x.st][1] }, NOMS[x.st][0]),
            x.ch ? E("span", null, detailChapitre(x.ch) + (x.ch.dernier ? " · " + C.ilYA(x.ch.dernier) : "")) : null
          ])
        ]));
      }));
    }
    afficher();
  }

  if (page === "accueil") accueil();
  else matiere();
})();
