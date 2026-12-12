#!/usr/bin/env python3
"""Remplit les exercices de TD dans les pages de prepa/ à partir des pages de cours.

Dans une page de prepa/, un marqueur

    <!--td id="s1-e1" notion="an2-limites-suites" niv="1" src="analyse/02-suites-limites.html"
          tag="Ex. 9" cherche="Quatorze" consigne="Fais a), h) et m)." pour="renfort" methode="..."-->
    <!--/td-->

est remplacé (entre les deux commentaires) par une carte d'exercice : énoncé visible,
correction cachée jusqu'à la tentative. L'énoncé et la correction sont copiés depuis
matieres/<src> (bloc <details class="exo"> dont l'étiquette vaut `tag` et dont le titre
contient `cherche`). Relancer le script met à jour les cartes : python3 outils/prepa.py
"""
import html
import re
import sys
import unicodedata
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
import schemas  # noqa: E402  (schémas SVG : <!--schema nom--><!--/schema-->)
PREPA = RACINE / "prepa"
MATIERES = RACINE / "matieres"

MARQUEUR = re.compile(r"<!--td (.*?)-->(.*?)<!--/td-->", re.S)
MARQUEUR_SCHEMA = re.compile(r"<!--schema ([\w-]+)-->(.*?)<!--/schema-->", re.S)
# <template class="td-indice" data-pour="s1-t1">…</template> et <template class="td-correction" …> :
# indice (rappel de cours) et correction détaillée propres à la séance, ajoutés à la carte de TD.
GABARIT = re.compile(r'<template class="td-(indice|correction)" data-pour="([\w-]+)">(.*?)</template>', re.S)
ATTR = re.compile(r'(\w+)="([^"]*)"')
NIVEAUX = {"1": "Application directe", "2": "Exercice type", "3": "Plus exigeant"}
MATIERE = {"analyse": "Analyse", "algebre": "Algèbre", "physique": "Physique", "electricite": "Électricité"}


def slug(texte):
    """Même calcul que assets/cours.js (identifiants des titres h2)."""
    t = unicodedata.normalize("NFD", texte)
    t = "".join(c for c in t if unicodedata.category(c) != "Mn").lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")


def texte(fragment):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", fragment))).strip()


def exercices(chemin):
    page = chemin.read_text(encoding="utf-8")
    titres = [(m.start(), texte(m.group(1))) for m in re.finditer(r"<h2[^>]*>(.*?)</h2>", page, re.S)]
    for m in re.finditer(r'<details class="exo">(.*?)</details>', page, re.S):
        bloc = m.group(1)
        resume = re.search(r"<summary>(.*?)</summary>", bloc, re.S).group(1)
        tag = re.search(r'<span class="tag">(.*?)</span>', resume, re.S)
        tag = texte(tag.group(1)) if tag else ""
        titre = re.sub(r'<span class="tag">.*?</span>', "", resume, flags=re.S).strip()
        i_en = bloc.find('<div class="enonce">')
        i_co = bloc.find('<div class="correction">')
        if i_en < 0 or i_co < 0:
            raise ValueError(f"{chemin.name} : énoncé ou correction introuvable pour « {tag} »")
        enonce = bloc[i_en + len('<div class="enonce">'):i_co].strip()
        enonce = enonce[: enonce.rfind("</div>")].strip()
        correction = bloc[i_co + len('<div class="correction">'):].strip()
        correction = correction[: correction.rfind("</div>")].strip()
        section = [t for pos, t in titres if pos < m.start()]
        yield {"tag": tag, "titre": titre, "enonce": enonce, "correction": correction,
               "section": section[-1] if section else ""}


def carte(attrs, cache, extra=None):
    extra = extra or {}
    src = attrs["src"]
    if src not in cache:
        cache[src] = list(exercices(MATIERES / src))
    candidats = [e for e in cache[src] if e["tag"] == attrs["tag"]]
    if "cherche" in attrs:
        candidats = [e for e in candidats if attrs["cherche"].lower() in texte(e["titre"]).lower()]
    if len(candidats) != 1:
        raise ValueError(f"{src} : {len(candidats)} exercice(s) pour tag={attrs['tag']!r} cherche={attrs.get('cherche')!r}")
    e = candidats[0]
    dossier = src.split("/")[0]
    td = re.search(r"(TD\s*\d+(?:\.\d+)?(?:\s*(?:à|–|-)\s*\d+(?:\.\d+)?)?|Test\s*\d*\s*du chapitre\s*\d+|Test du chapitre\s*\d+|exercices d'application)", e["section"], re.I)
    exo = e["tag"].split("·")[-1].strip()
    origine = f"{MATIERE.get(dossier, dossier)} · {td.group(1) if td else e['section']} · {exo}"
    lien = f"../matieres/{src}#{slug(e['section'])}"
    corps = re.sub(r'src="img/', f'src="../matieres/{dossier}/img/', e["enonce"])
    corr = re.sub(r'src="img/', f'src="../matieres/{dossier}/img/', e["correction"])
    data = " ".join(f'data-{k}="{html.escape(attrs[k], quote=True)}"' for k in ("notion", "niv", "pour", "methode") if k in attrs)
    niv = attrs.get("niv", "2")
    consigne = f'\n  <p class="consigne">{attrs["consigne"]}</p>' if attrs.get("consigne") else ""
    indice = f'\n  <div class="indice">{extra["indice"]}</div>' if extra.get("indice") else ""
    if extra.get("correction"):
        corr = (extra["correction"] + '\n<details class="corr-td"><summary>Correction du TD pour toutes les questions</summary>'
                f'<div>{corr}</div></details>')
    return (
        f'\n<article class="exo-p" id="{attrs["id"]}" data-id="{attrs["id"]}" {data}>\n'
        f'  <header><div class="etiquettes"><span class="niv niv-{niv}">{NIVEAUX.get(niv, "")}</span>'
        f'<span class="src">{html.escape(origine, quote=False)}</span></div>\n'
        f'  <h3>{e["titre"]}</h3></header>{consigne}\n'
        f'  <div class="enonce">{corps}</div>{indice}\n'
        f'  <div class="correction">{corr}</div>\n'
        f'  <p class="lien-cours"><a href="{lien}">Voir dans le cours</a></p>\n'
        f'</article>\n'
    )


def traiter(fichier, cache):
    page = fichier.read_text(encoding="utf-8")
    n = 0

    extras = {}
    for g in GABARIT.finditer(page):
        extras.setdefault(g.group(2), {})[g.group(1)] = g.group(3).strip()

    def remplacer(m):
        nonlocal n
        attrs = dict(ATTR.findall(m.group(1)))
        n += 1
        return f"<!--td {m.group(1).strip()} -->{carte(attrs, cache, extras.get(attrs['id']))}<!--/td-->"

    nouveau = MARQUEUR.sub(remplacer, page)
    nouveau = MARQUEUR_SCHEMA.sub(lambda m: f"<!--schema {m.group(1)}-->{schemas.schema(m.group(1))}<!--/schema-->", nouveau)
    if nouveau != page:
        fichier.write_text(nouveau, encoding="utf-8")
    return n


def main():
    cache = {}
    total = 0
    for f in sorted(PREPA.glob("*.html")):
        try:
            n = traiter(f, cache)
        except ValueError as err:
            print(f"ERREUR dans {f.name} : {err}")
            sys.exit(1)
        if n:
            print(f"{f.name:<24} {n} exercice(s) de TD")
            total += n
    print(f"Total : {total} exercices de TD intégrés.")


if __name__ == "__main__":
    main()
