#!/usr/bin/env python3
"""Banque d'exercices pour la page Révision : python3 outils/exercices.py (lancé aussi par outils/maj.py).

Les exercices restent écrits UNE seule fois : dans les chapitres (matieres/<m>/*.html, blocs
<details class="exo">) et dans les examens blancs (prepa*/examen-*.html, blocs .ex-q).
Ce script les recopie, avec les parties du cours (« notions »), dans revision/exos-<matière>.js
pour les séances, le tuteur pas à pas et le simulateur d'examen.

Facultatif, dans un chapitre :
  <details class="exo" data-niveau="4" data-notions="id-de-section autre-id">
  <div class="indices" hidden><p>indice 1 (notion)</p> … <p>indice 5 (début de résolution)</p></div>
Sinon le niveau est estimé (longueur de la correction, sous-questions) et les notions sont
trouvées par les mots communs entre l'exercice et chaque partie du cours."""
import html as H
import json
import math
import os
import re
import sys
import unicodedata
from html.parser import HTMLParser
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / "revision"
VIDES = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
MATIERES = {"algebre", "analyse", "electricite", "physique", "python", "algorithmique"}
EXAMENS = {"examen-algebre": "algebre", "examen-elec": "electricite", "examen-algo": "algorithmique", "examen-python": "python"}
VIDES_MOTS = set("""avec dans pour sans sont cette ceci cela comme mais donc puis alors ainsi aussi tout tous toute toutes leur leurs
nous vous elle elles être avoir fait faire peut doit entre vers chez plus moins très bien même autre autres quand chaque
quel quelle quels quelles dont celui celle ceux celles encore déjà ici voir exemple exemples exercice exercices question
réponse calculer montrer donner trouver déterminer écrire valeur valeurs résultat étape étapes cours chapitre partie""".split())


class Noeud:
    __slots__ = ("tag", "attrs", "enfants", "debut", "fin_ouv", "deb_ferm", "fin")

    def __init__(self, tag, attrs):
        self.tag, self.attrs, self.enfants = tag, attrs, []
        self.debut = self.fin_ouv = self.deb_ferm = self.fin = 0

    def a(self, cls):
        return cls in (self.attrs.get("class") or "").split()


class Arbre(HTMLParser):
    """Arbre minimal qui garde la position de chaque balise dans le texte source."""

    def __init__(self, src):
        super().__init__(convert_charrefs=False)
        self.src, self.lignes = src, [0]
        for l in src.splitlines(keepends=True):
            self.lignes.append(self.lignes[-1] + len(l))
        self.racine = Noeud("#", {})
        self.pile = [self.racine]
        self.feed(src)
        self.close()
        for n in self.pile:
            n.deb_ferm = n.fin = len(src)

    def pos(self):
        l, c = self.getpos()
        return self.lignes[l - 1] + c

    def _nouveau(self, tag, attrs):
        n = Noeud(tag, {k: (v or "") for k, v in attrs})
        n.debut = self.pos()
        n.fin_ouv = n.debut + len(self.get_starttag_text())
        self.pile[-1].enfants.append(n)
        return n

    def handle_starttag(self, tag, attrs):
        n = self._nouveau(tag, attrs)
        if tag in VIDES:
            n.deb_ferm = n.fin = n.fin_ouv
        else:
            self.pile.append(n)

    def handle_startendtag(self, tag, attrs):
        n = self._nouveau(tag, attrs)
        n.deb_ferm = n.fin = n.fin_ouv

    def handle_endtag(self, tag):
        for i in range(len(self.pile) - 1, 0, -1):
            if self.pile[i].tag == tag:
                p = self.pos()
                for n in self.pile[i + 1:]:          # balises restées ouvertes
                    n.deb_ferm = n.fin = p
                self.pile[i].deb_ferm, self.pile[i].fin = p, self.src.index(">", p) + 1
                del self.pile[i:]
                return


def tous(n, pred):
    for e in n.enfants:
        if pred(e):
            yield e
        yield from tous(e, pred)


def premier(n, pred):
    return next(tous(n, pred), None)


def interieur(a, n):
    return a.src[n.fin_ouv:n.deb_ferm]


def tranche(a, debut, fin, retirer=()):
    """Texte source entre debut et fin, sans les blocs « retirer » qui s'y trouvent."""
    morceaux, i = [], debut
    for r in sorted(retirer, key=lambda x: x.debut):
        if r.debut < i or r.debut >= fin:
            continue
        morceaux.append(a.src[i:r.debut])
        i = r.fin
    morceaux.append(a.src[i:fin])
    return "".join(morceaux).strip()


def texte(fragment):
    t = re.sub(r"<[^>]+>", " ", fragment or "")
    return re.sub(r"\s+", " ", H.unescape(t)).strip()


def slug(s):
    """Même règle que slug() dans assets/cours.js (identifiants des titres et des exercices)."""
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if not ("\u0300" <= c <= "\u036f")).lower()
    return re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", s))


def mots(t):
    s = unicodedata.normalize("NFD", t.lower())
    s = "".join(c for c in s if not ("\u0300" <= c <= "\u036f"))
    return [w for w in re.findall(r"[a-z]{4,}", s) if w not in VIDES_MOTS]


def reecrire(fragment, chemin):
    """Liens et images relatifs au chapitre → relatifs à revision/ ; « #ancre » → page du chapitre."""
    dossier = os.path.dirname(chemin)

    def r(m):
        attr, url = m.group(1), m.group(2)
        if re.match(r"^(https?:|mailto:|data:|javascript:|/)", url):
            return m.group(0)
        if url.startswith("#"):
            return f'{attr}="../{chemin}{url}"'
        return f'{attr}="../{os.path.normpath(os.path.join(dossier, url))}"'
    return re.sub(r'\b(src|href)="([^"]*)"', r, fragment)


def niveau_estime(enonce, corr, titre):
    if re.search(r"\b(DE|partiel|annale|examen|sujet)\b", titre + " " + texte(enonce)):
        return 6
    long = len(texte(corr))
    sous = len(re.findall(r"<strong>Ex\.|\b[a-h]\)", enonce))
    n = 2 if long < 350 else 3 if long < 750 else 4 if long < 1300 else 5
    if sous >= 6 and n < 5:
        n += 1
    return n


def relier(exo_txt, notions):
    """Les 1 ou 2 parties du cours les plus proches de l'exercice (cosinus sur mots pondérés)."""
    cand = [n for n in notions if not n["_ess"]] or notions
    if not cand:
        return []
    docs = []
    for n in cand:
        d = {}
        for w in mots(n["t"]) * 4 + mots(n["_titres"]) * 2 + mots(texte(n["h"])):
            d[w] = d.get(w, 0) + 1
        docs.append(d)
    df = {}
    for d in docs:
        for w in d:
            df[w] = df.get(w, 0) + 1
    q = {}
    for w in mots(exo_txt):
        q[w] = q.get(w, 0) + 1

    def idf(w):
        return math.log(1 + len(docs) / df.get(w, len(docs)))
    scores = []
    for n, d in zip(cand, docs):
        num = sum(q[w] * d.get(w, 0) * idf(w) ** 2 for w in q)
        den = math.sqrt(sum((v * idf(w)) ** 2 for w, v in d.items())) * math.sqrt(sum((v * idf(w)) ** 2 for w, v in q.items())) or 1
        scores.append((num / den, n["id"]))
    scores.sort(reverse=True)
    if not scores or scores[0][0] <= 0.02:
        return []
    garde = [scores[0][1]]
    if len(scores) > 1 and scores[1][0] >= 0.75 * scores[0][0]:
        garde.append(scores[1][1])
    return garde


def chapitre(fichier):
    chemin = fichier.relative_to(RACINE).as_posix()
    m, k = fichier.parent.name, f"{fichier.parent.name}/{fichier.stem}"
    a = Arbre(fichier.read_text(encoding="utf-8"))
    h1 = premier(a.racine, lambda n: n.tag == "h1")
    nom = re.sub(r"^Ch\.\s*\d+\s*[—–-]\s*", "", texte(interieur(a, h1))) if h1 else fichier.stem
    main = premier(a.racine, lambda n: n.tag == "main") or a.racine
    exos = list(tous(main, lambda n: n.tag == "details" and n.a("exo")))
    titres = list(tous(main, lambda n: n.tag == "h2"))
    parents = {}

    def noter_parents(n):
        for e in n.enfants:
            parents[id(e)] = n
            noter_parents(e)
    noter_parents(a.racine)

    notions = []
    for i, h2 in enumerate(titres):
        t = texte(interieur(a, h2))
        if re.match(r"^exercices?\b", t, re.I):
            continue
        fin = min(titres[i + 1].debut if i + 1 < len(titres) else main.deb_ferm, parents[id(h2)].deb_ferm)
        corps = tranche(a, h2.fin, fin, exos)
        if len(texte(corps)) < 40:
            continue
        sous = " ".join(texte(interieur(a, x)) for x in tous(a.racine, lambda n: n.tag in ("h3", "h4") and h2.fin <= n.debut < fin))
        notions.append({"id": slug(t) or f"partie-{i + 1}", "t": t, "h": reecrire(corps, chemin), "_titres": sous, "_ess": bool(re.search(r"essentiel|en bref|à retenir", t, re.I))})

    sortie, compte = [], {}
    for i, d in enumerate(exos):
        summ = premier(d, lambda n: n.tag == "summary")
        tag = summ and premier(summ, lambda n: n.a("tag"))
        tag_txt = texte(interieur(a, tag)) if tag else f"Ex. {i + 1}"
        base = slug(tag_txt.replace("♦", "")) or "exo"
        compte[base] = compte.get(base, 0) + 1
        eid = base + (f"-{compte[base]}" if compte[base] > 1 else "")
        titre = texte(tranche(a, summ.fin_ouv, summ.deb_ferm, [tag] if tag else [])) if summ else ""
        corr = premier(d, lambda n: n.a("correction"))
        if not corr:
            continue
        en = premier(d, lambda n: n.a("enonce"))
        ind = premier(d, lambda n: n.a("indices"))
        enonce = interieur(a, en) if en else tranche(a, summ.fin if summ else d.fin_ouv, corr.debut, [ind] if ind else [])
        c = interieur(a, corr)
        etapes = []
        ol = next((x for x in corr.enfants if x.tag == "ol" and x.a("etapes")), None)
        for li in (ol.enfants if ol else []):
            if li.tag != "li":
                continue
            b = li.enfants[0] if li.enfants and li.enfants[0].tag == "b" and a.src[li.fin_ouv:li.enfants[0].debut].strip() == "" else None
            etapes.append([texte(interieur(a, b)).rstrip(" :") if b else "", reecrire(interieur(a, li), chemin)])
        astuce = next((x for x in corr.enfants if x.a("bloc")), None)
        x = {
            "id": f"exo:{k}#{eid}", "m": m, "k": k, "ch": nom, "num": re.sub(r"\s+", " ", tag_txt.replace("♦", "")).strip(), "titre": titre,
            "ancre": d.attrs.get("id") or f"exo-{eid}", "prio": 1 if "♦" in tag_txt else 0, "src": "td",
            "niv": int(d.attrs.get("data-niveau") or niveau_estime(enonce, c, titre)),
            "e": reecrire(enonce, chemin), "c": reecrire(c, chemin), "et": etapes,
        }
        if re.search(r"\b(DE|RAT|CE|[Pp]artiel)\s*(20)?\d{2}\b|\bannale", tag_txt + " " + titre):
            x["de"] = 1  # vrai sujet d'examen : peut entrer dans les examens blancs comme exercice rédigé
        if astuce:
            x["ast"] = reecrire(a.src[astuce.debut:astuce.fin], chemin)
        if ind:
            x["ind"] = [reecrire(interieur(a, p), chemin) for p in ind.enfants if p.tag in ("p", "div", "li")]
        lien = (d.attrs.get("data-notions") or "").split()
        x["no"] = lien or relier(" ".join([titre, texte(enonce), " ".join(e[0] for e in etapes), texte(x.get("ast", ""))]), notions)
        sortie.append(x)
    return m, k, nom, [{kk: v for kk, v in n.items() if not kk.startswith("_")} for n in notions], sortie


# Fiche Python (prepa-python/formules.html) : titres des blocs .fiche qui forment chaque notion de prepa-data.js.
PY_FICHE = {
    "p1-types": ["Les 4 types", "Noms de variables", "Affectation", "Conversions", "Commentaires, indentation, erreurs"],
    "p1-operateurs": ["Opérateurs de calcul", "Comparaisons et logique", "in et is", "Chaînes : + et *"],
    "p1-io": ["print", "input"], "p1-conditions": ["if / elif / else"],
    "p1-boucles": ["while", "for et range", "for sur une chaîne, break"],
    "p2-listes": ["Créer et lire", "Modifier", "Tranches (slices)", "+, * et in", "Parcourir"],
    "p2-chaines": ["Chaînes", "ord et chr"], "p2-listes2d": ["Listes 2D"],
    "p3-format": ["format : nombres", "round"], "p3-modules": ["import", "math", "random", "time et datetime"],
}
PY_NIV = {"1": 2, "2": 3, "3": 5}


def prepa_python():
    """Exercices des séances de prepa-python/ (article.exo-p) ; notions = blocs de la fiche Python.
    Renvoie {clé de page: (nom, notions, exos)} et {notion: clé de la page qui l'entraîne le plus}."""
    dossier = RACINE / "prepa-python"
    noms = dict(re.findall(r'\{ id: "(p\d-[\w-]+)", chap: "p\d", nom: "([^"]*)"', (dossier / "prepa-data.js").read_text(encoding="utf-8")))
    fa = Arbre((dossier / "formules.html").read_text(encoding="utf-8"))
    blocs = {}
    for d in tous(fa.racine, lambda n: n.tag == "div" and n.a("fiche")):
        h3 = premier(d, lambda n: n.tag == "h3")
        if h3:
            blocs[texte(interieur(fa, h3))] = fa.src[d.debut:d.fin]
    manque = [t for ts in PY_FICHE.values() for t in ts if t not in blocs]
    assert not manque, f"blocs absents de la fiche Python : {manque}"
    h_notion = {nid: reecrire("\n".join(blocs[t] for t in ts), "prepa-python/formules.html") for nid, ts in PY_FICHE.items()}
    pages, compte = {}, {}
    for f in sorted(dossier.glob("seance-*.html")):
        chemin, k = f.relative_to(RACINE).as_posix(), f"prepa-python/{f.stem}"
        a = Arbre(f.read_text(encoding="utf-8"))
        arts = list(tous(a.racine, lambda n: n.tag == "article" and n.a("exo-p")))
        if not arts:
            continue
        h1 = premier(a.racine, lambda n: n.tag == "h1")
        nom = texte(interieur(a, h1)) if h1 else f.stem
        exos = []
        for art in arts:
            h3, en = premier(art, lambda n: n.tag == "h3"), premier(art, lambda n: n.a("enonce"))
            ind, corr = premier(art, lambda n: n.a("indice")), premier(art, lambda n: n.a("correction"))
            if not (en and corr):
                continue
            ol = next((x for x in corr.enfants if x.tag == "ol" and x.a("etapes")), None)
            etapes = []
            for li in (ol.enfants if ol else []):
                if li.tag == "li":
                    b = li.enfants[0] if li.enfants and li.enfants[0].tag == "b" and a.src[li.fin_ouv:li.enfants[0].debut].strip() == "" else None
                    etapes.append([texte(interieur(a, b)).rstrip(" :") if b else "", reecrire(interieur(a, li), chemin)])
            nid = art.attrs.get("data-notion", "")
            aid = art.attrs.get("id") or art.attrs.get("data-id") or slug(texte(interieur(a, h3)) if h3 else "exo")
            x = {"id": f"exo:{k}#{aid}", "m": "python", "k": k, "ch": nom, "num": "", "titre": texte(interieur(a, h3)) if h3 else "",
                 "ancre": aid, "prio": 0, "src": "td", "niv": PY_NIV.get(art.attrs.get("data-niv"), 3),
                 "e": reecrire(interieur(a, en), chemin), "c": reecrire(interieur(a, corr), chemin), "et": etapes,
                 "no": [nid] if nid in PY_FICHE else []}
            if ind:
                x["ind"] = [reecrire(interieur(a, li), chemin) for li in tous(ind, lambda n: n.tag == "li" or (n.tag == "p" and n.a("debut")))]
            if art.attrs.get("data-methode"):
                x["meth"] = H.unescape(art.attrs["data-methode"])
            exos.append(x)
            if nid in PY_FICHE:
                compte.setdefault(nid, {}).setdefault(k, 0)
                compte[nid][k] += 1
        pages[k] = (nom, exos)
    page_de = {nid: max(c, key=c.get) for nid, c in compte.items()}
    res = {}
    for k, (nom, exos) in pages.items():
        ids = sorted({n for x in exos for n in x["no"]} | {n for n, kk in page_de.items() if kk == k}, key=list(PY_FICHE).index)
        res[k] = (nom, [{"id": n, "t": noms.get(n, n), "h": h_notion[n]} for n in ids], exos)
    return res, page_de


def examen(fichier, page_de=None):
    """Questions des examens blancs : réponse attendue (num / qcm / libre), grille de points, rappel, méthode."""
    chemin = fichier.relative_to(RACINE).as_posix()
    page = fichier.stem
    m_page = next((m for p, m in EXAMENS.items() if page.startswith(p)), None)
    a = Arbre(fichier.read_text(encoding="utf-8"))
    res = []
    for art in tous(a.racine, lambda n: n.tag == "article" and n.a("ex-exo")):
        h2 = premier(art, lambda n: n.tag == "h2")
        qs = [q for q in tous(art, lambda n: n.a("ex-q"))]
        intro = tranche(a, h2.fin if h2 else art.fin_ouv, qs[0].debut if qs else art.deb_ferm)
        titre_ex = texte(tranche(a, h2.fin_ouv, h2.deb_ferm, list(tous(h2, lambda n: n.a("pts-exo"))))) if h2 else ""
        for q in qs:
            td = (q.attrs.get("data-td") or "").split("|")[0].replace(".html", "")
            k = td if td.split("/")[0] in MATIERES and (RACINE / "matieres" / f"{td}.html").exists() else None
            if not k and page_de and q.attrs.get("data-notion") in page_de:
                k = page_de[q.attrs["data-notion"]]  # examens blancs de prepa-python : pas de data-td, on passe par la notion
            if not k:
                continue
            tete = premier(q, lambda n: n.a("q-tete"))
            span = tete and premier(tete, lambda n: n.tag == "span")
            corr = premier(q, lambda n: n.a("ex-corr"))
            grille = premier(corr, lambda n: n.a("grille-pts")) if corr else None
            rappel = premier(corr, lambda n: n.a("rappel-ex")) if corr else None
            qcm = premier(q, lambda n: n.a("qcm"))
            options = []
            if qcm:
                for lab in tous(qcm, lambda n: n.tag == "label"):
                    inp = premier(lab, lambda n: n.tag == "input")
                    options.append([inp.attrs.get("value", "") if inp else "", reecrire(tranche(a, lab.fin_ouv, lab.deb_ferm, [inp] if inp else []), chemin)])
            ol = premier(corr, lambda n: n.tag == "ol" and n.a("etapes")) if corr else None
            x = {
                "id": f"exo:{k}#ex-{page}-{slug(q.attrs.get('data-q', ''))}", "m": "python" if k.startswith("prepa-python/") else k.split("/")[0], "k": k, "ch": None,
                "num": texte(interieur(a, premier(span, lambda n: n.tag == "b"))) if span and premier(span, lambda n: n.tag == "b") else "",
                "titre": titre_ex, "src": "examen", "page": chemin, "prio": 1, "niv": 6,
                "e": reecrire((intro + "\n" if intro else "") + (interieur(a, span) if span else ""), chemin),
                "c": reecrire(tranche(a, corr.fin_ouv, corr.deb_ferm, [grille] if grille else []), chemin) if corr else "",
                "et": [["", reecrire(interieur(a, li), chemin)] for li in (ol.enfants if ol else []) if li.tag == "li"],
                "typ": q.attrs.get("data-type", "libre"), "rep": q.attrs.get("data-rep"), "tol": float(q.attrs.get("data-tol") or 0.005),
                "lab": q.attrs.get("data-label"), "ph": q.attrs.get("data-placeholder"),
                "grille": [[float(li.attrs.get("data-pts") or 0), reecrire(interieur(a, li), chemin), "data-auto" in li.attrs]
                           for li in (grille.enfants if grille else []) if li.tag == "li"],
                "no": [q.attrs["data-notion"]] if page_de and q.attrs.get("data-notion") in page_de else [],
            }
            if options:
                x["opt"] = options
            if rappel:
                x["ast"] = reecrire(interieur(a, rappel), chemin)
            if q.attrs.get("data-methode"):
                x["meth"] = H.unescape(q.attrs["data-methode"])
            res.append({kk: v for kk, v in x.items() if v not in (None, "", [])} | {"no": x["no"], "et": x["et"]})
    return m_page, res


def generer():
    par_m, noms = {}, {}
    for f in sorted((RACINE / "matieres").glob("*/*.html")):
        m, k, nom, notions, exos = chapitre(f)
        b = par_m.setdefault(m, {"notions": {}, "exos": []})
        b["notions"][k] = (nom, notions)
        b["exos"] += exos
        noms[k] = nom
    py, page_de = prepa_python()
    for k, (nom, notions, exos) in py.items():
        b = par_m.setdefault("python", {"notions": {}, "exos": []})
        b["notions"][k] = (nom, notions)
        b["exos"] += exos
        noms[k] = nom
    for f in sorted(RACINE.glob("prepa*/examen-*.html")):
        _, exos = examen(f, page_de)
        for x in exos:
            x["ch"] = noms.get(x["k"], x["k"])
            par_m.setdefault(x["m"], {"notions": {}, "exos": []})["exos"].append(x)
    resume = []
    for m, b in sorted(par_m.items()):
        lignes = ["/* Généré par outils/exercices.py depuis les chapitres et les examens blancs — ne pas modifier à la main. */"]
        for k, (nom, notions) in b["notions"].items():
            lignes.append(f"Moteur.ajouterNotions({json.dumps(k)}, {json.dumps(notions, ensure_ascii=False, separators=(',', ':'))}, {json.dumps(nom, ensure_ascii=False)}" + (f", {json.dumps(m)}" if not k.startswith(m + "/") else "") + ");")
        lignes.append(f"Moteur.ajouterExos({json.dumps(b['exos'], ensure_ascii=False, separators=(',', ':'))});")
        cible = SORTIE / f"exos-{m}.js"
        cible.write_text("\n".join(lignes) + "\n", encoding="utf-8")
        niv = {}
        for x in b["exos"]:
            niv[x["niv"]] = niv.get(x["niv"], 0) + 1
        sans = sum(1 for x in b["exos"] if not x["no"] and x["src"] == "td")
        resume.append(f"{m}: {len(b['exos'])} exercices (niveaux {dict(sorted(niv.items()))}, {sans} sans notion), {cible.stat().st_size // 1024} Ko")
    print("Banque d'exercices : " + " · ".join(resume))


if __name__ == "__main__":
    generer()
