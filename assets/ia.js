/* Mes cours — assistant « Demander à l'IA ».
   Chargé par core.js sur chaque page, une fois le contenu en place.
   1. Ajoute un bouton « Demander à l'IA » dans les corrections, réponses, exemples et fiches,
      et une petite bulle quand on surligne un passage du cours.
   2. Sans clé API : ouvre Claude (ou ChatGPT) avec la question déjà rédigée (et la copie).
   3. Avec une clé API (Réglages → Assistant IA) : la réponse s'affiche ici, en direct,
      et on peut poser des questions de suivi. La clé reste dans ce navigateur
      (localStorage « cours-ia-v1 ») et n'est envoyée qu'à api.anthropic.com. */
(function () {
  "use strict";
  var C = window.Cours;
  if (!C || window.CoursIA) return;
  var el = C.el, icone = C.icone;

  var CLE = "cours-ia-v1";
  var SDK = "https://esm.sh/@anthropic-ai/sdk@1.13.0";
  var KATEX = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  var MODELES = [
    { id: "claude-opus-5-5", nom: "Opus 5.5", info: "Le plus fiable (par défaut). Quelques centimes par réponse." },
    { id: "claude-sonnet-5-5", nom: "Sonnet 5.5", info: "Plus rapide, environ 2 fois moins cher qu'Opus." },
    { id: "claude-haiku-5-5", nom: "Haiku 5.5", info: "Très rapide, environ 40 fois moins cher, mais moins sûr sur les calculs." }
  ];
  var SUGGESTIONS = [
    ["Réexplique plus simplement", "Je ne comprends pas la correction : réexplique-la plus simplement, étape par étape."],
    ["Pourquoi cette étape ?", "Pourquoi on fait cette étape : "],
    ["Un autre exemple chiffré", "Montre-moi un autre exemple avec des nombres simples."],
    ["Un exercice du même type", "Donne-moi un exercice du même type, avec sa correction détaillée."]
  ];
  var DEFAUT = "Je ne comprends pas ce passage : explique-le-moi plus simplement, étape par étape.";
  var SYSTEME = [
    "Tu es un répétiteur bienveillant pour un étudiant de première année d'école d'ingénieurs (Efrei, Paris) qui révise seul sur son site de cours.",
    "Il te montre un passage de son cours (énoncé, correction, exemple, question ou fiche) et te dit ce qu'il ne comprend pas.",
    "",
    "Comment répondre :",
    "- En français, en le tutoyant, avec des phrases courtes et simples.",
    "- Commence directement par l'explication, sans reformuler la question ni le féliciter.",
    "- Rappelle d'abord en une ou deux lignes la notion de cours utile, puis applique-la.",
    "- Utilise des nombres concrets : refais le raisonnement étape par étape avec des valeurs simples, en écrivant chaque calcul intermédiaire.",
    "- Garde exactement les notations du passage (mêmes lettres, même pseudo-code ou même Python).",
    "- Vérifie chaque résultat numérique avant de l'écrire. Si le passage contient une erreur, dis-le clairement et explique pourquoi.",
    "- Reste court (environ 150 à 300 mots) sauf si on te demande un exercice ou plus de détails.",
    "- Si on te demande un exercice similaire : donne l'énoncé, puis une ligne « Correction », puis la correction détaillée.",
    "- Mise en forme : Markdown simple (gras, listes numérotées pour les étapes, blocs ```python ou ``` pour le code).",
    "- Écris les maths en LaTeX entre \\( … \\) dans le texte ou \\[ … \\] sur une ligne à part, jamais avec des $."
  ].join("\n");
  var CONSIGNE_EXTERNE = "Explique-moi simplement, en français, étape par étape, avec des nombres concrets et les mêmes notations que mon cours. Vérifie chaque calcul.";

  /* ---------- Configuration (clé, modèle, site externe) ---------- */
  function conf() { try { return JSON.parse(localStorage.getItem(CLE) || "{}") || {}; } catch (e) { return {}; } }
  function majConf(o) {
    var c = conf();
    Object.keys(o).forEach(function (k) { if (o[k] == null || o[k] === "") delete c[k]; else c[k] = o[k]; });
    try { localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) { /* stockage indisponible */ }
  }
  function modele() { var m = conf().modele; return MODELES.some(function (x) { return x.id === m; }) ? m : MODELES[0].id; }

  /* ---------- Texte d'un bloc (formules KaTeX remises en LaTeX, code gardé tel quel) ---------- */
  var BLOCS = /^(P|DIV|LI|UL|OL|H[1-6]|TABLE|TR|SECTION|ARTICLE|FIGURE|FIGCAPTION|BLOCKQUOTE|DETAILS|SUMMARY|DL|DT|DD|ASIDE|HEADER)$/;
  var IGNORER = "button, .ia-demander, .auto-eval, .exo-actions, .exo-outils, .exo-eval, .exo-indice, .exo-etat, .exo-suivi, .ma-reponse > summary, .form-erreur, .ajout-err, script, style, noscript, svg, .ia-bulle";
  function texte(noeud) {
    var out = [], codes = [];
    (function marcher(n) {
      if (n.nodeType === 3) { out.push(n.nodeValue); return; }
      if (n.nodeType !== 1 && n.nodeType !== 11) return;
      if (n.nodeType === 1) {
        if (n.matches(IGNORER)) return;
        if (n.classList.contains("katex")) {
          var a = n.querySelector('annotation[encoding="application/x-tex"]');
          var tex = (a ? a.textContent : n.textContent).trim();
          var seul = n.parentElement && n.parentElement.classList.contains("katex-display");
          out.push(seul ? "\n\\[ " + tex + " \\]\n" : "\\(" + tex + "\\)");
          return;
        }
        var tag = n.tagName;
        if (tag === "PRE") {
          var lang = n.classList.contains("python") ? "python" : "";
          codes.push((n.classList.contains("sortie") ? "Affichage :\n" : "") + "```" + lang + "\n" + n.textContent.replace(/\s+$/, "") + "\n```");
          out.push("\n\u0000" + (codes.length - 1) + "\u0000\n");
          return;
        }
        if (tag === "TEXTAREA") { if (n.value.trim()) out.push("\n[Ma réponse : " + n.value.trim() + "]\n"); return; }
        if (tag === "INPUT") {
          if (n.type === "radio" || n.type === "checkbox") out.push(n.checked ? "[x] " : "[ ] ");
          else if (n.value) out.push("[ma réponse : " + n.value + "]");
          return;
        }
        if (tag === "BR") { out.push("\n"); return; }
        if (tag === "IMG") { if (n.alt) out.push("[Image : " + n.alt + "]"); return; }
        if (tag === "FIGURE" && n.classList.contains("graphe")) {
          var leg = n.querySelector("figcaption");
          out.push("\n[Graphique des courbes : " + (n.dataset.f || "?") + (leg ? " — " + leg.textContent.trim() : "") + "]\n");
          return;
        }
        if (tag === "TD" || tag === "TH") out.push(" | ");
      }
      var bloc = n.nodeType === 1 && BLOCS.test(n.tagName);
      if (bloc) out.push(n.tagName === "LI" ? "\n- " : "\n");
      for (var c = n.firstChild; c; c = c.nextSibling) marcher(c);
      if (bloc) out.push("\n");
      /* Séparateurs que la mise en page affiche mais que le texte n'a pas */
      else if (n.nodeType === 1 && n.matches(".exo-num, .exo-titre, .tag, .etiquettes > *")) out.push(" · ");
      else if (n.nodeType === 1 && n.matches(".etapes > li > b:first-child:not(.lbl-court)")) out.push(" : ");
    })(noeud);
    return out.join("").replace(/[ \t\u00a0]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim()
      .replace(/\u0000(\d+)\u0000/g, function (_, i) { return codes[i]; });
  }
  function couper(t, max) { return t.length > max ? t.slice(0, max) + "\n[… passage coupé, trop long]" : t; }
  function court(t, max) { t = t.replace(/\s+/g, " ").trim(); return t.length > max ? t.slice(0, max - 1) + "…" : t; }

  /* ---------- D'où vient la question (page, partie) ---------- */
  function precedent(n, sel) {
    var tous = document.querySelectorAll(sel), res = null;
    for (var i = 0; i < tous.length; i++) {
      if (tous[i].compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING) res = tous[i]; else break;
    }
    return res;
  }
  function origine(noeud) {
    var h1 = document.querySelector("h1"), h2 = noeud ? precedent(noeud, "main h2") : null;
    return { page: h1 ? court(h1.textContent, 120) : document.title, partie: h2 ? court(h2.textContent, 120) : "" };
  }
  function depuisBloc(bloc, type) {
    var titre;
    var num = bloc.querySelector(".exo-num"), ti = bloc.querySelector(".exo-titre");
    if (num || ti) titre = [num && num.textContent, ti && ti.textContent].filter(Boolean).join(" — ");
    else { var t = bloc.querySelector(":scope > summary, h3, h4, .q-tete, .q"); titre = t ? texte(t) : ""; }
    return { type: type, titre: court(titre || type, 90), texte: couper(texte(bloc), 8000), noeud: bloc };
  }
  function elDe(n) { return n && (n.nodeType === 1 ? n : n.parentElement); }
  function depuisSelection(r) {
    r = r.cloneRange();
    var k1 = elDe(r.startContainer).closest(".katex"), k2 = elDe(r.endContainer).closest(".katex");
    if (k1) r.setStartBefore(k1);
    if (k2) r.setEndAfter(k2);
    var passage = texte(r.cloneContents());
    var bloc = elDe(r.commonAncestorContainer).closest("details.exo, .exo-p, .rappel-q, .ex-q, .exemple, .fiche, .bloc, section, article");
    var autour = bloc ? texte(bloc) : "";
    return { type: "passage surligné", titre: "« " + court(passage.replace(/\\[()[\]]/g, ""), 70) + " »", texte: couper(passage, 4000),
      autour: autour && autour !== passage ? couper(autour, 3000) : "", noeud: bloc || elDe(r.commonAncestorContainer) };
  }
  function premierMessage(src, q) {
    var o = origine(src.noeud);
    var l = ["Je révise : « " + o.page + " »" + (o.partie ? ", partie « " + o.partie + " »" : "") + ".", "",
      "Voici le passage de mon cours (" + src.type + ") :", '"""', src.texte, '"""'];
    if (src.autour) l.push("", "Le bloc autour, pour le contexte :", '"""', src.autour, '"""');
    l.push("", "Ma question : " + q);
    return l.join("\n");
  }

  /* ---------- Rendu Markdown très simple (+ formules) ---------- */
  function echapper(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function markdown(src) {
    var morceaux = [];
    function garder(h) { morceaux.push(h); return "\u0000" + (morceaux.length - 1) + "\u0000"; }
    src = String(src).replace(/\u0000/g, "");
    src = src.replace(/```([\w+-]*)[^\n]*\n?([\s\S]*?)(?:```|$)/g, function (_, lang, code) {
      return "\n" + garder("<pre" + (lang ? ' class="' + echapper(lang) + '"' : "") + "><code>" + echapper(code.replace(/\n$/, "")) + "</code></pre>") + "\n";
    });
    src = src.replace(/`([^`\n]+)`/g, function (_, c) { return garder("<code>" + echapper(c) + "</code>"); });
    src = src.replace(/\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$/g, function (m) { return garder(echapper(m)); });
    function enLigne(t) {
      return echapper(t).replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*\w])\*([^*\n]+?)\*(?![*\w])/g, "$1<em>$2</em>");
    }
    var html = [], para = [], liste = null, tableau = [];
    function finPara() { if (para.length) { html.push("<p>" + para.map(enLigne).join("<br>") + "</p>"); para = []; } }
    function finListe() {
      if (!liste) return;
      html.push("<" + liste.tag + (liste.debut > 1 ? ' start="' + liste.debut + '"' : "") + ">" +
        liste.items.map(function (i) { return "<li>" + enLigne(i) + "</li>"; }).join("") + "</" + liste.tag + ">");
      liste = null;
    }
    function finTableau() {
      if (!tableau.length) return;
      var lignes = tableau.filter(function (l) { return !/^\|?[\s:|-]+\|?$/.test(l); }).map(function (l) {
        return l.replace(/^\||\|$/g, "").split("|").map(function (c) { return enLigne(c.trim()); });
      });
      html.push('<div class="ia-tableau"><table>' + lignes.map(function (cs, i) {
        var t = i === 0 ? "th" : "td";
        return "<tr>" + cs.map(function (c) { return "<" + t + ">" + c + "</" + t + ">"; }).join("") + "</tr>";
      }).join("") + "</table></div>");
      tableau = [];
    }
    function finTout() { finPara(); finListe(); finTableau(); }
    src.split("\n").forEach(function (l) {
      var m;
      if (/^\s*$/.test(l)) { finTout(); return; }
      if (/^\s*\|.*\|\s*$/.test(l)) { finPara(); finListe(); tableau.push(l.trim()); return; }
      finTableau();
      if (/^\u0000\d+\u0000$/.test(l.trim()) && /^<pre/.test(morceaux[+l.trim().slice(1, -1)])) { finTout(); html.push(l.trim()); return; }
      if ((m = l.match(/^\s*#{1,6}\s+(.*)$/))) { finTout(); html.push("<h4>" + enLigne(m[1]) + "</h4>"); return; }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { finTout(); html.push("<hr>"); return; }
      if ((m = l.match(/^\s*[-*•]\s+(.*)$/))) {
        finPara(); if (!liste || liste.tag !== "ul") { finListe(); liste = { tag: "ul", items: [] }; }
        liste.items.push(m[1]); return;
      }
      if ((m = l.match(/^\s*(\d+)[.)]\s+(.*)$/))) {
        finPara(); if (!liste || liste.tag !== "ol") { finListe(); liste = { tag: "ol", items: [], debut: +m[1] }; }
        liste.items.push(m[2]); return;
      }
      if ((m = l.match(/^\s*>\s?(.*)$/))) { finTout(); html.push("<blockquote>" + enLigne(m[1]) + "</blockquote>"); return; }
      if (liste && /^\s{2,}\S/.test(l)) { liste.items[liste.items.length - 1] += " " + l.trim(); return; }
      finListe(); para.push(l);
    });
    finTout();
    return html.join("").replace(/\u0000(\d+)\u0000/g, function (_, i) { return morceaux[i]; });
  }
  var OPTIONS_KATEX = {
    delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "$$", right: "$$", display: true }, { left: "\\(", right: "\\)", display: false }],
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"], throwOnError: false,
    macros: { "\\R": "\\mathbb{R}", "\\N": "\\mathbb{N}", "\\Z": "\\mathbb{Z}", "\\Q": "\\mathbb{Q}", "\\C": "\\mathbb{C}", "\\K": "\\mathbb{K}",
      "\\e": "\\mathrm{e}", "\\i": "\\mathrm{i}", "\\j": "\\mathrm{j}", "\\d": "\\mathrm{d}" }
  };
  var katexPret = null;
  function katex() {
    if (window.renderMathInElement) return Promise.resolve();
    if (katexPret) return katexPret;
    katexPret = new Promise(function (ok, ko) {
      if (!document.querySelector('link[href*="katex"]')) document.head.appendChild(el("link", { rel: "stylesheet", href: KATEX + "katex.min.css" }));
      function charger(src, suite) { var s = document.createElement("script"); s.src = src; s.onload = suite; s.onerror = ko; document.head.appendChild(s); }
      function attendre(n) { if (window.renderMathInElement) ok(); else if (n > 0) setTimeout(function () { attendre(n - 1); }, 100); else ko(); }
      if (document.querySelector('script[src*="katex"]')) attendre(60);
      else charger(KATEX + "katex.min.js", function () { charger(KATEX + "contrib/auto-render.min.js", ok); });
    });
    return katexPret;
  }
  function rendre(zone, md) {
    zone.innerHTML = markdown(md);
    if (/\\\(|\\\[|\$\$/.test(md)) katex().then(function () { try { window.renderMathInElement(zone, OPTIONS_KATEX); } catch (e) { /* formule laissée en texte */ } }, function () {});
  }

  /* ---------- Copier / ouvrir dans Claude ou ChatGPT ---------- */
  function copier(t) {
    function ancien() {
      var ta = el("textarea", { style: { position: "fixed", top: "0", left: "0", opacity: "0" } });
      ta.value = t; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) { /* sans effet */ }
      ta.remove();
    }
    try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(t).catch(ancien); return; } } catch (e) { /* repli */ }
    ancien();
  }
  function ouvrirExterne(site, t) {
    copier(t);
    var base = site === "chatgpt" ? "https://chatgpt.com/" : "https://claude.ai/new";
    var q = encodeURIComponent(t);
    window.open(q.length < 7500 ? base + "?q=" + q : base, "_blank", "noopener");
    C.toast(q.length < 7500 ? "Question copiée aussi : si elle n'apparaît pas, colle-la (⌘ V)." : "Question copiée : colle-la dans la conversation (⌘ V).", { duree: 5000 });
  }

  /* ---------- Appel direct à l'API (SDK officiel, en streaming) ---------- */
  var sdk = null;
  function chargerSdk() {
    if (!sdk) sdk = import(SDK).then(function (m) { return m.default || m.Anthropic; }, function (e) { sdk = null; throw e; });
    return sdk;
  }
  function messageErreur(e, A) {
    if (!A) return "Impossible de charger le module de l'IA. Vérifie ta connexion Internet.";
    if (e instanceof A.AuthenticationError) return "Clé API refusée. Vérifie-la dans Réglages → Assistant IA.";
    if (e instanceof A.PermissionDeniedError) return "Cette clé n'a pas accès à ce modèle. Choisis-en un autre dans Réglages → Assistant IA.";
    if (e instanceof A.NotFoundError) return "Modèle introuvable. Choisis-en un autre dans Réglages → Assistant IA.";
    if (e instanceof A.RateLimitError) return "Trop de demandes d'un coup. Réessaie dans une minute.";
    if (e instanceof A.APIConnectionError) return "Pas de connexion avec l'API. Vérifie ta connexion Internet.";
    if (e instanceof A.APIError) {
      if (e.status === 402 || e.type === "billing_error") return "Crédit API épuisé. Recharge ton compte sur console.anthropic.com.";
      if (e.status >= 500) return "Les serveurs de Claude sont surchargés. Réessaie dans un instant.";
      return "Erreur de l'API (" + (e.status || "?") + ") : " + (e.message || "inconnue");
    }
    return "Erreur : " + ((e && e.message) || e);
  }
  /* Blocs à renvoyer au tour suivant : tels quels, sauf la réflexion d'un modèle qui a passé le relais. */
  function aRenvoyer(contenu) {
    var bord = -1;
    contenu.forEach(function (b, i) { if (b.type === "fallback") bord = i; });
    return contenu.filter(function (b, i) { return i > bord || !/^(thinking|redacted_thinking|tool_use|server_tool_use)$/.test(b.type); });
  }

  /* ---------- Fenêtre « Demander à l'IA » ---------- */
  function ouvrir(src) {
    var cfg = conf(), avecCle = !!cfg.cle, externe = cfg.externe === "chatgpt" ? "chatgpt" : "claude";
    var historique = [], occupe = false;
    var fil = el("div", { class: "ia-fil", "aria-live": "polite" });
    var champ = el("textarea", { class: "ia-champ", rows: "2", "aria-label": "Ta question",
      placeholder: "Qu'est-ce que tu ne comprends pas ? Ex. : « pourquoi on divise par 2 à l'étape 3 ? »" });
    var puces = el("div", { class: "ia-puces" }, SUGGESTIONS.map(function (s) {
      return el("button", { type: "button", class: "ia-puce", onclick: function () { champ.value = s[1]; champ.focus(); champ.setSelectionRange(s[1].length, s[1].length); } }, s[0]);
    }));
    var apercu = el("details", { class: "ia-apercu" }, [
      el("summary", null, [el("span", { class: "ia-sujet" }, src.titre), el("span", { class: "ia-voir" }, "voir le texte envoyé")]),
      el("pre", null, src.texte + (src.autour ? "\n\n— Bloc autour —\n" + src.autour : ""))
    ]);
    function question() { return champ.value.trim() || DEFAUT; }
    function versExterne(site) {
      var q = question();
      var debut = historique.length ? "" : CONSIGNE_EXTERNE + "\n\n";
      ouvrirExterne(site, debut + premierMessage(src, q));
    }
    var bEnvoyer = el("button", { type: "button", class: "bouton" }, [icone("fleche"), "Envoyer"]);
    var bClaude = el("button", { type: "button", class: "bouton" + (avecCle ? " secondaire" : "") }, "Ouvrir dans Claude");
    var bGpt = el("button", { type: "button", class: "bouton " + (avecCle ? "fantome" : "secondaire") }, "ChatGPT");
    var bCopier = el("button", { type: "button", class: "bouton fantome" }, "Copier");
    bClaude.addEventListener("click", function () { versExterne("claude"); });
    bGpt.addEventListener("click", function () { versExterne("chatgpt"); });
    bCopier.addEventListener("click", function () { copier(CONSIGNE_EXTERNE + "\n\n" + premierMessage(src, question())); C.toast("Question copiée."); });
    var actions = el("div", { class: "ia-actions" }, avecCle ? [bEnvoyer, bClaude, bGpt]
      : externe === "chatgpt" ? [bGpt, bClaude, bCopier] : [bClaude, bGpt, bCopier]);
    if (!avecCle && externe === "chatgpt") { bGpt.className = "bouton"; bClaude.className = "bouton secondaire"; }
    var note = avecCle
      ? el("p", { class: "ia-note" }, ["Réponse ici avec " + MODELES.filter(function (m) { return m.id === modele(); })[0].nom + " · ⌘ ↵ pour envoyer · ",
        el("button", { type: "button", class: "ia-lien", onclick: reglages }, "réglages")])
      : el("p", { class: "ia-note" }, ["Claude s'ouvre avec ta question et le passage du cours déjà écrits (copiés aussi). Pour avoir la réponse directement ici : ",
        el("button", { type: "button", class: "ia-lien", onclick: reglages }, "ajouter une clé API"), "."]);
    var saisie = el("div", { class: "ia-saisie" }, [puces, champ, actions, note]);
    var defile = el("div", { class: "ia-defile" }, [apercu, fil]);
    var corps = el("div", { class: "fenetre-corps ia-corps" }, [defile, saisie]);
    var fen = C.fenetre("Demander à l'IA", corps);
    fen.classList.add("ia-fenetre");
    setTimeout(function () { champ.focus(); }, 30);

    champ.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (avecCle) envoyer(); else versExterne(externe); }
    });
    bEnvoyer.addEventListener("click", envoyer);

    function defiler() { defile.scrollTop = defile.scrollHeight; }
    async function envoyer() {
      if (occupe) return;
      var q = question(), A = null;
      historique.push({ role: "user", content: historique.length ? q : premierMessage(src, q) });
      champ.value = "";
      puces.hidden = true;
      saisie.classList.add("ia-suite");
      var rep = el("div", { class: "ia-rep" }, el("p", { class: "ia-attente" }, [el("span", { class: "ia-points" }), "L'IA réfléchit…"]));
      fil.append(el("div", { class: "ia-q" }, q), rep);
      occupe = true; bEnvoyer.disabled = true; defiler();
      var txt = "", relais = false, minuteur = null;
      function afficher() { minuteur = null; rendre(rep, txt); defiler(); }
      try {
        A = await chargerSdk();
        var client = new A({ apiKey: conf().cle, dangerouslyAllowBrowser: true });
        var m = modele();
        var params = { model: m, max_tokens: 64000, system: SYSTEME, messages: historique,
          output_config: { effort: "medium" }, cache_control: { type: "ephemeral" } };
        if (m !== "claude-haiku-5-5") { params.betas = ["server-side-fallback-2026-07-01"]; params.fallbacks = "default"; }
        var flux = client.beta.messages.stream(params);
        for await (var ev of flux) {
          if (!fen.isConnected) { flux.abort(); return; }
          if (ev.type === "content_block_start" && ev.content_block.type === "fallback") relais = true;
          else if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
            txt += ev.delta.text;
            if (!minuteur) minuteur = setTimeout(afficher, 90);
          }
        }
        var fin = await flux.finalMessage();
        clearTimeout(minuteur);
        if (fin.stop_reason === "refusal") {
          historique.pop(); champ.value = q;
          rep.replaceChildren(el("p", { class: "ia-erreur" }, "L'IA a refusé de répondre à cette demande. Reformule ta question."));
          return;
        }
        historique.push({ role: "assistant", content: aRenvoyer(fin.content) });
        rendre(rep, txt || "(réponse vide)");
        if (fin.stop_reason === "max_tokens") rep.appendChild(el("p", { class: "ia-petit" }, "(Réponse coupée car trop longue.)"));
        if (relais) rep.appendChild(el("p", { class: "ia-petit" }, "Réponse terminée par un autre modèle Claude (relais automatique)."));
        champ.placeholder = "Une autre question sur ce passage ?";
      } catch (e) {
        clearTimeout(minuteur);
        if (!fen.isConnected || (A && A.APIUserAbortError && e instanceof A.APIUserAbortError)) return;
        historique.pop(); if (!champ.value) champ.value = q;
        rep.replaceChildren(el("p", { class: "ia-erreur" }, messageErreur(e, A)));
      } finally {
        occupe = false; bEnvoyer.disabled = false; defiler();
        if (fen.isConnected) champ.focus();
      }
    }
  }

  /* ---------- Réglages de l'assistant ---------- */
  function reglages() {
    var corps = el("div", { class: "fenetre-corps ia-reglages" });
    function remplir() {
      var c = conf(), m = modele();
      var info = el("p", { class: "ia-petit" }, MODELES.filter(function (x) { return x.id === m; })[0].info);
      var zoneCle;
      if (c.cle) {
        zoneCle = el("div", { class: "ia-cle-ok" }, [icone("check"), el("span", null, "Clé enregistrée (…" + c.cle.slice(-4) + ")"),
          el("button", { type: "button", class: "bouton fantome petit", onclick: function () {
            if (!confirm("Effacer la clé API de ce navigateur ?")) return;
            majConf({ cle: null }); remplir(); C.toast("Clé effacée.");
          } }, "Effacer la clé")]);
      } else {
        var champ = el("input", { type: "password", class: "ia-cle", placeholder: "sk-ant-…", autocomplete: "off", spellcheck: "false", "aria-label": "Clé API Anthropic" });
        var ok = el("button", { type: "button", class: "bouton petit" }, "Enregistrer");
        ok.addEventListener("click", function () {
          var v = champ.value.trim();
          if (!v) { champ.focus(); return; }
          if (!/^sk-ant-/.test(v) && !confirm("Cette clé ne commence pas par « sk-ant- ». L'enregistrer quand même ?")) return;
          majConf({ cle: v }); remplir(); C.toast("Clé enregistrée : les réponses s'afficheront dans le site.");
        });
        champ.addEventListener("keydown", function (e) { if (e.key === "Enter") ok.click(); });
        zoneCle = el("div", { class: "ia-cle-form" }, [champ, ok]);
      }
      corps.replaceChildren(
        el("p", { class: "ia-intro" }, "Le bouton « Demander à l'IA » (sous les corrections, réponses, exemples et fiches, ou en surlignant un passage) prépare ta question avec le passage du cours."),
        el("div", { class: "reglage" }, [el("span", null, "Sans clé : ouvrir la question dans"),
          C.segment([["claude", "Claude"], ["chatgpt", "ChatGPT"]], c.externe === "chatgpt" ? "chatgpt" : "claude", function (v) { majConf({ externe: v }); })]),
        el("div", { class: "reglage" }, [el("span", null, "Réponse directement dans le site (optionnel)"),
          el("p", { class: "ia-petit" }, "Avec une clé API Anthropic, la réponse s'affiche ici et tu peux poser des questions de suivi. C'est payé à l'usage avec du crédit prépayé sur console.anthropic.com (séparé de l'abonnement Claude)."),
          zoneCle]),
        el("div", { class: "reglage" }, [el("span", null, "Modèle utilisé avec la clé"),
          C.segment(MODELES.map(function (x) { return [x.id, x.nom]; }), m, function (v) { majConf({ modele: v }); info.textContent = MODELES.filter(function (x) { return x.id === v; })[0].info; }),
          info]),
        el("p", { class: "ia-petit ia-securite" }, [icone("alerte"), el("span", null, "La clé reste dans ce navigateur (stockage local) et n'est envoyée qu'à api.anthropic.com. Mets une limite de dépense sur la console et ne l'enregistre pas sur un ordinateur partagé.")])
      );
    }
    remplir();
    C.fenetre("Assistant IA", corps, { petite: true });
  }

  /* ---------- Boutons dans les blocs ---------- */
  var CIBLES = [
    ["details.exo .correction", "details.exo", "exercice : énoncé et correction"],
    [".exo-p > .correction", ".exo-p", "exercice : énoncé et correction"],
    [".rappel-q .rep", ".rappel-q", "question de cours et sa réponse"],
    [".ex-q .ex-corr", ".ex-q", "question d'examen blanc et sa correction"],
    [".fiche", ".fiche", "fiche de révision"],
    [".exemple", ".exemple", "exemple du cours"],
    [".qcm-retour", ".qcm-carte", "question de QCM, ma réponse et l'explication"],
    [".qcm-revoir-corps", ".qcm-revoir", "question de QCM et sa correction"]
  ];
  function boutons() {
    CIBLES.forEach(function (c) {
      document.querySelectorAll(c[0]).forEach(function (zone) {
        if (zone.classList.contains("ia-zone") || (zone.parentElement && zone.parentElement.closest(".ia-zone"))) return;
        zone.classList.add("ia-zone");
        var b = el("button", { type: "button", class: "ia-demander", title: "Une question sur ce passage ? L'IA te l'explique autrement." }, [icone("ia"), "Demander à l'IA"]);
        b.addEventListener("click", function () { ouvrir(depuisBloc(zone.closest(c[1]) || zone, c[2])); });
        zone.appendChild(b);
      });
    });
  }

  /* ---------- Bulle sur un passage surligné ---------- */
  var bulle = el("button", { type: "button", class: "ia-bulle", hidden: true }, [icone("ia"), "Demander à l'IA"]);
  var plage = null, attente = null;
  document.body.appendChild(bulle);
  bulle.addEventListener("mousedown", function (e) { e.preventDefault(); });
  bulle.addEventListener("click", function () {
    if (!plage) return;
    var src = depuisSelection(plage);
    bulle.hidden = true;
    var s = window.getSelection(); if (s) s.removeAllRanges();
    ouvrir(src);
  });
  function majBulle() {
    var s = window.getSelection();
    if (!s || s.isCollapsed || !s.rangeCount) { bulle.hidden = true; plage = null; return; }
    var r = s.getRangeAt(0), e = elDe(r.commonAncestorContainer);
    var t = s.toString().trim();
    if (!e || !e.closest("main") || e.closest(".fenetre, textarea, input, nav, [contenteditable], .ia-bulle") || t.length < 2 || t.length > 4000) { bulle.hidden = true; plage = null; return; }
    plage = r.cloneRange();
    var rect = r.getBoundingClientRect();
    bulle.hidden = false;
    var l = Math.max(8, Math.min(window.innerWidth - bulle.offsetWidth - 8, rect.left + rect.width / 2 - bulle.offsetWidth / 2));
    bulle.style.left = (l + window.scrollX) + "px";
    bulle.style.top = (rect.bottom + window.scrollY + 8) + "px";
  }
  document.addEventListener("selectionchange", function () { clearTimeout(attente); attente = setTimeout(majBulle, 220); });

  boutons();
  setTimeout(boutons, 800);
  window.CoursIA = { ouvrir: ouvrir, reglages: reglages, boutons: boutons, texte: texte, markdown: markdown, copier: copier, ouvrirExterne: ouvrirExterne };
})();
