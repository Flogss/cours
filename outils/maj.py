#!/usr/bin/env python3
"""Gestion du site de cours.

  python3 outils/maj.py
      Met à jour la liste des cours (data.js) à partir du dossier matieres/.

  python3 outils/maj.py ajouter MATIERE FICHIER [FICHIER ...] [--titre "..."]
      Copie une ou plusieurs pages de cours dans une matière (numérotées à la suite).

  python3 outils/maj.py matiere "Nom" [--icone X] [--couleur "#hex"]
      Crée une nouvelle matière.
"""
import argparse
import html
import json
import re
import shutil
import sys
import unicodedata
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
MATIERES = RACINE / "matieres"
FICHIER_MATIERE = "_matiere.json"
MARQUEUR = "<!-- cours-nav -->"
MARQUEUR_TETE = "<!-- cours-core -->"
PALETTE = ["#db2777", "#7c3aed", "#0d9488", "#dc2626", "#2563eb", "#65a30d", "#c2410c"]


def slugifier(texte):
    t = unicodedata.normalize("NFKD", texte).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")


def tri_naturel(chemin):
    return [int(s) if s.isdigit() else s.lower() for s in re.split(r"(\d+)", chemin.as_posix())]


def lire(fichier):
    return fichier.read_text(encoding="utf-8", errors="surrogateescape")


def ecrire(fichier, texte):
    fichier.write_text(texte, encoding="utf-8", errors="surrogateescape")


def nettoyer(fragment):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", fragment)).split())


# --- Matières -----------------------------------------------------------------

def dossiers_matieres():
    if not MATIERES.is_dir():
        return []
    return sorted(d for d in MATIERES.iterdir() if d.is_dir() and not d.name.startswith((".", "_")))


def lire_matiere(dossier):
    fichier = dossier / FICHIER_MATIERE
    if fichier.exists():
        meta = json.loads(fichier.read_text(encoding="utf-8"))
    else:
        # Dossier créé à la main : on lui donne des valeurs par défaut.
        meta = {}
    defauts = {
        "nom": dossier.name.replace("-", " ").capitalize(),
        "icone": dossier.name[:1].upper(),
        "couleur": PALETTE[len(dossiers_matieres()) % len(PALETTE)],
        "ordre": 100,
    }
    if not fichier.exists():
        fichier.write_text(json.dumps(defauts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return {**defauts, **meta}


def trouver_matiere(nom):
    slug = slugifier(nom)
    for dossier in dossiers_matieres():
        if dossier.name == slug or slugifier(lire_matiere(dossier)["nom"]) == slug:
            return dossier
    noms = ", ".join(d.name for d in dossiers_matieres())
    sys.exit(f"Matière inconnue : {nom!r}. Matières existantes : {noms}")


def creer_matiere(nom, icone=None, couleur=None):
    slug = slugifier(nom)
    if not slug:
        sys.exit("Nom de matière invalide.")
    dossier = MATIERES / slug
    if dossier.exists():
        sys.exit(f"La matière {nom!r} existe déjà ({dossier.relative_to(RACINE)}).")
    existantes = [lire_matiere(d) for d in dossiers_matieres()]
    meta = {
        "nom": nom,
        "icone": icone or nom[:1].upper(),
        "couleur": couleur or PALETTE[len(existantes) % len(PALETTE)],
        "ordre": max((m["ordre"] for m in existantes), default=0) + 1,
    }
    dossier.mkdir(parents=True)
    (dossier / FICHIER_MATIERE).write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Matière créée : {nom} → {dossier.relative_to(RACINE)}/")


# --- Cours ---------------------------------------------------------------------

def lister_cours(dossier):
    """Pages .html directement dans le dossier, ou sous-dossiers contenant un index.html."""
    cours = [f for f in dossier.glob("*.html") if not f.name.startswith("_")]
    cours += [f for f in dossier.glob("*/index.html") if not f.parent.name.startswith((".", "_"))]
    return sorted(cours, key=lambda f: tri_naturel(f.relative_to(dossier)))


def infos_cours(fichier):
    texte = lire(fichier)
    titre = ""
    m = re.search(r"<title[^>]*>(.*?)</title>", texte, re.I | re.S)
    if m:
        titre = nettoyer(m.group(1))
    if not titre:
        m = re.search(r"<h1[^>]*>(.*?)</h1>", texte, re.I | re.S)
        titre = nettoyer(m.group(1)) if m else ""
    if not titre:
        nom = fichier.parent.name if fichier.name == "index.html" else fichier.stem
        titre = re.sub(r"^\d+[-_ ]*", "", nom).replace("-", " ").capitalize()
    description = ""
    for balise in re.findall(r"<meta\b[^>]*>", texte, re.I):
        if re.search(r"""name\s*=\s*["']description["']""", balise, re.I):
            m = re.search(r"""content\s*=\s*(["'])(.*?)\1""", balise, re.I | re.S)
            description = nettoyer(m.group(2)) if m else ""
            break
    return titre, description


def injecter_nav(fichier):
    """Ajoute la barre de navigation (assets/retour.js) à une page de cours, une seule fois."""
    texte = lire(fichier)
    if MARQUEUR in texte:
        return
    profondeur = len(fichier.relative_to(RACINE).parts) - 1
    balise = f'{MARQUEUR}<script src="{"../" * profondeur}assets/retour.js" defer></script>\n'
    i = texte.lower().rfind("</body>")
    texte = texte[:i] + balise + texte[i:] if i >= 0 else texte.rstrip() + "\n" + balise
    ecrire(fichier, texte)


def injecter_tete(fichier):
    """Ajoute assets/core.js (préférences d'affichage, progression, recherche) dans le <head>, une seule fois."""
    texte = lire(fichier)
    if MARQUEUR_TETE in texte:
        return
    i = texte.lower().find("</head>")
    if i < 0:
        return
    profondeur = len(fichier.relative_to(RACINE).parts) - 1
    balise = f'{MARQUEUR_TETE}<script src="{"../" * profondeur}assets/core.js"></script>\n'
    ecrire(fichier, texte[:i] + balise + texte[i:])


def remplacer_titre(fichier, titre):
    texte = lire(fichier)
    nouveau = f"<title>{html.escape(titre)}</title>"
    if re.search(r"<title[^>]*>.*?</title>", texte, re.I | re.S):
        texte = re.sub(r"<title[^>]*>.*?</title>", lambda _: nouveau, texte, count=1, flags=re.I | re.S)
    elif re.search(r"<head[^>]*>", texte, re.I):
        texte = re.sub(r"(<head[^>]*>)", lambda m: m.group(1) + "\n" + nouveau, texte, count=1, flags=re.I)
    else:
        texte = nouveau + "\n" + texte
    ecrire(fichier, texte)


def ajouter(matiere, sources, titre=None):
    dossier = trouver_matiere(matiere)
    if titre and len(sources) > 1:
        sys.exit("--titre ne peut être utilisé qu'avec un seul fichier.")
    numeros = [int(m.group(1)) for f in lister_cours(dossier)
               if (m := re.match(r"(\d+)", f.relative_to(dossier).parts[0]))]
    numero = max(numeros, default=0)
    for source in map(lambda s: Path(s).expanduser().resolve(), sources):
        page = source / "index.html" if source.is_dir() else source
        if not page.is_file():
            sys.exit(f"Introuvable : {page}")
        numero += 1
        base = slugifier(titre or infos_cours(page)[0])[:60].strip("-") or slugifier(source.stem) or "cours"
        if source.is_dir():
            cible = dossier / f"{numero:02d}-{base}"
            shutil.copytree(source, cible)
            page_cible = cible / "index.html"
        else:
            page_cible = dossier / f"{numero:02d}-{base}.html"
            shutil.copy2(source, page_cible)
        if titre:
            remplacer_titre(page_cible, titre)
        print(f"Ajouté : {page_cible.relative_to(RACINE)}")


# --- Génération de data.js ------------------------------------------------------

def generer():
    MATIERES.mkdir(exist_ok=True)
    matieres = []
    for dossier in dossiers_matieres():
        meta = lire_matiere(dossier)
        cours = []
        for fichier in lister_cours(dossier):
            injecter_nav(fichier)
            injecter_tete(fichier)
            titre, description = infos_cours(fichier)
            cours.append({
                "titre": titre,
                "description": description,
                "chemin": fichier.relative_to(RACINE).as_posix(),
            })
        matieres.append({"slug": dossier.name, **meta, "cours": cours})
    matieres.sort(key=lambda m: (m["ordre"], m["nom"]))
    contenu = (
        "// Fichier généré par outils/maj.py — ne pas modifier à la main.\n"
        "window.COURS_SITE = "
        + json.dumps({"matieres": matieres}, ensure_ascii=False, indent=2)
        + ";\n"
    )
    (RACINE / "data.js").write_text(contenu, encoding="utf-8")
    total = sum(len(m["cours"]) for m in matieres)
    print(f"data.js mis à jour : {len(matieres)} matières, {total} cours.")
    for m in matieres:
        print(f"  {m['nom']:<20} {len(m['cours'])} cours")


def main():
    parser = argparse.ArgumentParser(description="Gestion du site de cours.")
    sous = parser.add_subparsers(dest="commande")
    p_ajouter = sous.add_parser("ajouter", help="ajouter des pages de cours à une matière")
    p_ajouter.add_argument("matiere")
    p_ajouter.add_argument("fichiers", nargs="+")
    p_ajouter.add_argument("--titre", help="titre affiché pour le cours")
    p_matiere = sous.add_parser("matiere", help="créer une nouvelle matière")
    p_matiere.add_argument("nom")
    p_matiere.add_argument("--icone")
    p_matiere.add_argument("--couleur")
    args = parser.parse_args()

    if args.commande == "ajouter":
        ajouter(args.matiere, args.fichiers, args.titre)
    elif args.commande == "matiere":
        creer_matiere(args.nom, args.icone, args.couleur)
    generer()
    # Banque d'exercices de la page Révision (revision/exos-*.js), refaite à partir des chapitres.
    try:
        import exercices
        exercices.generer()
    except Exception as e:  # le site reste à jour même si l'extraction échoue
        print(f"  ⚠ banque d'exercices non régénérée : {e}")


if __name__ == "__main__":
    main()
