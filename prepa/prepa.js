/* Préparation aux contrôles : sauvegarde (localStorage), suivi des notions, séances,
   diagnostic, examens blancs chronométrés et « Mes erreurs ».
   Chargé après assets/cours.js (KaTeX, graphes, sommaire) et prepa-data.js. */
(function () {
  "use strict";

  var D = window.PREPA_DATA;
  var CLE = (D && D.cleStockage) || "prepa-controles-v1";
  var PAGE = document.body.dataset.page;
  var ICI = location.pathname.split("/").pop() || "index.html";

  /* ---------- Outils DOM ---------- */

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function el(tag, attrs, enfants) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "html") n.innerHTML = attrs.html;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    [].concat(enfants == null ? [] : enfants).forEach(function (e) {
      if (e != null && e !== false) n.appendChild(typeof e === "string" || typeof e === "number" ? document.createTextNode(String(e)) : e);
    });
    return n;
  }
  function echapper(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function nombre(x) { return (Math.round(x * 100) / 100).toString().replace(".", ","); }
  function pluriel(n, mot, motPl) { return n + " " + (n > 1 ? (motPl || mot + "s") : mot); }

  var minuterieToast;
  function toast(msg, type) {
    var t = $(".toast") || document.body.appendChild(el("div", { class: "toast", role: "status" }));
    t.className = "toast" + (type ? " " + type : "");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(minuterieToast);
    minuterieToast = setTimeout(function () { t.hidden = true; }, 3200);
  }

  /* ---------- Formules : rendu KaTeX du contenu ajouté dynamiquement ---------- */

  var KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  var OPTIONS_KATEX = {
    delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }],
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"],
    throwOnError: false,
    macros: { "\\R": "\\mathbb{R}", "\\N": "\\mathbb{N}", "\\Z": "\\mathbb{Z}", "\\Q": "\\mathbb{Q}", "\\C": "\\mathbb{C}",
      "\\K": "\\mathbb{K}", "\\e": "\\mathrm{e}", "\\i": "\\mathrm{i}", "\\j": "\\mathrm{j}", "\\d": "\\mathrm{d}" }
  };
  var chargementKatex = false;
  function rendreMaths(noeud) {
    if (!noeud || !/\\\(|\\\[/.test(noeud.textContent)) return;
    var essais = 0;
    (function essayer() {
      if (window.renderMathInElement) { try { window.renderMathInElement(noeud, OPTIONS_KATEX); } catch (e) { /* formule laissée en texte */ } return; }
      if (!chargementKatex && !document.querySelector('script[src*="katex"]')) {
        chargementKatex = true;
        document.head.appendChild(el("link", { rel: "stylesheet", href: KATEX + "katex.min.css" }));
        var s = el("script", { src: KATEX + "katex.min.js" });
        s.onload = function () { document.head.appendChild(el("script", { src: KATEX + "contrib/auto-render.min.js" })); };
        document.head.appendChild(s);
      }
      if (essais++ < 80) setTimeout(essayer, 250);
    })();
  }
  /* Retrouve le source « \( … \) » d'un fragment déjà rendu par KaTeX (pour l'enregistrer). */
  function sourceTex(noeud) {
    var c = noeud.cloneNode(true);
    $$(".katex-display", c).forEach(function (k) {
      var a = $("annotation", k);
      k.replaceWith(document.createTextNode(a ? "\\[" + a.textContent + "\\]" : k.textContent));
    });
    $$(".katex", c).forEach(function (k) {
      var a = $("annotation", k);
      k.replaceWith(document.createTextNode(a ? "\\(" + a.textContent + "\\)" : k.textContent));
    });
    $$("button, .auto-eval", c).forEach(function (b) { b.remove(); });
    return c.innerHTML.trim();
  }
  /* Texte nettoyé (pour les sélecteurs, les titres). */
  /* replaceChildren sans les éléments absents (null serait affiché comme texte). */
  function remplir(zone) {
    zone.replaceChildren.apply(zone, [].slice.call(arguments, 1).filter(function (x) { return x != null && x !== false; }));
  }
  function texteSimple(html) {
    var t = el("div", { html: html });
    return t.textContent.replace(/\s+/g, " ").trim();
  }

  /* ---------- Sauvegarde ---------- */

  var stockageOK = (function () {
    try { localStorage.setItem("__prepa_test", "1"); localStorage.removeItem("__prepa_test"); return true; } catch (e) { return false; }
  })();
  function etatVide() {
    return { v: 1, preuves: {}, blocs: {}, exos: {}, rappels: {}, diag: null, diagBrouillon: {}, erreurs: [], seances: {}, examens: {} };
  }
  function lire() {
    if (!stockageOK) return etatVide();
    try {
      var s = JSON.parse(localStorage.getItem(CLE) || "null");
      if (!s || s.v !== 1) return etatVide();
      var vide = etatVide();
      Object.keys(vide).forEach(function (k) { if (s[k] == null) s[k] = vide[k]; });
      return s;
    } catch (e) { return etatVide(); }
  }
  var E = lire();
  /* Le diagnostic a changé (programme réduit) : les anciennes réponses ne correspondent plus aux questions.
     On les archive ; les résultats déjà comptés pour les notions restent. */
  var VERSION_DIAG = 3;
  if (E.diag && E.diag.v !== VERSION_DIAG) {
    E.diagAncien = E.diag; E.diag = null; E.diagBrouillon = {}; E.diagMaj = true;
    if (stockageOK) try { localStorage.setItem(CLE, JSON.stringify(E)); } catch (e) { /* sans effet */ }
  }
  function sauver() {
    if (!stockageOK) return false;
    try { E.maj = Date.now(); localStorage.setItem(CLE, JSON.stringify(E)); return true; }
    catch (e) { toast("Sauvegarde impossible : " + e.message, "err"); return false; }
  }
  window.addEventListener("storage", function (ev) { if (ev.key === CLE) E = lire(); });

  /* ---------- Dates (une date simulée est possible pour tester : ?jour=2026-10-21, ?jour=reel pour revenir) ---------- */

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function versDate(s) { var p = s.split("-"); return new Date(+p[0], p[1] - 1, +p[2]); }
  var jourTest = null;
  try {
    var pJour = new URLSearchParams(location.search).get("jour");
    if (pJour === "reel") sessionStorage.removeItem("prepa-jour");
    else if (pJour && /^\d{4}-\d\d-\d\d$/.test(pJour)) sessionStorage.setItem("prepa-jour", pJour);
    jourTest = sessionStorage.getItem("prepa-jour");
  } catch (e) { jourTest = null; }
  function auj() { return jourTest || iso(new Date()); }
  function ajouterJours(s, n) { var d = versDate(s); d.setDate(d.getDate() + n); return iso(d); }
  function ecart(a, b) { return Math.round((versDate(b) - versDate(a)) / 864e5); }
  function dateLongue(s) { return versDate(s).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); }
  function dateCourte(s) { return versDate(s).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" }); }
  function duree(min) { var h = Math.floor(min / 60), m = min % 60; return h ? h + " h" + (m ? " " + pad(m) : "") : m + " min"; }

  /* ---------- Données ---------- */

  function trouver(liste, id) { for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i]; return null; }
  function notion(id) { return trouver(D.notions, id); }
  function chapitre(id) { return trouver(D.chapitres, id); }
  function nomMatiere(id) { var m = trouver(D.matieres || [], id); return m ? m.nom : id; }
  function seance(id) { return trouver(D.seances, id); }
  function tousBlocs() { var l = []; D.seances.forEach(function (s) { s.blocs.forEach(function (b) { l.push(Object.assign({ seance: s }, b)); }); }); return l; }
  function bloc(id) { return trouver(tousBlocs(), id); }
  function premiereNotion(liste) { return (liste || "").split(",")[0].trim(); }

  /* ---------- Suivi des notions ---------- */

  function ajouterPreuve(ids, v, src, ref) {
    (ids || "").split(",").forEach(function (id) {
      id = id.trim();
      if (!id || !notion(id)) return;
      var l = E.preuves[id] = E.preuves[id] || [];
      if (ref) for (var i = l.length - 1; i >= 0; i--) if (l[i].r === ref) l.splice(i, 1);
      l.push({ d: auj(), v: v, s: src, r: ref || null });
    });
  }
  /* nouveau : jamais testée · fragile : échec récent · confirmer : une seule réussite
     maitrise : au moins deux réussites · retester : maîtrisée mais pas testée depuis 3 jours */
  function statut(id) {
    var l = E.preuves[id] || [];
    if (!l.length) return "nouveau";
    var der = l.slice(-3), moy = der.reduce(function (s, p) { return s + p.v; }, 0) / der.length, last = l[l.length - 1];
    if (last.v < 0.75 || moy < 0.6) return "fragile";
    if (l.length >= 2 && moy >= 0.75) return ecart(last.d, auj()) >= 3 ? "retester" : "maitrise";
    return "confirmer";
  }
  var NOM_STATUT = { nouveau: "pas encore travaillée", fragile: "fragile", confirmer: "à confirmer", maitrise: "maîtrisée", retester: "à re-tester" };
  var CLASSE_STATUT = { nouveau: "", fragile: "ko", confirmer: "attention", maitrise: "ok", retester: "info" };
  function groupeNotion(st) { return st === "maitrise" || st === "retester" ? "maitrise" : st === "nouveau" ? "nouveau" : "fragile"; }

  /* ---------- Erreurs ---------- */

  function ajouterErreur(o) {
    var n = notion(o.notion);
    var err = {
      id: "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      d: auj(), notion: o.notion, chap: o.chap || (n ? n.chap : ""), source: o.source || "", lien: o.lien || "",
      type: o.type || "methode", note: o.note || "", methode: o.methode || "",
      revoir: ajouterJours(auj(), o.delai == null ? 1 : o.delai), statut: "arevoir", retest: null
    };
    E.erreurs.push(err);
    sauver();
    return err;
  }
  function erreursDues() {
    var a = auj();
    return E.erreurs.filter(function (e) {
      return (e.statut === "arevoir" && e.revoir <= a) || (e.statut === "corrigee" && e.retest && e.retest <= a);
    });
  }
  function selectTypes(valeur) {
    var s = el("select", null, [el("option", { value: "" }, "— choisis le type d'erreur —")]);
    D.typesErreur.forEach(function (t) { s.appendChild(el("option", { value: t.id, selected: t.id === valeur }, t.nom)); });
    return s;
  }
  function nomType(id) { var t = trouver(D.typesErreur, id); return t ? t.nom : "Erreur"; }

  /* ---------- Barre de navigation + bandeaux communs ---------- */

  function navigation() {
    var nav = $(".prepa-nav");
    if (!nav) return;
    var liens = [["index.html", "Tableau de bord"], ["formules.html", D.ficheNom || "Formules"]];
    if (D.diagnostic !== false) liens.push(["diagnostic.html", "Diagnostic"]);
    liens.push(["examens.html", "Examens blancs"], ["erreurs.html", "Mes erreurs"]);
    var dues = erreursDues().length;
    nav.replaceChildren(el("a", { href: "../index.html", title: "Tous les cours" }, "⌂ Cours"));
    liens.forEach(function (l) {
      var a = el("a", { href: l[0], class: ICI === l[0] ? "actif" : null }, l[1]);
      if (l[0] === "erreurs.html" && dues) a.appendChild(el("span", { class: "puce ko", style: "margin-left:6px" }, String(dues)));
      nav.appendChild(a);
    });
    if (nav.dataset.bandeaux) return;
    nav.dataset.bandeaux = "1";
    if (jourTest) {
      nav.after(el("div", { class: "bandeau info" }, [
        "Date simulée : " + dateLongue(jourTest) + " (mode test). ",
        el("a", { href: "?jour=reel" }, "Revenir à la vraie date")
      ]));
    }
    if (!stockageOK) {
      nav.after(el("div", { class: "bandeau erreur" },
        "Sauvegarde indisponible dans ce navigateur (navigation privée ou stockage bloqué) : ta progression sera perdue en quittant la page."));
    }
  }

  /* ---------- Minuteur flottant (non sauvegardé) ---------- */

  var minuteur = null;
  function lancerMinuteur(min, titre) {
    if (minuteur) clearInterval(minuteur.t);
    var boite = $(".minuteur") || document.body.appendChild(el("div", { class: "minuteur" }));
    var fin = Date.now() + min * 60000;
    var txt = el("span"), stop = el("button", { type: "button" }, "Arrêter");
    boite.className = "minuteur";
    boite.replaceChildren(el("span", { class: "doux", style: "color:#cbd5e1" }, titre), txt, stop);
    stop.onclick = function () { clearInterval(minuteur.t); boite.remove(); minuteur = null; };
    function tic() {
      var r = Math.max(0, fin - Date.now()), s = Math.round(r / 1000);
      txt.textContent = pad(Math.floor(s / 60)) + ":" + pad(s % 60);
      if (r <= 0) { clearInterval(minuteur.t); boite.classList.add("fini"); txt.textContent = "Temps écoulé : passe à la suite"; }
    }
    minuteur = { t: setInterval(tic, 1000) };
    tic();
  }

  /* ---------- Questions de mémorisation active ---------- */

  function initRappels(racine) {
    $$(".rappel-q", racine).forEach(function (q) {
      var id = q.dataset.id, rep = $(".rep", q);
      if (!rep || q.dataset.pret) return;
      q.dataset.pret = "1";
      rep.hidden = true;
      var zone = el("div", { class: "auto-eval" });
      var voir = el("button", { type: "button" }, "Voir la réponse");
      zone.appendChild(voir);
      rep.after(zone);
      function evaluer() {
        zone.replaceChildren(el("span", { class: "doux" }, "Je savais ?"));
        [["1", "Oui"], ["0.5", "Hésitant"], ["0", "Non"]].forEach(function (c) {
          var b = el("button", { type: "button", "data-v": c[0] }, c[1]);
          var avant = E.rappels[id];
          if (avant && String(avant.v) === c[0]) b.classList.add("choisi");
          b.onclick = function () {
            var v = +c[0];
            E.rappels[id] = { v: v, d: auj() };
            ajouterPreuve(q.dataset.notion, v, "rappel", "r:" + id);
            sauver();
            $$("button[data-v]", zone).forEach(function (x) { x.classList.toggle("choisi", x === b); });
            var ajout = $(".ajout-err", zone);
            if (v < 1 && !ajout) {
              ajout = el("button", { type: "button", class: "ajout-err" }, "＋ Ajouter à mes erreurs");
              ajout.onclick = function () {
                ajouterErreur({ notion: premiereNotion(q.dataset.notion), source: "Question de mémorisation — " + document.title,
                  lien: ICI + "#" + (q.id || ""), type: "formule", note: texteSimple(sourceTex($(".q", q))), methode: sourceTex(rep) });
                ajout.replaceWith(el("span", { class: "puce ok" }, "Ajoutée à Mes erreurs"));
                navigation();
                majBilan();
              };
              zone.appendChild(ajout);
            } else if (v === 1 && ajout) ajout.remove();
            majBilan();
          };
          zone.appendChild(b);
        });
      }
      voir.onclick = function () { rep.hidden = false; evaluer(); };
      if (E.rappels[id]) { rep.hidden = false; evaluer(); }
      if (!q.id) q.id = "q-" + id;
    });
  }

  /* ---------- Exercices (correction après tentative, auto-évaluation, erreurs) ---------- */

  var NOM_RES = { "1": ["Réussi", "ok"], "0.5": ["Réussi en partie", "attention"], "0": ["À retravailler", "ko"] };

  function badgesAdaptatifs(art) {
    var id = premiereNotion(art.dataset.notion);
    if (!id || art.closest(".adaptatif")) return;
    var st = statut(id), tete = $("header .etiquettes", art);
    if (!tete) return;
    if (st === "maitrise") {
      art.classList.add("facultatif");
      tete.appendChild(el("span", { class: "puce ok" }, "Notion déjà réussie : facultatif si tu manques de temps"));
    } else if (st === "fragile") {
      tete.appendChild(el("span", { class: "puce ko" }, "Prioritaire : notion fragile"));
    }
  }

  function initExos(racine) {
    $$(".exo-p", racine).forEach(function (art) {
      if (art.dataset.pret) return;
      art.dataset.pret = "1";
      var id = art.dataset.id;
      if (!art.id) art.id = id;
      var corr = $(":scope > .correction", art);
      if (!corr) return;
      corr.hidden = true;
      badgesAdaptatifs(art);
      var ind = $(":scope > .indice", art);
      var actions = el("div", { class: "exo-actions" });
      var voir = el("button", { type: "button", class: "btn" }, "J'ai cherché : voir la correction");
      if (ind) {
        ind.hidden = true;
        var bi = el("button", { type: "button", class: "btn sec" }, "💡 Indice : rappel de cours");
        bi.onclick = function () {
          ind.hidden = !ind.hidden;
          bi.textContent = ind.hidden ? "💡 Indice : rappel de cours" : "Masquer l'indice";
        };
        actions.appendChild(bi);
      }
      actions.appendChild(voir);
      var etatPuce = el("span", { class: "puce", hidden: true });
      actions.appendChild(etatPuce);
      corr.before(actions);
      var evalZone = el("div", { class: "exo-eval", hidden: true });
      corr.after(evalZone);

      function majPuce() {
        var r = E.exos[id];
        if (!r) { etatPuce.hidden = true; return; }
        var n = NOM_RES[String(r.v)];
        etatPuce.className = "puce " + n[1];
        etatPuce.textContent = n[0] + " (" + dateCourte(r.d) + ")";
        etatPuce.hidden = false;
      }
      function formulaireErreur() {
        var type = selectTypes(""), note = el("textarea", { placeholder: "Ce qui m'a bloqué ou ce que j'ai mal fait" });
        var methode = el("textarea", { placeholder: "La méthode ou la formule à retenir" });
        methode.value = art.dataset.methode || "";
        var ok = el("button", { type: "button", class: "btn petit" }, "Ajouter à mes erreurs");
        var non = el("button", { type: "button", class: "btn sec petit" }, "Ne pas enregistrer");
        var form = el("div", { class: "form-erreur" }, [
          el("label", null, ["Type d'erreur", type]),
          el("label", null, ["Ce que j'ai raté", note]),
          el("label", null, ["À retenir", methode]),
          el("div", { class: "btns" }, [ok, non])
        ]);
        ok.onclick = function () {
          if (!type.value) { toast("Choisis le type d'erreur.", "err"); type.focus(); return; }
          var titre = $("header h3", art);
          ajouterErreur({ notion: premiereNotion(art.dataset.notion), source: (titre ? titre.textContent.trim() : id) + " — " + document.title,
            lien: ICI + "#" + id, type: type.value, note: note.value.trim(), methode: methode.value.trim() });
          form.replaceWith(el("p", { class: "puce ok" }, "Erreur enregistrée : elle reviendra demain dans « Mes erreurs »."));
          navigation();
          majBilan();
        };
        non.onclick = function () { form.remove(); };
        return form;
      }
      function montrerEval() {
        evalZone.hidden = false;
        evalZone.replaceChildren(el("p", null, "Comment ça s'est passé ?"));
        var ligne = el("div", { class: "auto-eval" });
        [["1", "Réussi seul"], ["0.5", "En partie"], ["0", "Pas réussi"]].forEach(function (c) {
          var b = el("button", { type: "button", "data-v": c[0] }, c[1]);
          if (E.exos[id] && String(E.exos[id].v) === c[0]) b.classList.add("choisi");
          b.onclick = function () {
            var v = +c[0];
            E.exos[id] = { v: v, d: auj() };
            ajouterPreuve(art.dataset.notion, v, "exo", "x:" + id);
            sauver();
            $$("button", ligne).forEach(function (x) { x.classList.toggle("choisi", x === b); });
            majPuce();
            var f = $(".form-erreur", evalZone);
            if (v < 1 && !f) evalZone.appendChild(formulaireErreur());
            if (v === 1 && f) f.remove();
            majBilan();
          };
          ligne.appendChild(b);
        });
        evalZone.appendChild(ligne);
      }
      voir.onclick = function () {
        if (corr.hidden) {
          corr.hidden = false;
          voir.textContent = "Masquer la correction";
          if (evalZone.hidden) montrerEval();
        } else {
          corr.hidden = true;
          voir.textContent = "Revoir la correction";
        }
      };
      if (E.exos[id]) voir.textContent = "Revoir la correction";
      majPuce();
    });
  }

  /* ---------- Blocs adaptatifs ---------- */

  function initAdaptatif() {
    $$(".adaptatif").forEach(function (zone) {
      var ids = (zone.dataset.notions || "").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      var sts = ids.map(statut);
      var noms = ids.filter(function (id, i) { return sts[i] === "fragile"; }).map(function (id) { return notion(id).nom; });
      var renfort = $$('[data-pour="renfort"]', zone), defi = $$('[data-pour="defi"]', zone);
      var mode = noms.length ? "renfort" : sts.length && sts.every(function (s) { return s === "maitrise"; }) ? "defi" : "neutre";
      var texte = mode === "renfort" ? "Renforcement ajouté pour toi : notion fragile (" + noms.join(", ") + ")."
        : mode === "defi" ? "Tu as déjà réussi ces notions : voici un exercice plus exigeant à la place du renforcement."
        : "Pas encore assez de résultats sur ces notions : fais le renforcement si les exercices précédents t'ont posé problème, sinon le défi.";
      zone.insertBefore(el("p", { class: "adapt-titre" }, "Adapté à tes résultats — " + texte), zone.firstChild);
      function cacher(liste, libelle) {
        liste.forEach(function (a) {
          a.hidden = true;
          var b = el("button", { type: "button", class: "btn sec petit" }, libelle);
          b.onclick = function () { a.hidden = false; b.remove(); };
          a.before(b);
        });
      }
      if (mode === "renfort") cacher(defi, "Afficher quand même l'exercice plus exigeant");
      if (mode === "defi") cacher(renfort, "Afficher quand même l'exercice de renforcement");
    });
  }

  /* ---------- Page de séance ---------- */

  var majBilan = function () {};

  function initSeance() {
    var S = seance(document.body.dataset.seance);
    if (!S) return;
    var prog = $(".seance-prog");

    $$("section.bloc-seance").forEach(function (sec) {
      var b = bloc(sec.dataset.bloc);
      if (!b) return;
      sec.id = b.id;
      var h = $("h2", sec);
      if (h && !$(".duree", h)) h.appendChild(el("span", { class: "duree" }, b.min + " min"));
      var cb = el("input", { type: "checkbox" });
      cb.checked = !!E.blocs[b.id];
      cb.onchange = function () {
        if (cb.checked) E.blocs[b.id] = auj(); else delete E.blocs[b.id];
        sauver();
        majProg();
      };
      var lancer = el("button", { type: "button", class: "btn sec petit" }, "▶ Minuteur " + b.min + " min");
      lancer.onclick = function () { lancerMinuteur(b.min, b.titre); };
      sec.appendChild(el("div", { class: "bloc-fin" }, [el("label", null, [cb, "Bloc terminé"]), lancer]));
      if (b.examen) {
        var ex = trouver(D.examens, b.examen), t = (E.examens[b.examen] || {}).tentatives || [];
        if (t.length && !E.blocs[b.id]) { E.blocs[b.id] = t[t.length - 1].d; cb.checked = true; sauver(); }
        var info = $(".info-examen", sec);
        if (info) {
          var en = (E.examens[b.examen] || {}).encours;
          info.replaceChildren(t.length
            ? el("span", null, ["Dernière tentative : ", el("b", null, nombre(t[t.length - 1].total) + " / 20"), " le " + dateCourte(t[t.length - 1].d) + ". "])
            : en && !en.termine ? el("span", { class: "puce attention" }, "Tentative en cours") : el("span", { class: "doux" }, "Pas encore fait."),
          " ", el("a", { class: "btn", href: ex.page }, t.length ? "Voir la correction" : en ? "Reprendre l'examen" : "Commencer l'examen (" + b.min + " min)"));
        }
      }
    });

    function majProg() {
      if (!prog) return;
      var faits = S.blocs.filter(function (b) { return E.blocs[b.id]; });
      var min = faits.reduce(function (s, b) { return s + b.min; }, 0);
      var prochain = S.blocs.filter(function (b) { return !E.blocs[b.id]; })[0];
      prog.replaceChildren(
        el("p", null, [el("b", null, faits.length + " / " + S.blocs.length + " blocs"), " · " + min + " / " + S.duree + " min",
          prochain ? el("span", null, [" · Prochain : ", el("a", { href: "#" + prochain.id }, prochain.titre)]) : el("span", { class: "puce ok", style: "margin-left:8px" }, "Séance complète")]),
        el("div", { class: "barre verte" }, [el("i", { style: "width:" + Math.round(100 * min / S.duree) + "%" })])
      );
    }
    initAdaptatif();
    initExos(document);
    initRappels(document);
    majProg();

    var zoneBilan = $(".bilan-auto");
    if (zoneBilan) {
      majBilan = function () {
        var exos = $$(".exo-p").map(function (a) { return E.exos[a.dataset.id]; }).filter(Boolean);
        var rq = $$(".rappel-q").map(function (q) { return E.rappels[q.dataset.id]; }).filter(Boolean);
        var c = function (l, v) { return l.filter(function (r) { return r.v === v; }).length; };
        var erreurs = E.erreurs.filter(function (e) { return e.lien.indexOf(ICI + "#") === 0; });
        var ids = {};
        $$("[data-notion]").forEach(function (n) { n.dataset.notion.split(",").forEach(function (x) { if (notion(x.trim())) ids[x.trim()] = 1; }); });
        var aRevoir = Object.keys(ids).filter(function (id) { var s = statut(id); return s === "fragile" || s === "confirmer"; });
        zoneBilan.replaceChildren(
          el("ul", null, [
            el("li", null, "Exercices : " + c(exos, 1) + " réussis, " + c(exos, 0.5) + " en partie, " + c(exos, 0) + " à retravailler (" + exos.length + " évalués sur " + $$(".exo-p").length + ")."),
            el("li", null, "Mémorisation : " + c(rq, 1) + " sues, " + c(rq, 0.5) + " hésitantes, " + c(rq, 0) + " non sues."),
            el("li", null, [pluriel(erreurs.length, "erreur enregistrée", "erreurs enregistrées") + " depuis cette séance. ", el("a", { href: "erreurs.html" }, "Voir Mes erreurs")])
          ]),
          aRevoir.length
            ? el("div", null, [el("p", null, el("b", null, "À revoir (reviendront dans les rappels espacés et dans Mes erreurs) :")),
              el("ul", null, aRevoir.map(function (id) { return el("li", null, notion(id).nom + " — " + NOM_STATUT[statut(id)]); }))])
            : el("p", { class: "doux" }, "Aucune notion fragile détectée pour l'instant sur cette séance.")
        );
      };
      majBilan();
      var txt = $(".bilan-perso");
      var fini = $(".btn-fini");
      E.seances[S.id] = E.seances[S.id] || {};
      if (txt) {
        txt.value = E.seances[S.id].bilan || "";
        txt.addEventListener("input", function () { E.seances[S.id].bilan = txt.value; sauver(); });
      }
      if (fini) {
        var maj = function () { fini.textContent = E.seances[S.id].fini ? "Séance terminée le " + dateCourte(E.seances[S.id].fini) + " ✓" : "Terminer la séance"; };
        fini.onclick = function () {
          E.seances[S.id].fini = auj();
          var dernier = S.blocs[S.blocs.length - 1];
          E.blocs[dernier.id] = E.blocs[dernier.id] || auj();
          sauver();
          maj();
          majProg();
          $$("section.bloc-seance").forEach(function (sec) { var cb = $(".bloc-fin input", sec); if (cb) cb.checked = !!E.blocs[sec.dataset.bloc]; });
          toast("Séance enregistrée. Prochaine étape sur le tableau de bord.");
        };
        maj();
      }
    }
  }

  /* ---------- Vérification d'une réponse numérique ---------- */

  function evaluerExpression(txt) {
    if (txt == null) return NaN;
    var s = String(txt).trim().toLowerCase();
    if (!s) return NaN;
    s = s.replace(/[−–]/g, "-").replace(/[×·]/g, "*").replace(/÷/g, "/").replace(/π/g, "pi").replace(/√/g, "sqrt")
      .replace(/\{/g, "(").replace(/\}/g, ")")
      .replace(/(\d),(\d)/g, "$1.$2").replace(/\s+/g, "");
    // L'infini : +inf, inf, +∞, ∞, +infini, -inf, -∞, -infini (« moins l'infini »)
    var inf = s.replace(/^moinsl'?infini$/, "-inf").replace(/^plusl'?infini$/, "+inf").match(/^([+-]?)(∞|inf|infini|infinity)$/);
    if (inf) return inf[1] === "-" ? -Infinity : Infinity;
    s = s.replace(/(m\/s²|m\/s2|m\/s\^2|m\/s|rad\/s|tr\/min|km\/h|kg|°|[njwm])$/, "");
    if (!/^[0-9.+\-*/^()a-z]*$/.test(s)) return NaN;
    if (s.replace(/sqrt|ln|exp|pi|e/g, "").replace(/[0-9.+\-*/^()]/g, "")) return NaN;
    s = s.replace(/(sqrt|ln|exp)([0-9.]+|pi|e)(?![0-9.a-z])/g, "$1($2)"); // ln2 → ln(2), sqrt3 → sqrt(3)
    s = s.replace(/([0-9)])(?=[a-z(])/g, "$1*").replace(/\)(?=[0-9])/g, ")*");
    s = s.replace(/\^/g, "**").replace(/sqrt/g, "Math.sqrt").replace(/ln/g, "Math.log").replace(/exp/g, "Math.exp")
      .replace(/pi/g, "Math.PI").replace(/(^|[^a-z.A-Z])e(?![a-z])/g, "$1Math.E");
    try {
      var v = Function('"use strict";return (' + s + ");")();
      return typeof v === "number" && isFinite(v) ? v : NaN;
    } catch (e) { return NaN; }
  }
  function reponseJuste(saisie, attendu, tol) {
    var x = evaluerExpression(saisie);
    if (isNaN(x)) return false;
    return String(attendu).split("|").some(function (r) {
      var y = evaluerExpression(r);
      if (isNaN(y)) return false;
      if (!isFinite(x) || !isFinite(y)) return x === y;
      return Math.abs(x - y) <= tol * Math.max(1, Math.abs(y));
    });
  }

  /* Signale tout de suite une réponse illisible (elle serait comptée fausse). */
  function avertisseurFormat(champ) {
    var msg = el("span", { class: "puce attention", hidden: true }, "Format non reconnu : écris par ex. e^6, 3/4, ln(2), sqrt(3), 2,5, +inf");
    function verifier() { msg.hidden = !champ.value.trim() || !isNaN(evaluerExpression(champ.value)); }
    champ.addEventListener("input", verifier);
    setTimeout(verifier, 0);
    return msg;
  }

  /* ---------- Diagnostic ---------- */

  var CONFIANCE = [["aise", "À l'aise"], ["hesitant", "Hésitant"], ["incapable", "Incapable de répondre"]];

  function initDiagnostic() {
    var qs = $$(".dq");
    E.diagBrouillon = E.diagBrouillon || {};
    if (E.diagMaj) {
      var m = $("main");
      m.insertBefore(el("div", { class: "bandeau info" }, "Le diagnostic a été mis à jour pour le programme du contrôle (analyse jusqu'au plan d'étude, 4.3) : certaines questions ont changé. Tes anciennes réponses ont été archivées ; refais-le (≈ 15 min). Tes résultats déjà enregistrés sur les notions sont conservés."), m.firstChild);
    }
    qs.forEach(function (q) {
      var id = q.dataset.id;
      if (q.dataset.type === "num") {
        var champ = $(".champ", q) || q.appendChild(el("div", { class: "champ" }));
        var saisie = el("input", { type: "text", "aria-label": "Réponse", placeholder: "ta réponse (ex. 1/2, e^3, 2,5, +inf)", autocomplete: "off" });
        champ.appendChild(saisie);
        champ.appendChild(avertisseurFormat(saisie));
      }
      var conf = el("div", { class: "confiance" }, [el("span", { class: "doux" }, "Je me sens :")]);
      CONFIANCE.forEach(function (c) {
        conf.appendChild(el("label", null, [el("input", { type: "radio", name: "conf-" + id, value: c[0] }), c[1]]));
      });
      q.appendChild(conf);
      q.appendChild(el("div", { class: "verdict", hidden: true }));
      var corr = $(".dq-corr", q);
      if (corr) { corr.hidden = true; q.appendChild(corr); }
      var b = E.diagBrouillon[id] || {};
      var inp = $("input[type=text]", q);
      if (inp && b.rep) inp.value = b.rep;
      if (b.rep && q.dataset.type === "qcm") { var r = $('input[type=radio][value="' + b.rep + '"]', $(".qcm", q)); if (r) r.checked = true; }
      if (b.conf) { var rc = $('input[name="conf-' + id + '"][value="' + b.conf + '"]', q); if (rc) rc.checked = true; }
      q.addEventListener("input", function () { E.diagBrouillon[id] = lireDQ(q); sauver(); majCompteur(); });
      q.addEventListener("change", function () { E.diagBrouillon[id] = lireDQ(q); sauver(); majCompteur(); });
    });
    var compteur = $("#diag-compteur");
    function majCompteur() {
      if (!compteur) return;
      var n = qs.filter(function (q) { var r = lireDQ(q); return r.rep || r.conf; }).length;
      compteur.textContent = n + " / " + qs.length + " questions remplies";
    }
    function lireDQ(q) {
      var id = q.dataset.id, r = { rep: "", conf: "" };
      if (q.dataset.type === "num") r.rep = ($("input[type=text]", q) || {}).value || "";
      else { var c = $(".qcm input:checked", q); r.rep = c ? c.value : ""; }
      var cf = $('input[name="conf-' + id + '"]:checked', q);
      r.conf = cf ? cf.value : "";
      return r;
    }
    function corriger(enregistrer) {
      var res = {};
      qs.forEach(function (q) {
        var id = q.dataset.id, r = lireDQ(q);
        var juste = q.dataset.type === "num" ? reponseJuste(r.rep, q.dataset.rep, +(q.dataset.tol || 0.005)) : r.rep === q.dataset.rep;
        var conf = r.conf || (r.rep ? "hesitant" : "incapable");
        res[id] = { ok: juste, conf: conf, rep: r.rep };
        var v = !juste ? 0 : conf === "aise" ? 1 : conf === "hesitant" ? 0.6 : 0.3;
        if (enregistrer) ajouterPreuve(q.dataset.notion, v, "diag", "d:" + id);
        var ver = $(".verdict", q);
        ver.hidden = false;
        ver.className = "verdict " + (juste ? "ok" : "ko");
        ver.textContent = (juste ? "✓ Juste" : r.rep ? "✗ Faux" : "✗ Pas de réponse") + (juste && conf !== "aise" ? " (mais tu hésitais : à consolider)" : "") + (!juste && conf === "aise" ? " — attention, tu étais sûr(e) de toi" : "");
        var corr = $(".dq-corr", q);
        if (corr) corr.hidden = false;
        $$("input", q).forEach(function (i) { i.disabled = true; });
      });
      return res;
    }
    function afficherResultat() {
      var zone = $("#diag-resultat");
      var res = E.diag.res;
      var parM = {}, fausses = [], fragiles = {}, solides = {};
      (D.matieres || []).forEach(function (m) { parM[m.id] = [0, 0]; });
      qs.forEach(function (q) {
        var r = res[q.dataset.id];
        if (!r) return;
        var n = notion(premiereNotion(q.dataset.notion)), m = chapitre(n.chap).m;
        parM[m][1]++;
        if (r.ok) parM[m][0]++;
        if (!r.ok && r.conf === "aise") fausses.push(n.nom);
        if (!r.ok || r.conf !== "aise") fragiles[n.nom] = 1; else solides[n.nom] = 1;
      });
      zone.hidden = false;
      remplir(zone,
        el("h2", null, "Résultat du diagnostic"),
        el("p", null, (D.matieres || []).map(function (m, i) { return el("span", null, [(i ? " · " : "") + m.nom + " : ", el("b", null, parM[m.id][0] + " / " + parM[m.id][1])]); }).concat([" · fait le " + dateLongue(E.diag.d) + "."])),
        fausses.length ? el("div", { class: "bandeau erreur" }, "Fausses certitudes (tu étais à l'aise mais c'était faux) : " + fausses.join(" ; ") + ". Ce sont les erreurs les plus dangereuses le jour du contrôle.") : null,
        el("div", { class: "grille-cartes" }, [
          el("div", { class: "carte" }, [el("h3", null, "À renforcer"), Object.keys(fragiles).length ? el("ul", null, Object.keys(fragiles).map(function (s) { return el("li", null, s); })) : el("p", { class: "doux" }, "Rien à signaler.")]),
          el("div", { class: "carte" }, [el("h3", null, "Solide"), Object.keys(solides).length ? el("ul", null, Object.keys(solides).map(function (s) { return el("li", null, s); })) : el("p", { class: "doux" }, "Pas encore.")])
        ]),
        el("p", null, "Conséquence pour la suite : dans chaque séance, les exercices des notions fragiles sont marqués « Prioritaire » et des exercices de renforcement apparaissent ; les notions solides deviennent facultatives (elles seront quand même re-testées plus tard)."),
        el("div", { class: "btns" }, [el("a", { class: "btn", href: "index.html", onclick: function () { E.blocs["s0-plan"] = E.blocs["s0-plan"] || auj(); sauver(); } }, "Voir mon tableau de bord et le planning"), el("a", { class: "btn sec", href: "corrige-diagnostic.html" }, "Corrigé détaillé, question par question"), el("a", { class: "btn sec", href: "seance-1.html" }, "Aller à la séance 1"), el("button", { type: "button", class: "btn sec", onclick: function () {
          if (!confirm("Refaire le diagnostic ? Tes réponses actuelles seront effacées (les résultats déjà comptés seront remplacés).")) return;
          E.diag = null; E.diagBrouillon = {}; sauver(); location.reload();
        } }, "Refaire le diagnostic")])
      );
      zone.scrollIntoView({ behavior: "smooth" });
    }
    $("#diag-corriger").onclick = function () {
      var vides = qs.filter(function (q) { var r = lireDQ(q); return !r.rep && !r.conf; }).length;
      if (vides && !confirm(vides + " question(s) sans réponse : elles seront comptées comme « incapable de répondre ». Corriger maintenant ?")) return;
      var res = corriger(true);
      E.diag = { d: auj(), res: res, v: VERSION_DIAG };
      delete E.diagMaj;
      E.blocs["s0-diag"] = E.blocs["s0-diag"] || auj();
      sauver();
      $("#diag-corriger").hidden = true;
      afficherResultat();
      navigation();
    };
    if (E.diag) {
      qs.forEach(function (q) {
        var r = E.diag.res[q.dataset.id];
        if (!r) return;
        var inp = $("input[type=text]", q);
        if (inp) inp.value = r.rep;
        var rr = r.rep && $('.qcm input[value="' + r.rep + '"]', q);
        if (rr) rr.checked = true;
        var rc = $('input[name="conf-' + q.dataset.id + '"][value="' + r.conf + '"]', q);
        if (rc) rc.checked = true;
      });
      corriger(false);
      $("#diag-corriger").hidden = true;
      afficherResultat();
    }
    majCompteur();
  }

  /* ---------- Examens blancs ---------- */

  function fmtTemps(ms) { var s = Math.max(0, Math.round(ms / 1000)); return pad(Math.floor(s / 60)) + ":" + pad(s % 60); }
  function ptsGrille(q) { return $$(".grille-pts li", q).reduce(function (s, li) { return s + (+li.dataset.pts || 0); }, 0); }

  function initExamen() {
    var racine = $(".examen");
    var id = racine.dataset.exam, dureeMin = +racine.dataset.duree || 60, meta = trouver(D.examens, id);
    var X = E.examens[id] = E.examens[id] || { tentatives: [] };
    var intro = $(".ex-intro"), sujet = $(".ex-sujet"), bilanZone = $(".ex-bilan");
    var qs = $$(".ex-q", sujet);
    var total = qs.reduce(function (s, q) { return s + ptsGrille(q); }, 0);

    // Points affichés calculés depuis les grilles (évite toute incohérence de barème).
    qs.forEach(function (q) {
      var p = $(".pts", q);
      if (p) p.textContent = nombre(ptsGrille(q)) + " pt" + (ptsGrille(q) > 1 ? "s" : "");
    });
    $$(".ex-exo", sujet).forEach(function (ex) {
      var p = $(".pts-exo", ex), s = $$(".ex-q", ex).reduce(function (a, q) { return a + ptsGrille(q); }, 0);
      if (p) p.textContent = "(" + nombre(s) + " points)";
    });
    var bareme = $(".bareme-total");
    if (bareme) bareme.textContent = nombre(total);

    // Zones de réponse
    qs.forEach(function (q) {
      var qid = q.dataset.q;
      q.id = "q-" + qid;
      var zone = el("div", { class: "rep-zone" });
      if (q.dataset.type === "num") {
        var champ = el("input", { type: "text", id: "in-" + qid, autocomplete: "off", placeholder: q.dataset.placeholder || "ex. 3/4, e^2, 2,5, +inf" });
        zone.appendChild(el("div", { class: "ligne" }, [
          el("label", { for: "in-" + qid }, (q.dataset.label || "Résultat final") + " :"), champ, avertisseurFormat(champ)
        ]));
      }
      if (q.dataset.type !== "qcm") zone.appendChild(el("textarea", { class: "brouillon", placeholder: "Facultatif : résultat ou idées clés (rédige surtout sur ta copie)" }));
      zone.appendChild(el("label", { class: "traite" }, [el("input", { type: "checkbox", class: "cb-traite" }), "J'ai traité cette question"]));
      var corr = $(".ex-corr", q);
      q.insertBefore(zone, corr);
    });

    // Barre : chrono, progression, pastilles
    var barre = $(".ex-barre"), chrono = el("span", { class: "chrono" }, fmtTemps(dureeMin * 60000));
    var progTxt = el("small"), progBar = el("i");
    var pastilles = el("div", { class: "pastilles" }, qs.map(function (q) { return el("a", { href: "#q-" + q.dataset.q, "data-q": q.dataset.q }, q.dataset.q); }));
    var bTerminer = el("button", { type: "button", class: "btn petit" }, "Terminer");
    var bAbandon = el("button", { type: "button", class: "btn sec petit" }, "Quitter le mode examen");
    barre.replaceChildren(chrono, el("div", { class: "ex-progress" }, [progTxt, el("div", { class: "barre" }, [progBar])]), bTerminer, bAbandon, pastilles);

    function lireReponses() {
      var r = {}, t = {};
      qs.forEach(function (q) {
        var qid = q.dataset.q;
        var inp = $("input[type=text]", q), rad = $(".qcm input:checked", q), br = $(".brouillon", q);
        r[qid] = { v: inp ? inp.value : rad ? rad.value : "", b: br ? br.value : "" };
        t[qid] = $(".cb-traite", q).checked;
      });
      return { r: r, t: t };
    }
    function ecrireReponses(src) {
      qs.forEach(function (q) {
        var qid = q.dataset.q, r = (src.reponses || {})[qid] || {};
        var inp = $("input[type=text]", q);
        if (inp) inp.value = r.v || "";
        if (r.v && $(".qcm", q)) { var rr = $('.qcm input[value="' + r.v + '"]', q); if (rr) rr.checked = true; }
        var br = $(".brouillon", q);
        if (br) br.value = r.b || "";
        $(".cb-traite", q).checked = !!(src.traite || {})[qid];
      });
    }
    function majProgression() {
      var n = 0;
      qs.forEach(function (q) {
        var qid = q.dataset.q, inp = $("input[type=text]", q), rad = $(".qcm input:checked", q), cb = $(".cb-traite", q);
        var fait = cb.checked || (inp && inp.value.trim()) || rad;
        if (fait && !cb.checked && !racine.classList.contains("corrige")) cb.checked = true;
        $('a[data-q="' + qid + '"]', pastilles).classList.toggle("repondu", !!fait);
        if (fait) n++;
      });
      progTxt.textContent = n + " / " + qs.length + " questions traitées";
      progBar.style.width = Math.round(100 * n / qs.length) + "%";
    }
    var minuterieSauvegarde;
    sujet.addEventListener("input", function () {
      if (!X.encours || X.encours.termine) return;
      majProgression();
      clearTimeout(minuterieSauvegarde);
      minuterieSauvegarde = setTimeout(function () {
        var l = lireReponses();
        X.encours.reponses = l.r;
        X.encours.traite = l.t;
        sauver();
      }, 300);
    });
    sujet.addEventListener("change", function (e) { if (e.target.type === "radio" || e.target.type === "checkbox") sujet.dispatchEvent(new Event("input")); });

    var tic = null;
    function demarrerChrono() {
      clearInterval(tic);
      function maj() {
        var reste = X.encours.fin - Date.now();
        chrono.textContent = fmtTemps(reste);
        chrono.className = "chrono" + (reste < 5 * 60000 ? " urgent" : reste < 10 * 60000 ? " alerte" : "");
        if (reste <= 0) { clearInterval(tic); terminer("temps"); }
      }
      tic = setInterval(maj, 1000);
      maj();
    }
    var sujetAffiche = false;
    function afficherSujet() {
      sujetAffiche = true;
      intro.hidden = true;
      sujet.hidden = false;
      bilanZone.hidden = true;
      racine.classList.remove("corrige");
      $$(".ex-corr", sujet).forEach(function (c) { c.hidden = true; });
      ecrireReponses(X.encours);
      majProgression();
      demarrerChrono();
    }
    function terminer(raison, silencieux) {
      if (!X.encours || X.encours.termine) return;
      if (raison === "manuel" && !confirm("Terminer l'examen maintenant ? Il reste " + fmtTemps(X.encours.fin - Date.now()) + ". Tu verras ensuite la correction.")) return;
      if (raison === "abandon" && !confirm("Quitter le mode examen ? La correction s'affichera et la tentative sera notée « interrompue ».")) return;
      clearInterval(tic);
      if (sujetAffiche) {
        // Le sujet est à l'écran : on prend les réponses saisies. Sinon (temps écoulé page fermée),
        // on garde celles déjà sauvegardées.
        var l = lireReponses();
        X.encours.reponses = l.r;
        X.encours.traite = l.t;
      }
      X.encours.termine = true;
      X.encours.raison = raison;
      X.encours.finReelle = Math.min(Date.now(), X.encours.fin);
      X.encours.grille = X.encours.grille || {};
      X.encours.erreurs = X.encours.erreurs || {};
      sauver();
      if (!silencieux) toast(raison === "temps" ? "Temps écoulé : l'examen est terminé." : "Examen terminé.");
      afficherCorrection(X.encours, false);
    }
    bTerminer.onclick = function () { terminer("manuel"); };
    bAbandon.onclick = function () { terminer("abandon"); };

    /* Correction et bilan */
    function verdict(q, src) {
      var r = ((src.reponses || {})[q.dataset.q] || {}).v || "";
      if (q.dataset.type === "num") return reponseJuste(r, q.dataset.rep, +(q.dataset.tol || 0.005));
      if (q.dataset.type === "qcm") return r === q.dataset.rep;
      return null;
    }
    function afficherCorrection(src, lectureSeule) {
      intro.hidden = true;
      sujet.hidden = false;
      racine.classList.add("corrige");
      ecrireReponses(src);
      $$("input, textarea", sujet).forEach(function (i) { if (!i.closest(".ex-corr") && !i.closest(".ex-erreur")) i.disabled = true; });
      chrono.textContent = "Correction";
      chrono.className = "chrono";
      bTerminer.hidden = bAbandon.hidden = true;
      var grille = src.grille || {};
      qs.forEach(function (q) {
        var qid = q.dataset.q, corr = $(".ex-corr", q), v = verdict(q, src);
        corr.hidden = false;
        if (!corr.dataset.pret) {
          corr.dataset.pret = "1";
          var rep = ((src.reponses || {})[qid] || {});
          corr.insertBefore(el("p", { class: "ex-verdict" }, [
            el("b", null, "Ta réponse : "), rep.v ? rep.v : rep.b ? "(voir ta copie) " + rep.b : "—",
            v === true ? el("span", { class: "puce ok", style: "margin-left:8px" }, "résultat juste") : v === false ? el("span", { class: "puce ko", style: "margin-left:8px" }, "résultat faux ou absent") : null
          ]), corr.firstChild);
          $$(".grille-pts li", q).forEach(function (li, i) {
            var auto = li.hasAttribute("data-auto");
            var cb = el("input", { type: "checkbox", disabled: auto || lectureSeule });
            cb.checked = auto ? v === true : !!(grille[qid] || [])[i];
            li.classList.toggle("auto", auto);
            li.insertBefore(cb, li.firstChild);
            li.appendChild(el("span", { class: "p" }, (auto ? "auto · " : "") + nombre(+li.dataset.pts)));
            cb.onchange = function () {
              src.grille[qid] = $$(".grille-pts li", q).map(function (x) { return $("input", x).checked; });
              sauver();
              majScore();
            };
          });
          if (!lectureSeule) {
            var sel = selectTypes((src.erreurs[qid] || {}).type || "");
            var cbErr = el("input", { type: "checkbox" });
            var boite = el("div", { class: "ex-erreur", hidden: true }, [
              el("label", { class: "traite" }, [cbErr, "Ajouter cette question à « Mes erreurs »"]),
              el("label", null, ["Type d'erreur ", sel])
            ]);
            cbErr.checked = (src.erreurs[qid] || {}).ajouter === true;
            var majErr = function () { src.erreurs[qid] = { type: sel.value, ajouter: cbErr.checked, manuel: true }; sauver(); majScore(); };
            sel.onchange = majErr;
            cbErr.onchange = majErr;
            corr.appendChild(boite);
          }
        }
      });
      majScore(lectureSeule);
      $$(".ex-corr", sujet).forEach(rendreMaths);
    }
    function calculer() {
      var r = { auto: 0, autoMax: 0, self: 0, selfMax: 0, parQ: {}, parChap: {}, parNotion: {} };
      qs.forEach(function (q) {
        var qid = q.dataset.q, obt = 0, pts = 0;
        $$(".grille-pts li", q).forEach(function (li) {
          var p = +li.dataset.pts, cb = $("input", li), ok = cb && cb.checked;
          pts += p;
          if (li.hasAttribute("data-auto")) { r.autoMax += p; if (ok) r.auto += p; } else { r.selfMax += p; if (ok) r.self += p; }
          if (ok) obt += p;
        });
        r.parQ[qid] = { obt: obt, pts: pts };
        var ch = q.dataset.chap, no = premiereNotion(q.dataset.notion);
        r.parChap[ch] = r.parChap[ch] || [0, 0];
        r.parChap[ch][0] += obt; r.parChap[ch][1] += pts;
        r.parNotion[no] = (r.parNotion[no] || 0) + (pts - obt);
      });
      r.total = r.auto + r.self;
      return r;
    }
    function lienTD(ref) {
      var p = ref.split("|"), chemin = p[0].trim(), libelle = (p[1] || "").trim();
      var ch = D.chapitres.filter(function (c) { return c.lien.indexOf(chemin) !== -1; })[0];
      return el("a", { href: "../matieres/" + chemin }, (ch ? ch.nom : chemin) + (libelle ? " — " + libelle : ""));
    }
    function majScore(lectureSeule) {
      var r = calculer(), src = X.encours || {};
      qs.forEach(function (q) {
        var x = r.parQ[q.dataset.q], a = $('a[data-q="' + q.dataset.q + '"]', pastilles);
        a.classList.toggle("perdu", x.obt < x.pts);
        var boite = $(".ex-erreur", q);
        if (boite) {
          boite.hidden = x.obt >= x.pts;
          var e = (src.erreurs || {})[q.dataset.q];
          // Par défaut, on propose d'enregistrer les questions où plus de la moitié des points est perdue.
          if (!e || !e.manuel) $("input[type=checkbox]", boite).checked = x.obt < x.pts / 2;
        }
      });
      var perdues = qs.filter(function (q) { var x = r.parQ[q.dataset.q]; return x.obt < x.pts * 0.5; });
      var td = {};
      perdues.forEach(function (q) { (q.dataset.td || "").split(";").forEach(function (t) { if (t.trim()) td[t.trim()] = 1; }); });
      var prio = Object.keys(r.parNotion).filter(function (k) { return r.parNotion[k] > 0; })
        .sort(function (a, b) { return r.parNotion[b] - r.parNotion[a]; }).slice(0, 3);
      var types = {};
      qs.forEach(function (q) {
        var e = (src.erreurs || {})[q.dataset.q];
        if (e && e.type && r.parQ[q.dataset.q].obt < r.parQ[q.dataset.q].pts) types[e.type] = (types[e.type] || 0) + 1;
      });
      function blocPour(nid) {
        var n = notion(nid);
        return tousBlocs().filter(function (b) { return !b.examen && b.chap.indexOf(n.chap) !== -1; })[0];
      }
      bilanZone.hidden = false;
      remplir(bilanZone, 
        el("h2", null, "Bilan de la tentative"),
        src.raison === "abandon" ? el("div", { class: "bandeau" }, "Tentative interrompue : la note n'a pas la même valeur qu'un examen mené jusqu'au bout.") : null,
        el("p", null, [el("span", { class: "score" }, nombre(r.total) + " / " + nombre(total)), " note estimée"]),
        el("p", { class: "petit-texte" }, [
          el("b", null, nombre(r.auto) + " / " + nombre(r.autoMax) + " pts vérifiés automatiquement"), " (résultats numériques et QCM) + ",
          el("b", null, nombre(r.self) + " / " + nombre(r.selfMax) + " pts que tu t'attribues"), " en cochant la grille de chaque question. ",
          "La partie rédigée ne peut pas être corrigée parfaitement par le site : sois aussi exigeant qu'un correcteur (un résultat juste sans justification ne rapporte pas les points de raisonnement)."
        ]),
        lectureSeule ? null : el("p", { class: "bandeau info" }, "Étape 1 : coche dans chaque correction ce que tu as vraiment fait. Étape 2 : pour les questions ratées, choisis le type d'erreur. Étape 3 : enregistre."),
        el("div", { class: "tableau" }, [el("table", { class: "tab-bilan" }, [
          el("tr", null, [el("th", null, "Chapitre"), el("th", null, "Points obtenus"), el("th", null, "Points perdus")])
        ].concat(Object.keys(r.parChap).map(function (c) {
          var x = r.parChap[c];
          return el("tr", null, [el("td", null, chapitre(c).nom), el("td", null, nombre(x[0]) + " / " + nombre(x[1])), el("td", null, nombre(x[1] - x[0]))]);
        })))]),
        Object.keys(types).length ? el("p", null, "Types d'erreurs : " + Object.keys(types).map(function (t) { return nomType(t) + " (" + types[t] + ")"; }).join(", ") + ".") : null,
        el("h3", null, "Questions à reprendre"),
        perdues.length ? el("p", { class: "chips" }, perdues.map(function (q) { return el("a", { class: "chip", href: "#q-" + q.dataset.q }, q.dataset.q); })) : el("p", { class: "doux" }, "Aucune question avec plus de la moitié des points perdus."),
        el("h3", null, "Exercices de tes TD à retravailler"),
        Object.keys(td).length ? el("ul", null, Object.keys(td).map(function (t) { return el("li", null, lienTD(t)); })) : el("p", { class: "doux" }, "—"),
        el("h3", null, "Tes 3 priorités de révision"),
        prio.length ? el("ol", null, prio.map(function (nid) {
          var b = blocPour(nid);
          return el("li", null, [el("b", null, notion(nid).nom), " (" + nombre(r.parNotion[nid]) + " pt perdus) — ",
            b ? el("a", { href: b.seance.page + "#" + b.id }, "refais le bloc « " + b.titre + " »") : "revois le cours",
            " et la fiche « Mes erreurs »."]);
        })) : el("p", { class: "doux" }, "Aucun point perdu : bravo. Garde ce rythme sans en faire plus."),
        lectureSeule ? el("div", { class: "btns" }, [el("a", { class: "btn", href: "examens.html" }, "Retour aux examens blancs")])
          : el("div", { class: "btns" }, [el("button", { type: "button", class: "btn", onclick: enregistrer }, "Enregistrer mon bilan"), el("span", { class: "doux petit-texte" }, "Tes réponses et ta grille sont déjà sauvegardées.")])
      );
      return r;
    }
    function enregistrer() {
      var src = X.encours, r = calculer();
      function choixErreur(q) {
        var b = $(".ex-erreur", q);
        return b ? { ajouter: $("input[type=checkbox]", b).checked, type: $("select", b).value } : { ajouter: false, type: "" };
      }
      var manquants = qs.filter(function (q) {
        var c = choixErreur(q), x = r.parQ[q.dataset.q];
        return x.obt < x.pts && c.ajouter && !c.type;
      });
      if (manquants.length && !confirm(manquants.length + " question(s) ratée(s) sans type d'erreur : elles seront enregistrées comme « Mauvaise méthode ». Continuer ?")) return;
      qs.forEach(function (q) {
        var qid = q.dataset.q, x = r.parQ[qid], e = choixErreur(q);
        ajouterPreuve(q.dataset.notion, x.pts ? x.obt / x.pts : 0, "examen", "ex:" + id + ":" + qid);
        if (x.obt < x.pts && e.ajouter) {
          ajouterErreur({ notion: premiereNotion(q.dataset.notion), chap: q.dataset.chap, source: meta.titre + " — question " + qid,
            lien: ICI + "#q-" + qid, type: e.type || "methode", note: "Points perdus : " + nombre(x.pts - x.obt) + " / " + nombre(x.pts),
            methode: q.dataset.methode || "" });
        }
      });
      X.tentatives.push({ d: auj(), debut: src.debut, finReelle: src.finReelle, raison: src.raison,
        total: r.total, auto: r.auto, autoMax: r.autoMax, self: r.self, selfMax: r.selfMax,
        reponses: src.reponses, traite: src.traite, grille: src.grille });
      delete X.encours;
      tousBlocs().forEach(function (b) { if (b.examen === id && !E.blocs[b.id]) E.blocs[b.id] = auj(); });
      sauver();
      toast("Bilan enregistré.");
      location.hash = "";
      location.reload();
    }

    /* État au chargement */
    var hist = $(".ex-historique");
    function majIntro() {
      if (!hist) return;
      var t = X.tentatives;
      hist.replaceChildren(t.length
        ? el("div", null, [el("p", null, el("b", null, "Tes tentatives :")), el("ul", null, t.map(function (a, i) {
          return el("li", null, [dateLongue(a.d) + " : ", el("b", null, nombre(a.total) + " / 20"), a.raison === "abandon" ? " (interrompue)" : "", " ",
            el("button", { type: "button", class: "btn sec petit", onclick: function () {
              X.encours = null;
              var src = { reponses: a.reponses, traite: a.traite, grille: a.grille, erreurs: {} };
              afficherCorrection(src, true);
            } }, "Revoir la correction")]);
        }))])
        : el("p", { class: "doux" }, "Aucune tentative pour l'instant."));
    }
    $(".ex-commencer").onclick = function () {
      if (X.tentatives.length && !confirm("Tu as déjà fait ce sujet : le refaire aura moins de valeur (tu connais les réponses). Recommencer quand même ?")) return;
      var now = Date.now();
      X.encours = { debut: now, fin: now + dureeMin * 60000, reponses: {}, traite: {}, termine: false };
      if (!sauver() && stockageOK) return;
      afficherSujet();
      window.scrollTo(0, 0);
    };
    if (!stockageOK) intro.appendChild(el("div", { class: "bandeau erreur" }, "Sauvegarde indisponible : si tu recharges ou fermes la page pendant l'examen, ta tentative et le temps restant seront perdus."));
    majIntro();
    if (X.encours && !X.encours.termine) {
      if (Date.now() < X.encours.fin) {
        afficherSujet();
        sujet.insertBefore(el("div", { class: "bandeau info" }, "Tentative reprise avec tes réponses sauvegardées. Le chronomètre a continué à tourner pendant ton absence, comme dans un vrai contrôle."), sujet.children[1] || null);
      } else {
        terminer("temps", true);
        sujet.insertBefore(el("div", { class: "bandeau" }, "Le temps s'est écoulé pendant que la page était fermée : l'examen a été clôturé avec les réponses sauvegardées."), sujet.children[1] || null);
      }
    } else if (X.encours && X.encours.termine) {
      afficherCorrection(X.encours, false);
    } else if (!X.encours && X.tentatives.length && /^#q-/.test(location.hash)) {
      // Lien depuis « Mes erreurs » : on rouvre la dernière correction sur la question visée.
      var der = X.tentatives[X.tentatives.length - 1];
      afficherCorrection({ reponses: der.reponses, traite: der.traite, grille: der.grille, erreurs: {} }, true);
    }
  }

  /* ---------- Liste des examens ---------- */

  function initExamens() {
    var zone = $("#liste-examens");
    zone.replaceChildren.apply(zone, (D.matieres || []).map(function (mat) {
      var m = mat.id;
      return el("div", { class: "carte" }, [el("h2", null, mat.nom)].concat(D.examens.filter(function (x) { return x.m === m; }).map(function (x) {
        var st = E.examens[x.id] || { tentatives: [] }, t = st.tentatives || [], en = st.encours;
        var etat = en && !en.termine ? (Date.now() < en.fin ? el("span", { class: "puce attention" }, "En cours : " + fmtTemps(en.fin - Date.now()) + " restantes") : el("span", { class: "puce attention" }, "Temps écoulé, correction à faire"))
          : en && en.termine ? el("span", { class: "puce attention" }, "Correction à terminer")
          : t.length ? el("span", { class: "puce ok" }, "Fait : " + nombre(t[t.length - 1].total) + " / 20") : el("span", { class: "puce" }, "Pas encore fait");
        var plan = tousBlocs().filter(function (b) { return b.examen === x.id; })[0];
        return el("div", { class: "carte" }, [
          el("h3", null, x.titre), el("p", { class: "doux petit-texte" }, x.contenu),
          el("p", null, [etat, " ", plan ? el("span", { class: "doux petit-texte" }, "Prévu : " + dateLongue(plan.seance.date)) : el("span", { class: "doux petit-texte" }, "Sujet supplémentaire, facultatif")]),
          el("a", { class: "btn", href: x.page }, en ? "Reprendre" : t.length ? "Voir / refaire" : "Ouvrir le sujet")
        ]);
      })));
    }));
  }

  /* ---------- Mes erreurs ---------- */

  function initErreurs() {
    var zone = $("#erreurs");
    var a = auj();
    function carte(e) {
      var n = notion(e.notion), c = chapitre(e.chap || (n && n.chap));
      var due = (e.statut === "arevoir" && e.revoir <= a) || (e.statut === "corrigee" && e.retest && e.retest <= a);
      var mini = el("div", { class: "mini-exo", hidden: true });
      var banque = (D.banque[e.notion] || []);
      var k = 0;
      function montrerMini() {
        if (!banque.length) { mini.hidden = false; mini.replaceChildren(el("p", null, ["Pas de mini-exercice pour cette notion : refais l'exercice d'origine. ", e.lien ? el("a", { href: e.lien }, "Ouvrir") : null])); return; }
        var item = banque[k++ % banque.length];
        var rep = el("div", { hidden: true, html: item[1] });
        var voir = el("button", { type: "button", class: "btn sec petit" }, "Voir la réponse");
        var ok = el("button", { type: "button", class: "btn petit" }, "Réussi");
        var ko = el("button", { type: "button", class: "btn danger petit" }, "Encore raté");
        ok.hidden = ko.hidden = true;
        voir.onclick = function () { rep.hidden = false; voir.hidden = true; ok.hidden = ko.hidden = false; rendreMaths(rep); };
        ok.onclick = function () {
          ajouterPreuve(e.notion, 1, "erreur", "e:" + e.id + ":" + a);
          if (e.statut === "corrigee") { e.statut = "maitrisee"; e.retest = null; }
          else {
            // Re-test deux jours plus tard, ramené au jour des contrôles s'il tomberait après.
            var rt = ajouterJours(a, 2);
            e.statut = "corrigee";
            e.retest = rt > D.controles && a < D.controles ? D.controles : rt;
          }
          sauver(); afficher(); navigation();
        };
        ko.onclick = function () {
          ajouterPreuve(e.notion, 0, "erreur", "e:" + e.id + ":" + a);
          e.statut = "arevoir"; e.revoir = ajouterJours(a, 1); e.retest = null;
          sauver(); afficher(); navigation();
        };
        mini.hidden = false;
        mini.replaceChildren(el("p", { html: "<b>Mini-exercice :</b> " + item[0] }), rep, el("div", { class: "btns" }, [voir, ok, ko]),
          el("p", { class: "doux petit-texte" }, "Exercice court créé pour ce site, pour vérifier que la méthode est revenue."));
        rendreMaths(mini);
      }
      var etat = e.statut === "maitrisee" ? el("span", { class: "puce ok" }, "Corrigée et re-testée")
        : e.statut === "corrigee" ? el("span", { class: "puce ok" }, "Corrigée · re-test le " + dateCourte(e.retest))
        : el("span", { class: "puce " + (due ? "ko" : "") }, due ? "À revoir aujourd'hui" : "À revoir le " + dateCourte(e.revoir));
      return el("div", { class: "carte erreur-carte" + (e.statut !== "arevoir" ? " corrigee" : "") }, [
        el("div", { class: "meta" }, [c ? el("span", { class: "puce info" }, c.nom) : null, el("span", { class: "puce" }, nomType(e.type)), etat,
          el("span", { class: "doux petit-texte" }, "notée le " + dateCourte(e.d))]),
        el("h3", null, n ? n.nom : "Notion"),
        el("p", { class: "petit-texte" }, ["Source : ", e.lien ? el("a", { href: e.lien }, e.source || "voir") : e.source || "—"]),
        e.note ? el("p", { html: "<b>Ce que j'ai raté :</b> " + echapper(e.note) }) : null,
        e.methode ? el("div", { class: "methode-retenir", html: "<b>À retenir :</b> " + e.methode }) : null,
        mini,
        el("div", { class: "btns" }, [
          e.statut !== "maitrisee" ? el("button", { type: "button", class: "btn petit", onclick: montrerMini }, due ? "Me tester maintenant" : "Me tester quand même") : null,
          el("button", { type: "button", class: "btn sec petit", onclick: function () {
            if (!confirm("Supprimer cette erreur ?")) return;
            E.erreurs = E.erreurs.filter(function (x) { return x.id !== e.id; });
            sauver(); afficher(); navigation();
          } }, "Supprimer")
        ])
      ]);
    }
    function afficher() {
      a = auj();
      var dues = E.erreurs.filter(function (e) { return (e.statut === "arevoir" && e.revoir <= a) || (e.statut === "corrigee" && e.retest && e.retest <= a); });
      var plusTard = E.erreurs.filter(function (e) { return e.statut === "arevoir" && e.revoir > a; });
      var corrigees = E.erreurs.filter(function (e) { return (e.statut === "corrigee" && !(e.retest && e.retest <= a)) || e.statut === "maitrisee"; });
      function groupe(titre, liste, vide) {
        return el("section", null, [el("h2", null, titre + " (" + liste.length + ")"), liste.length ? el("div", null, liste.map(carte)) : el("p", { class: "doux" }, vide)]);
      }
      zone.replaceChildren(
        groupe("À revoir aujourd'hui", dues, "Rien à revoir aujourd'hui."),
        groupe("À revoir plus tard", plusTard, "Aucune."),
        groupe("Corrigées", corrigees, "Pas encore d'erreur corrigée.")
      );
      $$(".methode-retenir, h3, .mini-exo", zone).forEach(rendreMaths);
    }
    afficher();

    // Ajout manuel
    var f = $("#ajout-erreur");
    if (f) {
      var selN = el("select", null, D.chapitres.map(function (c) {
        var g = el("optgroup", { label: c.nom });
        D.notions.filter(function (n) { return n.chap === c.id; }).forEach(function (n) { g.appendChild(el("option", { value: n.id }, n.nom)); });
        return g;
      }));
      var selT = selectTypes("");
      var src = el("input", { type: "text", placeholder: "ex. TD 2.2 Ex. 14, contrôle continu, copie…" });
      var note = el("textarea", { placeholder: "Ce que j'ai raté" }), meth = el("textarea", { placeholder: "Méthode ou formule à retenir" });
      var ok = el("button", { type: "button", class: "btn" }, "Ajouter");
      ok.onclick = function () {
        if (!selT.value) { toast("Choisis le type d'erreur.", "err"); return; }
        ajouterErreur({ notion: selN.value, source: src.value.trim() || "Ajout manuel", type: selT.value, note: note.value.trim(), methode: echapper(meth.value.trim()) });
        src.value = note.value = meth.value = "";
        afficher(); navigation();
        toast("Erreur ajoutée.");
      };
      f.replaceChildren(el("div", { class: "form-erreur" }, [
        el("label", null, ["Notion", selN]), el("label", null, ["Type d'erreur", selT]), el("label", null, ["Source", src]),
        el("label", null, ["Ce que j'ai raté", note]), el("label", null, ["À retenir", meth]), el("div", { class: "btns" }, [ok])
      ]));
    }
  }

  /* ---------- Tableau de bord ---------- */

  function etatChapitre(cid) {
    var blocs = tousBlocs().filter(function (b) { return !b.examen && b.chap.indexOf(cid) !== -1; });
    var faits = blocs.filter(function (b) { return E.blocs[b.id]; }).length;
    return !blocs.length ? "afaire" : faits === blocs.length ? "revise" : faits ? "encours" : "afaire";
  }
  function progressionMatiere(m) {
    var blocs = tousBlocs().filter(function (b) { return b.m === m && !b.seance.facultatif; });
    var tot = blocs.reduce(function (s, b) { return s + b.min; }, 0);
    var fait = blocs.filter(function (b) { return E.blocs[b.id]; }).reduce(function (s, b) { return s + b.min; }, 0);
    return { pct: tot ? Math.round(100 * fait / tot) : 0, fait: fait, tot: tot };
  }

  function initTableau() {
    var a = auj(), j = ecart(a, D.controles);
    // Le planning est sur cette page : une fois le diagnostic fait, le bloc « lire le planning » est considéré comme fait.
    if (E.diag && !E.blocs["s0-plan"]) { E.blocs["s0-plan"] = a; sauver(); }
    var compte = $("#compte");
    compte.replaceChildren(
      j > 0 ? el("span", { class: "grand" }, "J−" + j) : j === 0 ? el("span", { class: "grand" }, "Jour J") : el("span", { class: "grand" }, "Terminé"),
      el("span", null, j > 0 ? pluriel(j, "jour") + " avant les contrôles " + (D.titreControles || "") + " (" + D.controlesTexte + ")."
        : j === 0 ? "Contrôles aujourd'hui. Pas de nouvelle notion : relis seulement tes erreurs si tu as un moment. Bonne chance !"
        : "Les contrôles sont passés. Ta progression reste enregistrée."),
      el("span", { class: "doux petit-texte" }, "Aujourd'hui : " + dateLongue(a))
    );

    // Séance du jour (ou la prochaine)
    var S = D.seances.filter(function (s) { return s.date === a; })[0] || D.seances.filter(function (s) { return s.date > a; })[0];
    var zoneJour = $("#seance-jour");
    if (!S) zoneJour.replaceChildren(el("h2", null, "Séance du jour"), el("p", { class: "doux" }, "Aucune séance prévue."));
    else {
      var faits = S.blocs.filter(function (b) { return E.blocs[b.id]; }).length;
      var futur = S.date > a;
      var bouton = faits === S.blocs.length ? "Revoir la séance" : faits ? "Reprendre la séance" : "Commencer la séance";
      zoneJour.replaceChildren(
        el("h2", null, futur ? "Prochaine séance : " + dateLongue(S.date) : "Séance d'aujourd'hui"),
        el("p", null, [el("b", null, S.titre), " · ", el("span", { class: "puce info" }, duree(S.duree)), S.facultatif ? el("span", { class: "puce", style: "margin-left:6px" }, "facultative") : null]),
        el("p", { class: "doux petit-texte" }, S.resume),
        el("ul", { class: "liste-blocs" }, S.blocs.map(function (b) {
          return el("li", null, [el("span", { class: E.blocs[b.id] ? "fait" : "doux" }, E.blocs[b.id] ? "✓" : "○"), el("span", null, b.titre), el("span", { class: "min" }, b.min + " min")]);
        })),
        el("div", { class: "btns" }, [el("a", { class: "btn", href: S.page }, bouton)])
      );
      if (!E.diag && D.diagnostic !== false && S.id !== "s0") zoneJour.appendChild(el("p", { class: "bandeau" }, ["Facultatif : si tu as 20 minutes en plus un jour, le diagnostic adapte les exercices à ton niveau. ", el("a", { href: "diagnostic.html" }, "Faire le diagnostic")]));
    }
    // Séances passées non terminées
    var retard = D.seances.filter(function (s) { return s.date < a && !s.facultatif && s.blocs.some(function (b) { return !E.blocs[b.id]; }); });
    var zoneRetard = $("#retard");
    if (retard.length) {
      zoneRetard.hidden = false;
      zoneRetard.replaceChildren(el("b", null, "Blocs non faits les jours précédents : "),
        el("span", null, retard.map(function (s) { return s.titre + " (" + s.blocs.filter(function (b) { return !E.blocs[b.id]; }).map(function (b) { return b.titre; }).join(", ") + ")"; }).join(" ; ") + ". "),
        el("span", null, "Ne rajoute pas tout à la séance du jour : reprends au plus un bloc prioritaire (une notion fragile) pour rester sous 2 h."));
    }

    // Progression par matière
    $("#progression").replaceChildren.apply($("#progression"), (D.matieres || []).map(function (mat) {
      var m = mat.id;
      var p = progressionMatiere(m);
      var chaps = D.chapitres.filter(function (c) { return c.m === m; });
      var ns = D.notions.filter(function (n) { return chapitre(n.chap).m === m; });
      var g = { maitrise: 0, fragile: 0, nouveau: 0 };
      ns.forEach(function (n) { g[groupeNotion(statut(n.id))]++; });
      return el("div", { class: "carte" }, [
        el("h2", null, mat.nom),
        el("p", { class: "petit-texte" }, [el("b", null, p.pct + " %"), " du programme de révision fait (" + p.fait + " / " + p.tot + " min)"]),
        el("div", { class: "barre" }, [el("i", { style: "width:" + p.pct + "%" })]),
        el("div", { class: "chips" }, chaps.map(function (c) {
          var e = etatChapitre(c.id);
          return el("a", { class: "chip " + (e === "revise" ? "revise" : e === "encours" ? "encours" : ""), href: c.lien, title: e === "revise" ? "Révisé" : e === "encours" ? "En cours" : "À travailler" },
            (e === "revise" ? "✓ " : e === "encours" ? "◐ " : "") + c.nom);
        })),
        el("p", { class: "petit-texte" }, [el("span", { class: "puce ok" }, g.maitrise + " maîtrisées"), " ", el("span", { class: "puce ko" }, g.fragile + " à consolider"), " ", el("span", { class: "puce" }, g.nouveau + " pas travaillées")])
      ]);
    }));

    // Notions détaillées
    var cols = { maitrise: [], fragile: [], nouveau: [] };
    D.notions.forEach(function (n) { cols[groupeNotion(statut(n.id))].push(n); });
    function liste(l, vide) {
      if (!l.length) return el("p", { class: "doux petit-texte" }, vide);
      return el("details", null, [el("summary", null, "Voir la liste (" + l.length + ")"), el("ul", null, l.map(function (n) {
        var st = statut(n.id);
        return el("li", null, [n.nom + " ", el("span", { class: "doux" }, "(" + chapitre(n.chap).nom + ")"), st === "retester" || st === "confirmer" ? el("span", { class: "puce " + CLASSE_STATUT[st], style: "margin-left:4px" }, NOM_STATUT[st]) : null]);
      }))]);
    }
    $("#notions").replaceChildren(
      el("div", { class: "carte notions-col" }, [el("h4", null, "✓ Maîtrisées (" + cols.maitrise.length + ")"), liste(cols.maitrise, "Une notion devient maîtrisée après au moins deux réussites (exercice, rappel, examen).")]),
      el("div", { class: "carte notions-col" }, [el("h4", null, "⚠ À consolider (" + cols.fragile.length + ")"), liste(cols.fragile, "Aucune pour l'instant.")]),
      el("div", { class: "carte notions-col" }, [el("h4", null, "○ Pas encore travaillées (" + cols.nouveau.length + ")"), liste(cols.nouveau, "Toutes les notions ont été testées au moins une fois.")])
    );

    // Accès rapides
    var dues = erreursDues().length;
    var tent = D.examens.map(function (x) { var t = (E.examens[x.id] || {}).tentatives || []; return t.length ? x.titre + " : " + nombre(t[t.length - 1].total) + "/20" : null; }).filter(Boolean);
    $("#acces").replaceChildren.apply($("#acces"), [
      el("a", { class: "carte", href: "formules.html", style: "text-decoration:none;color:inherit" }, [el("h3", null, D.ficheTitre || "Toutes les formules"), el("p", { class: "doux petit-texte" }, D.ficheTexte || "Électronique et algèbre : chaque formule expliquée, avec un exemple et le piège à éviter.")]),
      D.diagnostic === false ? null : el("a", { class: "carte", href: "diagnostic.html", style: "text-decoration:none;color:inherit" }, [el("h3", null, "Diagnostic"), el("p", { class: "doux petit-texte" }, E.diag ? "Fait le " + dateCourte(E.diag.d) + "." : E.diagAncien ? "Questions mises à jour : à refaire (15 min)." : "15 min, conseillé avant de commencer.")]),
      el("a", { class: "carte", href: "examens.html", style: "text-decoration:none;color:inherit" }, [el("h3", null, "Examens blancs"), el("p", { class: "doux petit-texte" }, tent.length ? tent.join(" · ") : pluriel(D.examens.length, "sujet") + " : " + D.examens.map(function (x) { return x.titre; }).join(", ") + ".")]),
      el("a", { class: "carte", href: "erreurs.html", style: "text-decoration:none;color:inherit" }, [el("h3", null, "Mes erreurs à corriger"), el("p", { class: "doux petit-texte" }, E.erreurs.length ? pluriel(dues, "erreur à revoir", "erreurs à revoir") + " aujourd'hui · " + pluriel(E.erreurs.length, "erreur notée", "erreurs notées") + " au total." : "Les erreurs que tu enregistres apparaîtront ici.")])
    ].filter(Boolean));

    // Planning
    $("#planning").replaceChildren.apply($("#planning"), D.seances.map(function (s) {
      var f = s.blocs.filter(function (b) { return E.blocs[b.id]; }).length;
      var etat = f === s.blocs.length ? el("span", { class: "puce ok" }, "Faite") : f ? el("span", { class: "puce attention" }, f + "/" + s.blocs.length + " blocs")
        : s.date < a ? el("span", { class: "puce ko" }, "Pas faite") : s.date === a ? el("span", { class: "puce info" }, "Aujourd'hui") : el("span", { class: "puce" }, "À venir");
      return el("a", { class: "jour" + (s.date === a ? " aujourdhui" : s.date < a ? " passe" : ""), href: s.page }, [
        el("span", { class: "date" }, dateCourte(s.date)),
        el("span", { class: "titre" }, [s.titre + " ", el("span", { class: "doux" }, "· " + duree(s.duree) + (s.facultatif ? " · facultatif" : ""))]),
        etat,
        el("span", { class: "resume" }, s.resume)
      ]);
    }));

    // Sauvegarde : export / import / remise à zéro
    var sv = $("#sauvegarde");
    var fichier = el("input", { type: "file", accept: "application/json,.json", hidden: true });
    fichier.onchange = function () {
      var f = fichier.files[0];
      if (!f) return;
      var lecteur = new FileReader();
      lecteur.onload = function () {
        try {
          var s = JSON.parse(lecteur.result);
          if (!s || s.v !== 1 || !s.preuves) throw new Error("fichier non reconnu");
          if (!confirm("Remplacer ta progression actuelle par celle du fichier ?")) return;
          E = s; sauver(); location.reload();
        } catch (e) { toast("Import impossible : " + e.message, "err"); }
      };
      lecteur.readAsText(f);
    };
    sv.replaceChildren(
      el("p", { class: "doux petit-texte" }, stockageOK
        ? "Ta progression est enregistrée dans ce navigateur (sur cet ordinateur). Attention : ouvrir le site par un double-clic (file://) ou par http://localhost donne deux sauvegardes séparées ; ouvre-le toujours de la même façon. Exporte une copie pour changer d'appareil."
        : "Sauvegarde indisponible dans ce navigateur : exporte régulièrement ta progression."),
      el("div", { class: "btns" }, [
        el("button", { type: "button", class: "btn sec petit", onclick: function () {
          var blob = new Blob([JSON.stringify(E, null, 1)], { type: "application/json" });
          var lien = el("a", { href: URL.createObjectURL(blob), download: "progression-prepa-" + auj() + ".json" });
          document.body.appendChild(lien); lien.click(); lien.remove();
        } }, "Exporter ma progression"),
        el("button", { type: "button", class: "btn sec petit", onclick: function () { fichier.click(); } }, "Importer"),
        el("button", { type: "button", class: "btn sec petit", onclick: function () {
          if (!confirm("Tout effacer (diagnostic, séances, examens, erreurs) ? Cette action est définitive.")) return;
          E = etatVide(); sauver(); location.reload();
        } }, "Tout remettre à zéro"),
        fichier
      ])
    );
  }

  /* ---------- Séance finale : erreurs du moment ---------- */

  function initFinale() {
    var z = $("#finale-erreurs");
    if (!z) return;
    var l = E.erreurs.filter(function (e) { return e.statut !== "maitrisee"; });
    z.replaceChildren(l.length
      ? el("ul", null, l.map(function (e) {
        var n = notion(e.notion);
        return el("li", { html: "<b>" + echapper(n ? n.nom : "") + "</b> — " + echapper(nomType(e.type)) + (e.methode ? " : " + e.methode : "") });
      }))
      : el("p", { class: "doux" }, "Aucune erreur en attente : relis seulement les formules flash ci-dessous."));
    rendreMaths(z);
  }

  /* ---------- Lancement ---------- */

  navigation();
  try {
    if (PAGE === "tableau") initTableau();
    else if (PAGE === "seance") { initSeance(); initFinale(); }
    else if (PAGE === "diagnostic") initDiagnostic();
    else if (PAGE === "examen") initExamen();
    else if (PAGE === "examens") initExamens();
    else if (PAGE === "erreurs") initErreurs();
  } catch (e) {
    var z = $("main") || document.body;
    z.insertBefore(el("div", { class: "bandeau erreur" }, "Une erreur empêche l'affichage complet de cette page : " + e.message + ". Recharge la page ; si le problème persiste, exporte ta progression depuis le tableau de bord."), z.firstChild);
    if (window.console) console.error(e);
  }

  // Les ancres (#exercice) sont visées après la mise en page et le rendu des formules.
  if (location.hash.length > 1) {
    setTimeout(function () {
      var cible = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (cible && !cible.hidden) cible.scrollIntoView();
    }, 900);
  }

  window.PREPA = { etat: function () { return E; }, statut: statut, evaluer: evaluerExpression, juste: reponseJuste };
})();
