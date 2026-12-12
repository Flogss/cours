# Refonte du site — ce qui reste à faire

État au 6 décembre 2026. Tout ce qui est listé dans « Fait » a été testé (tests automatiques + navigateur, bureau et largeur mobile).

## Fait

- **Moteur d'apprentissage** (`assets/moteur.js`) : répétition espacée (stabilité, difficulté), maîtrise par chapitre, priorités, séances entrelacées, plan des 7 jours, erreurs, migration des anciennes données. Testé : `node outils/test-moteur.js`.
- **Exercices d'abord** : bouton « Commencer les exercices » sur chaque chapitre ; lecteur d'exercices (indices en 5 niveaux, notion nécessaire, tuteur pas à pas, exemple résolu, bilan honnête, exercice semblable, boutons ChatGPT / Claude / Copier le contexte, sans clé API).
- **Page Révision** : tableau de bord (que travailler, préparation en fourchette, bilan, plan adaptatif, carte des compétences sur 7 dimensions, erreurs, examens blancs, modes, annales, sauvegarde), séance (QCM avec confiance, cartes, exercices), « Mes erreurs ».
- **Examen blanc** (chrono, sans aide, reprise, barème, note /20, points perdus, priorités, séance ciblée) et **diagnostic**.
- **Accueil** : bouton principal « Commencer ma séance ».
- **Cartes de mémoire** : 105 cartes (algèbre, analyse, électricité), dont une carte Feynman par chapitre, exemples chiffrés vérifiés.
- **Export / import** de toute la progression (Réglages ou page Révision).
- `outils/maj.py` régénère aussi la banque d'exercices.
- **Algèbre (DE du 12/12)** : les 29 exercices ♦ ont des liens vers la notion corrigés (`data-notions`) et 5 indices rédigés à la main ; les 45 exercices ♦ ont une correction en 9 parties ; les 88 mauvaises réponses de QCM ont une explication ; Euclide étendu est présenté avec le tableau (r_k, q_k, x_k, y_k) (méthode de la prof), sans remontée.
- Plus aucun « exemple du cours » ni renvoi « (Ex. n) » à la place d'une réponse : les corrections concernées (algèbre, analyse, physique) sont rédigées en entier et vérifiées.
- **Moteur adaptatif (phase 2)** :
  - compétences par notion (`Moteur.competences`) : « maîtrisée » = 2 exercices différents réussis sans aide, à 2 niveaux si possible, dernière tentative réussie, pas d'oubli ;
  - exercices de transfert obligatoires (`etat.tr`, `transfertPour`), ajoutés automatiquement après un exercice raté ou réussi avec aide ; validés seulement par un AUTRE exercice réussi sans aide ;
  - cible adaptée au type d'erreur (`cibleErreur`) : mémorisation → carte, compréhension → un cran plus simple, prérequis → exercice ciblé du chapitre précédent (`prerequisCible`) ;
  - le dernier examen blanc fait remonter les chapitres ratés ;
  - tableau de bord « Compétences (par notion) » qui distingue les réussites seul / avec aide, et mode « transferts » ;
  - testé par `node outils/test-moteur.js` (scénarios ajoutés) et dans le navigateur.
- **Formules lisibles** (`Cours.aerer` dans `core.js`) : dans les corrections et les énoncés, un calcul ou une sous-question par ligne, et formules jamais coupées.
- **Annales Ef'Réussite intégrées** comme exercices corrigés (niveau 6, 5 indices, sections « Exercices d'annales : … corrigé » avant « L'essentiel ») :
  - algèbre : DE 2025-26, 2024-25, 2023-24 ; RAT 2024-25, 2023-24 ;
  - analyse : DE 2025-26, 2024-25, 2023-24, 2022-23, 2021-22, 2019-20 (sujet seul) ; CE 2021-22 ;
  - physique : DE 2024-25, exercices 1 à 4 (l'exercice 5, une lecture de graphe, n'est pas encore lu) ;
  - électricité : DE 2025-26, « 2024-25 » (copie datée du 18/01/2024), 2023-24 (sujet seul), 2022-23, P1-PLUS 2023-24.
  - Corrections rédigées pour le site et chaque résultat vérifié en Python. Les erreurs repérées dans les corrigés officiels sont signalées dans la correction : signe en analyse 25-26 Ex III, valeur absolue en analyse 23-24 K, R_th (775 Ω au lieu de 265 Ω) et racine manquante en électricité 22-23 ; ln(sin x / x) pris égal à 1 en analyse CE 21-22 Ex4.
- **Phase 3 (finalisation)** :
  - explications « pourquoi c'est faux » pour les 606 mauvaises réponses de QCM (il en manquait 352 : analyse, Python, électricité, physique, algo) ;
  - extracteur : les 33 exercices des séances `prepa-python/` et les 16 questions de l'examen Python entrent dans la banque, rattachés à leur notion (fiche `prepa-python/formules.html`) ;
  - 77 cartes de mémoire ajoutées : physique 30, Python 25, algorithmique 22 ;
  - examen blanc « sujet type DE » : QCM sur 5 points et exercices rédigés sur 15, vrais exercices de DE des chapitres (drapeau `de` posé par l'extracteur), répartis par chapitre, du plus facile au plus long, barème d'un point par étape de correction, note et points perdus sur 20, corrigés de toutes les questions ;
  - diagnostic : deux QCM et un exercice court par chapitre (corrigé visible seulement après la tentative, auto-évaluation) ;
  - audit : plus aucun exercice sans notion (9 rattachés à la main) ; 5 exercices créés et vérifiés pour des notions sans exercice (TVI, Rolle / AF / L'Hôpital, Riemann, potentiels, bobine et condensateur) ;
  - corrections en 9 parties pour les 6 exercices ♦ d'électricité les 60 exercices ♦ d'analyse et les 41 exercices ♦ d'algèbre restants, les 8 de physique et les 2 de Python (DE compris), chaque « exercice semblable » vérifié en Python, 0 erreur KaTeX.

## Reste à faire (par priorité)

0. **Annales pas encore intégrées** (liens dans `revision/ressources.js`, lecture dans le navigateur intégré connecté à efreussite.fr) :
   - électricité : RAT 2025-26 (1039) et corrigé du DE 2023-24 (614), deux fichiers proposés seulement en téléchargement : le navigateur intégré ne les affiche pas et Safari n'est pas connecté à efreussite ;
   - analyse : DE 2020-21 en anglais (306), proposé seulement en téléchargement ;
   - physique : DE 2024-25 Ex 5 (417), puis 418/419, 423, 426/427, 421/422, 424/425 ;
   - Python : 836, 437/438, 432/433, 434/436, 439, 428 à 431.
   - Les annales au format QCM sont à ignorer (demande de l'utilisateur).

1. **Corrections en 9 parties** : faites pour tous les exercices ♦ (5 matières). À faire seulement pour les nouveaux exercices ♦ ajoutés plus tard.
2. **Notions sans aucun exercice** (à compléter par des exercices créés et vérifiés) : Python « paramètres par défaut » et « programme principal `__main__` », physique « référentiels ». Une soixantaine de notions n'ont qu'un exercice : pour elles, la maîtrise demande seulement de réussir celui-là, et le transfert se fait avec un autre exercice du même chapitre.
3. **Vrais sujets de DE pour l'examen blanc** : rien encore en physique et en Python (les annales n'y sont pas intégrées, voir point 0). L'examen Python n'utilise pour l'instant que l'examen blanc du site (`prepa-python/examen-python-a.html`). Dès qu'un exercice d'annale (étiquette « DE 24-25 … ») est ajouté à un chapitre, il entre automatiquement dans l'examen blanc.
4. **Barème des exercices de DE** : un point par étape de la correction du site, pas le barème officiel (inconnu). Les durées sont estimées (1 min 30 par QCM, environ 3 min par étape), pas les durées officielles des DE.
5. **Diagnostic** : l'exercice court est auto-évalué (« juste / en partie / faux ») : la note dépend de ton honnêteté.
6. **Vérifications non faites** :
   - sur un vrai téléphone ;
   - en ouvrant `revision/index.html` directement en `file://`. Le navigateur intégré ne peut pas lire une page locale, donc les tests ont été faits via le serveur local, avec les mêmes fichiers et les mêmes chemins relatifs.
7. **À unifier plus tard** : les anciens espaces `prepa/` gardent leur propre moteur (`prepa.js`, clé `prepa-controles-v1`), et le planning fixe (`planning-data.js`) coexiste avec le plan adaptatif.
8. **Limite connue** : le plan des 7 jours se base sur la maîtrise actuelle (il ne simule pas les progrès à venir). Il se recalcule chaque jour.
9. **Limites du moteur adaptatif** :
   - les prérequis sont définis chapitre par chapitre (`PRE`). Le site choisit la notion la plus fragile du chapitre prérequis, pas la notion exacte qui a bloqué (il n'existe pas encore de carte notion → notion) ;
   - un transfert ne peut se faire qu'avec un exercice existant : si une notion n'en a qu'un, il est validé par un autre exercice du même chapitre ;
