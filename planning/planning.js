/* Page « Mon planning de révision » : aujourd'hui, examens, jours à venir.
   Les cases cochées sont enregistrées dans window.Cours (clé cours-site-v1, champ « planning »). */
(function () {
  "use strict";
  var P = window.PLANNING, C = window.Cours, E = C.el, ico = C.icone;
  var NOMS = { algebre: "Algèbre", analyse: "Analyse", electricite: "Électricité", physique: "Physique", python: "Python" };
  var ICONES = { algebre: "m-algebre", analyse: "m-analyse", electricite: "m-electricite", physique: "m-physique", python: "m-algorithmique" };
  function couleur(m) { return "var(--m-" + m + ")"; }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  var param = new URLSearchParams(location.search).get("jour");
  var AUJ = param || iso(new Date());
  function dateLongue(s) { return new Date(s + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); }
  function ecart(a, b) { return Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5); }
  function duree(min) { var h = Math.floor(min / 60), m = min % 60; return h ? h + " h" + (m ? " " + String(m).padStart(2, "0") : "") : m + " min"; }
  function lien(l) { return !l ? null : /^https?:/.test(l) ? l : "../" + l; }
  function etat() { var e = C.lire(); e.planning = e.planning || {}; return e; }
  function fait(id) { return !!(etat().planning[id]); }
  function basculer(id, v) { var e = etat(); if (v) e.planning[id] = 1; else delete e.planning[id]; C.sauver(e); }

  /* Icônes de la barre */
  var rp = document.querySelector(".rp-ico"); if (rp) rp.replaceWith(ico("loupe"));
  var rm = document.querySelector(".recherche-mobile"); if (rm) rm.appendChild(ico("loupe"));
  var rg = document.querySelector('.haut-droite [data-action="reglages"]'); if (rg) rg.appendChild(ico("reglages"));
  var fil = document.getElementById("fil-accueil"); if (fil) fil.prepend(ico("retour"));

  function tache(j, ci, ii, x, grand) {
    var id = j.date + "-" + ci + "-" + ii;
    var cb = E("input", { type: "checkbox", "aria-label": "Fait : " + x.t });
    cb.checked = fait(id);
    var li = E("li", { class: "pl-tache" + (cb.checked ? " faite" : ""), style: { "--c": couleur(x.m) } }, [
      E("label", { class: "pl-coche" }, [cb, E("span", { class: "pl-case", "aria-hidden": "true" }, ico("check"))]),
      E("span", { class: "pl-mat" }, [E("i"), NOMS[x.m] || x.m]),
      E("span", { class: "pl-texte" }, x.t),
      E("span", { class: "pl-min" }, x.min + " min"),
      x.lien ? E("a", { class: "pl-ouvrir", href: lien(x.lien), target: /^https?:/.test(x.lien) ? "_blank" : null, rel: /^https?:/.test(x.lien) ? "noopener" : null, "aria-label": "Ouvrir" }, [grand ? "Ouvrir" : null, ico("fleche")]) : null
    ].filter(Boolean));
    cb.addEventListener("change", function () {
      basculer(id, cb.checked); li.classList.toggle("faite", cb.checked);
      majProgression(j);
      if (cb.checked && grand) C.toast("Bien joué !");
    });
    return li;
  }
  var barres = {};
  function majProgression(j) {
    var n = 0, f = 0;
    j.creneaux.forEach(function (cr, ci) { cr.items.forEach(function (x, ii) { n++; if (fait(j.date + "-" + ci + "-" + ii)) f++; }); });
    (barres[j.date] || []).forEach(function (b) { b.style.setProperty("--p", (n ? Math.round(100 * f / n) : 0) + "%"); });
    return [f, n];
  }
  function barre(j) {
    var b = E("div", { class: "progression" }, E("i"));
    (barres[j.date] = barres[j.date] || []).push(b.firstChild);
    return b;
  }
  function badges(j) {
    var l = [];
    if (j.evts.length) j.evts.forEach(function (e) { l.push(E("span", { class: "pastille " + (/^(CE|DE)/.test(e) ? "erreur" : "attention") }, e)); });
    if (j.off) l.push(E("span", { class: "pastille" }, "Repos"));
    else if (j.leger && j.creneaux.some(function (c) { return /Soir/.test(c.quand); })) l.push(E("span", { class: "pastille" }, [ico("eclair"), "Soir de salle : léger"]));
    return l;
  }
  function creneaux(j, grand) {
    return j.creneaux.map(function (cr, ci) {
      return E("div", { class: "pl-creneau" }, [
        E("p", { class: "pl-quand" }, [ico(/Soir/.test(cr.quand) ? "lune" : /Matin/.test(cr.quand) ? "soleil" : "horloge"), cr.quand]),
        E("ul", { class: "pl-taches" }, cr.items.map(function (x, ii) { return tache(j, ci, ii, x, grand); }))
      ]);
    });
  }

  /* Examens */
  var ex = document.getElementById("examens");
  P.examens.forEach(function (x) {
    var n = ecart(AUJ, x.date);
    if (n < 0) return;
    ex.appendChild(E("div", { class: "pl-examen", style: { "--c": couleur(x.m) } }, [
      E("b", null, n === 0 ? "Aujourd'hui" : "J−" + n),
      E("span", null, [x.t, E("small", null, dateLongue(x.date) + (x.h ? " · " + x.h.replace(":", "h") : ""))])
    ]));
  });

  /* Aujourd'hui (ou la prochaine journée de travail) */
  var zone = document.getElementById("aujourdhui");
  var auj = P.jours.filter(function (j) { return j.date === AUJ; })[0];
  var cible = auj && (auj.creneaux.length || auj.evts.length) ? auj : P.jours.filter(function (j) { return j.date > AUJ && j.creneaux.length; })[0];
  if (cible) {
    var estAuj = cible.date === AUJ;
    var tete = E("div", { class: "pl-aj-tete" }, [
      E("div", null, [E("p", { class: "etiquette" }, [E("span", { class: "point" }), estAuj ? "Aujourd'hui" : "Prochaine séance"]), E("h2", null, dateLongue(cible.date).replace(/^./, function (c) { return c.toUpperCase(); }))]),
      cible.total ? E("span", { class: "pl-total" }, [ico("horloge"), duree(cible.total)]) : null
    ]);
    zone.replaceChildren.apply(zone, [tete, E("div", { class: "pl-badges" }, badges(cible)), cible.note ? E("p", { class: "pl-note" }, cible.note) : null]
      .concat(creneaux(cible, true)).concat([cible.total ? barre(cible) : null]).filter(Boolean));
    majProgression(cible);
  } else zone.replaceChildren(E("p", { class: "pl-note" }, "Le planning est terminé : bravo pour tous ces contrôles !"));

  /* Légende */
  document.getElementById("legende").replaceChildren.apply(document.getElementById("legende"), Object.keys(NOMS).map(function (m) {
    return E("span", { style: { "--c": couleur(m) } }, [E("i"), NOMS[m]]);
  }));

  /* Jour par jour, groupé par semaine */
  var semaines = document.getElementById("semaines");
  var groupes = [], cour = null;
  P.jours.forEach(function (j) {
    var d = new Date(j.date + "T12:00"), lundi = new Date(d); lundi.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    var k = iso(lundi);
    if (!cour || cour.k !== k) { cour = { k: k, jours: [] }; groupes.push(cour); }
    cour.jours.push(j);
  });
  var aPasse = false, totalMin = 0, totalJ = 0;
  groupes.forEach(function (g) {
    var passe = g.jours.every(function (j) { return j.date < AUJ; });
    if (passe) aPasse = true;
    var sec = E("section", { class: "pl-semaine" + (passe ? " passe" : "") }, [
      E("h3", null, "Semaine du " + new Date(g.k + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }))
    ]);
    g.jours.forEach(function (j) {
      totalMin += j.total; if (j.creneaux.length) totalJ++;
      var classe = "pl-jour" + (j.date === AUJ ? " aujourdhui" : "") + (j.date < AUJ ? " fini" : "") + (j.off ? " repos" : "") + (j.evts.some(function (e) { return /^(CE|DE)/.test(e); }) ? " examen" : "");
      sec.appendChild(E("article", { class: classe, id: "j-" + j.date }, [
        E("div", { class: "pl-jour-date" }, [
          E("b", null, new Date(j.date + "T12:00").toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "")),
          E("span", null, new Date(j.date + "T12:00").getDate()),
          j.total ? E("small", null, duree(j.total)) : null
        ]),
        E("div", { class: "pl-jour-corps" }, [E("div", { class: "pl-badges" }, badges(j)), j.note && !j.off ? E("p", { class: "pl-note" }, j.note) : null]
          .concat(creneaux(j, false)).concat(j.total ? [barre(j)] : []).filter(Boolean))
      ]));
      majProgression(j);
    });
    semaines.appendChild(sec);
  });
  document.getElementById("pl-stats").textContent = totalJ + " jours de travail · " + duree(totalMin) + " en tout";
  var btn = document.getElementById("voir-passe");
  if (aPasse) {
    btn.hidden = false;
    btn.addEventListener("click", function () { document.body.classList.toggle("voir-passe"); btn.textContent = document.body.classList.contains("voir-passe") ? "Masquer les jours passés" : "Afficher les jours passés"; });
  }
  var hautBarre = document.querySelector(".haut");
  addEventListener("scroll", function () { hautBarre.classList.toggle("ombre", scrollY > 8); }, { passive: true });
})();
