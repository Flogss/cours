# Mon site de cours — description (à lire avant de m'aider)

## 1. En bref

- **Ce que c'est** : un site web **local**, c'est-à-dire de simples fichiers HTML sur mon ordinateur. Il est rangé dans `~/Documents/cours`. On l'ouvre en double-cliquant sur `index.html`, sans serveur ni internet (sauf pour charger KaTeX).
- **Son rôle** : rassembler mes cours d'études scientifiques, avec une page par chapitre, des exercices de TD corrigés pas à pas et des espaces de révision pour mes contrôles.
- **Comment il est fait** : HTML, CSS et JavaScript simples, sans framework. Les formules mathématiques passent par **KaTeX**. Quelques scripts Python servent à mettre le site à jour.
- **Mon profil** : je ne suis pas très fort, surtout en algèbre et en algo. Je travaille surtout **à partir des exercices** et je regarde rarement le cours.

## 2. Les matières et les chapitres

| Matière | Chapitres |
|---|---|
| **Algorithmique** (pseudo-code) | 1 Introduction · 2 Variables, opérateurs, conditions · 3 Boucles et trace d'exécution · 4 Tableaux (1D et 2D) · 5 Chaînes de caractères · 6 Fonctions et procédures · 7 Matrices et fonctions · 8 Problèmes : découper en fonctions |
| **Analyse** | 1 Fonctions réelles · 2 Suites et limites · 3 Suites récurrentes et adjacentes · 4 Limites et continuité · 5 Dérivées et développements limités · 6 Primitives et intégrales |
| **Algèbre** (SM102) | 1 Nombres complexes · 2 Polynômes · 3 Arithmétique · 4 Logique et ensembles |
| **Physique** | 1 Repères et cinématique · 2 Forces et lois de Newton · 3 Énergie, travail, puissance · 4 Structure de la matière |
| **Électricité** (SP106) | 1 Dipôles et associations · 2 Lois et théorèmes · 3 Régime sinusoïdal · 4 Puissance électrique · 5 Fiche de révision |

Chaque chapitre contient le cours et **les exercices de mes TD corrigés**.

## 3. Organisation des fichiers

```
index.html            accueil : toutes les matières + recherche + carte « révision » en cours
matiere.html          page d'une matière (liste de ses chapitres)
data.js               liste des cours (générée automatiquement, ne pas modifier à la main)
assets/               cours.css, cours.js (sommaire, KaTeX, coloration du pseudo-code, graphes), app.js
matieres/<matière>/   une page HTML par chapitre : 01-…html, 02-…html …
  _matiere.json       nom, icône, couleur, ordre de la matière
outils/maj.py         ajoute des pages et régénère data.js
outils/prepa.py       copie les exercices de TD dans les séances de révision
prepa/                révision des contrôles d'électronique et d'algèbre du 7 novembre (terminé, archivé)
prepa-algo/           révision du contrôle d'algo du samedi 14 novembre (2 h, tout le cours)
```

Ajouter une page de cours :
`python3 outils/maj.py ajouter <matière> fichier.html`. Le fichier est numéroté à la suite et la navigation est ajoutée automatiquement.

## 4. Format d'une page de cours (pour produire une page compatible)

Une page = **un seul fichier HTML complet**, en français, avec cette structure :

```html
<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ch. 2 — Polynômes</title>
<link rel="stylesheet" href="../../assets/cours.css">
<script src="../../assets/cours.js" defer></script>
</head>
<body>
<div class="mise-en-page">
<nav class="sommaire"></nav>          <!-- rempli automatiquement avec les <h2> -->
<div>
<header class="chap">
  <p class="surtitre">Algèbre générale · SM102 · Chapitre 2 · version simple</p>
  <h1>Polynômes</h1>
  <ul class="objectifs"><li>Objectif 1</li><li>Objectif 2</li></ul>
</header>
<main>
<section>
  <h2>Titre de partie</h2>
  <div class="bloc astuce"><h4>L'idée</h4><p>Explication simple + analogie + nombres concrets.</p></div>
  <div class="bloc def"><h4>Définition</h4><p>…</p></div>
  <div class="bloc prop"><h4>Propriété / théorème</h4><p>…</p></div>
  <div class="bloc methode"><h4>Méthode</h4><p>…</p></div>
  <div class="bloc piege"><h4>Piège</h4><p>…</p></div>
  <div class="exemple"><h4>Titre de l'exemple</h4>
    <div class="enonce"><p>Énoncé</p></div>
    <div class="correction">
      <ol class="etapes"><li><b>Étape 1 :</b> …</li><li><b>Étape 2 :</b> …</li></ol>
      <p class="res">Résultat final.</p>
    </div>
  </div>
</section>

<section>
  <h2>Exercices du TD2 corrigés</h2>
  <details class="exo">
    <summary><span class="tag">Ex. 1 ♦</span>Titre de l'exercice</summary>
    <div class="enonce"><p>Énoncé complet.</p></div>
    <div class="correction"><ol class="etapes"><li>…</li></ol><p class="res">…</p></div>
  </details>
</section>

<section>
  <h2>L'essentiel</h2>
  <div class="essentiel">   <!-- 4 à 6 petits blocs résumés -->
    <div class="bloc methode"><h4>…</h4><p>…</p></div>
    <div class="bloc piege"><h4>Pièges</h4><p>…</p></div>
  </div>
</section>
</main>
</div>
</div>
</body>
</html>
```

Détails techniques :
- **Maths** : KaTeX, avec `\( … \)` en ligne et `\[ … \]` en bloc. Macros disponibles : `\R \N \Z \Q \C \K` (ensembles), `\e`, `\i`, `\j` (le j des électriciens) et `\d`. Pas de `$…$`.
- **Pseudo-code** : `<pre class="algo">…</pre>`. La coloration est automatique. Il faut échapper `<` en `&lt;`.
- **Graphe de fonction** :
  - Écrire `<figure class="graphe" data-x="-3,4" data-y="-10,10" data-f="x**3-2*x**2" data-pts="1,0,p ; 2,0,o"></figure>`.
  - `data-f` est en syntaxe JavaScript : `**` pour la puissance (jamais `^`). Plusieurs courbes se séparent par `;`.
  - Dans `data-pts`, `p` = point plein et `o` = point ouvert.
  - Options : `data-pi="1"` (graduations en π) et `data-noms="f ; g"`.
- **Tableaux** : `<div class="tableau"><table>…</table></div>`. Ajouter `class="centre"` sur la table pour centrer.
- **Deux éléments côte à côte** : `<div class="cote">…</div>`.
- Les exercices marqués **♦** sont les prioritaires du TD.

## 5. Le style que je veux (très important)

- **Version simple** : chaque partie commence par un bloc « L'idée » avec une analogie de la vie courante et des **nombres concrets**.
- Des **exemples corrigés pas à pas**, avec des étapes très détaillées qui expliquent **pourquoi**, pas seulement comment. Une **vérification chiffrée** à la fin.
- Pour les exercices :
  - Un **indice** qui rappelle le cours directement sur place, pas un « va voir le cours ».
  - Une **correction très détaillée**, avec le résultat encadré et le piège à éviter.
- Les phrases sont courtes et les mots simples. Le vocabulaire technique est expliqué à sa première apparition.
- Les limites précisent toujours la variable : « quand n → +∞ ».
- Les exercices que tu inventes sont marqués « Exercice supplémentaire (créé pour ce site) », pour les distinguer de mes TD.
- **Tous les résultats chiffrés doivent être justes.** Vérifie-les : pour l'algo, exécute la trace, par exemple en Python.

## 6. Syntaxe du pseudo-code de mon cours d'algo (à respecter exactement)

```
Algorithme Nom
Variables :
    x, n : entier
    T[100] : Tableau de entier
Début
    x ← 5                               (* affectation *)
    Lire(n)
    Ecrire("x vaut ", x, "\NL")         (* "\NL" = retour à la ligne *)
    Si (x % 2 = 0 ET n > 0) alors
        ...
    Sinon
        ...
    Fin Si
    Selon (n)
        cas 1 : Ecrire("un")
        Sinon : Ecrire("autre")
    Fin Selon
    Pour i ← 1 à n Faire ... Fin Pour   (* à l'envers : Pour i ← n à 1 [Pas -1] Faire *)
    Tant que (condition) Faire ... Fin Tant que
    Répéter ... Tant que (condition)
Fin

Fonction nom(T : tableau de entier, n : entier) → entier
Paramètres copiés : T, n
Paramètres modifiés : aucun
Variables locales :
    i : entier
Début
    ...
    Retourner valeur
Fin
(* Procédure : pareil, sans "→ type" ni Retourner *)
```

- Types : entier, réel, caractère (`'a'`), chaîne (`"abc"`), booléen.
- Opérateurs : `/` (quotient entier) et `%` (reste) ; `=`, `≠`, `<`, `>`, `≤`, `≥` ; `ET`, `OU`, `NON`.
- Tableaux et chaînes : indices **de 1 à n**. Pour une chaîne, on utilise `longueur(s)`.
- Les chaînes sont en lecture seule. Pour en construire une : `res ← res + c`.

## 7. Les espaces de révision (`prepa/` et `prepa-algo/`)

Chaque espace de révision contient :
- **Un tableau de bord** :
  - un compte à rebours ;
  - la séance du jour et le planning ;
  - la progression par notion.
- **Des séances datées**, découpées en blocs chronométrés. Chaque séance contient :
  - des questions de rappel ;
  - des « Comprendre en 2 minutes » ;
  - des exercices avec indice caché et correction affichée après une tentative ;
  - une auto-évaluation ;
  - un résumé de fin de séance.
- **Une fiche** de formules ou de méthodes : chaque carte donne la formule ou le code, l'explication en mots, un exemple et le piège à éviter.
- **Des examens blancs chronométrés** notés sur 20 : correction automatique des résultats numériques et des QCM, grille d'auto-correction pour la rédaction.
- **« Mes erreurs »** : les erreurs que je note reviennent sous forme de mini-exercices quelques jours plus tard.

Côté technique :
- La progression est enregistrée dans le navigateur (localStorage).
- Le moteur commun est `prepa/prepa.js` + `prepa/prepa.css`.
- Chaque espace a son fichier de données `prepa-data.js` : dates, séances, notions et mini-exercices.

**En ce moment** : je révise le **contrôle d'algorithmique du samedi 14 novembre** (2 h, sur tout le cours).

## 8. Ce que j'attends de toi

- **Si je te pose une question de cours ou d'exercice** :
  - Explique simplement, avec un exemple chiffré.
  - Fais une correction étape par étape.
  - En algo, utilise la syntaxe de la partie 6.
- **Si je te demande une page** : donne un fichier HTML complet au format de la partie 4, dans le style de la partie 5.
- **Si je te demande des exercices** : pour chacun, un énoncé complet, un indice qui rappelle le cours, une correction détaillée et un résultat vérifié.
