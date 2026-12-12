# Mes cours

Site local : ouvre **index.html** (double-clic) dans ton navigateur. Aucun serveur nécessaire.

Présentation complète des fonctionnalités : [PRESENTATION-DU-SITE.md](PRESENTATION-DU-SITE.md).

## Organisation

```
index.html        accueil : toutes les matières + recherche
matiere.html      page d'une matière (liste de ses cours)
data.js           liste des cours — générée automatiquement, ne pas modifier
matieres/<nom>/   les pages de cours de chaque matière
  _matiere.json   nom, icône, couleur et ordre d'affichage de la matière
assets/           système de design et scripts du site :
  core.js         noyau chargé dans le <head> de chaque page : thème, taille du texte,
                  progression des chapitres, recherche ⌘K, réglages, raccourcis
  cours.css       système de design commun (couleurs, typographie, composants, chapitres)
  cours.js        pages : KaTeX, pseudo-code, graphes, sommaire, exercices, suivi de lecture
  retour.js       barre du chapitre, précédent / suivant, barre du bas sur téléphone
  style.css, app.js  accueil (tableau de bord) et pages des matières
outils/maj.py     script de mise à jour
  moteur.js       moteur d'apprentissage (répétition espacée, maîtrise, séances, plan, erreurs)
  exercice.js     lecteur d'exercices (indices, notion nécessaire, tuteur pas à pas, IA externe)
outils/exercices.py  extrait les exercices des chapitres → revision/exos-*.js (lancé par maj.py)
revision/         page Révision : revision.js (tableau de bord, séance, erreurs), examen.js,
                  qcm-*.js, cartes.js, exos-*.js (générés), ressources.js
                  test : node outils/test-moteur.js
A-FAIRE.md        ce qui reste à faire dans la refonte
```

Chaque page de cours reçoit une petite barre en bas à gauche : accueil, cours précédent, matière, cours suivant.

## Utiliser le site

- **Accueil** : reprendre le dernier chapitre, la séance de révision du jour, la progression de chaque matière, les accès rapides.
- **Chapitres** : sommaire latéral (ou bouton « Sommaire » sur téléphone), boutons « Terminé » / « À revoir »,
  exercices dépliables avec indice (quand la correction donne des étapes de méthode), correction masquée,
  bilan « Réussi / À revoir ». La position de lecture est retenue : « Reprendre » y ramène.
- **Raccourcis** : `⌘K` ou `/` rechercher · `T` sommaire · `Alt ←/→` chapitre précédent / suivant · `H` haut de page · `?` aide.
- **Réglages** (icône curseurs) : thème automatique / clair / sombre, taille du texte, animations réduites.

La progression des chapitres est enregistrée dans le navigateur (clé `cours-site-v1`), séparément de celle des
espaces de révision (`prepa-…`). Rien n'est envoyé en ligne.

## Ajouter des cours

```bash
python3 outils/maj.py ajouter analyse ~/Downloads/suites.html ~/Downloads/limites.html
```

Le script ajoute aussi à chaque page la barre de navigation (`assets/retour.js`) et le noyau (`assets/core.js`).
Les fichiers sont copiés et numérotés à la suite (`03-suites-numeriques.html`, …). Le titre affiché vient de la balise `<title>` de la page (ou du premier `<h1>`) ; `--titre "..."` permet de le changer pour un seul fichier.
Un cours peut aussi être un dossier contenant un `index.html` (si la page a des images à côté).

On peut aussi déposer les fichiers directement dans `matieres/<nom>/` puis lancer :

```bash
python3 outils/maj.py
```

L'ordre des cours suit les noms de fichiers (`01-…`, `02-…`) : renomme-les pour réordonner, puis relance le script.

## Ajouter une matière

```bash
python3 outils/maj.py matiere "Probabilités" --icone "P" --couleur "#db2777"
```

## Préparation aux contrôles (`prepa/`)

Accessible depuis l'accueil (« Préparation aux contrôles »). Tableau de bord, diagnostic, séances du planning, examens blancs chronométrés et « Mes erreurs ». La progression est enregistrée dans le navigateur (localStorage) ; le tableau de bord permet de l'exporter / l'importer.

Les exercices de TD des séances sont copiés depuis les pages de cours grâce aux marqueurs `<!--td … -->` : après avoir modifié une séance ou un cours, relancer

```bash
python3 outils/prepa.py
```

Pour tester une autre date : ajouter `?jour=2026-10-21` à l'adresse d'une page de `prepa/` (`?jour=reel` pour revenir).
