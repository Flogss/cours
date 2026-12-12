/* QCM d'algorithmique (pseudo-code du cours : ←, Pour, Tant que, tableaux indicés à partir de 1). Bonne réponse = 1er choix. */
(function (Q) {
  if (!Q) return;
  Q.ajouter("algorithmique", "Variables et conditions", "02-variables-operateurs-conditions", [
    { id: "v-echange", d: 2, q: "Que valent a et b à la fin ?", code: "a ← 3\nb ← 5\na ← a + b\nb ← a − b\na ← a − b",
      c: ["a = 5, b = 3", ["a = 3, b = 5", "Les trois affectations changent les valeurs. Trace : a = 3 + 5 = 8 ; b = 8 − 5 = 3 ; a = 8 − 3 = 5."], ["a = 8, b = 3", "On s'est arrêté avant la dernière ligne. a ← a − b donne a = 8 − 3 = 5."], ["a = 5, b = 8", "b est mis à jour à la deuxième ligne : b = a − b = 8 − 5 = 3, puis a = 8 − 3 = 5."]],
      e: "Trace : a = 8 ; puis b = 8 − 5 = 3 ; puis a = 8 − 3 = 5. Les deux valeurs ont été échangées sans variable temporaire.",
      rc: "Trace d'exécution : une colonne par variable, une ligne par instruction." },
    { id: "v-div-mod", q: "Que valent <code>17 div 5</code> et <code>17 mod 5</code> ?",
      c: ["3 et 2", ["2 et 3", "Inversés : 17 = 5 × 3 + 2, le quotient (div) est 3 et le reste (mod) est 2."], ["3,4 et 2", "div est la division ENTIÈRE : on garde 3, pas 3,4."], ["3 et 0", "Le reste n'est pas 0 : 5 × 3 = 15, il manque 2 pour arriver à 17. 17 mod 5 = 2."]],
      e: "17 = 5 × 3 + 2 : le quotient entier (div) est 3, le reste (mod) est 2.",
      rc: "a = b × (a div b) + (a mod b), avec 0 ≤ a mod b < b." },
    { id: "v-selon", q: "À quoi sert la structure <code>Selon … Cas …</code> ?",
      c: ["Choisir un traitement selon la valeur d'une variable parmi plusieurs cas", ["Répéter un bloc tant qu'une condition est vraie", "C'est le rôle de Tant que. Selon n'est pas une boucle : il choisit un seul cas selon la valeur d'une variable."], ["Parcourir un tableau", "Pour parcourir un tableau on utilise une boucle Pour. Selon choisit une branche parmi plusieurs valeurs."], ["Déclarer une constante", "Les constantes se déclarent dans l'en-tête de l'algorithme. Selon est une structure de choix."]],
      e: "Selon remplace une cascade de Si / Sinon Si quand on compare UNE variable à plusieurs valeurs précises.",
      rc: "Selon x : Cas 1 … Cas 2 … Autre cas … FinSelon." }
  ]);
  Q.ajouter("algorithmique", "Boucles", "03-boucles-trace-execution", [
    { id: "b-pas", q: "Combien de tours fait <code>Pour i de 1 à 10 pas de 2</code> ?",
      c: ["5", ["10", "On a ignoré le pas de 2. i prend 1, 3, 5, 7, 9 : 5 tours."], ["4", "On a oublié un tour : 1, 3, 5, 7, 9, ça fait 5 valeurs."], ["6", "La valeur suivante, 11, dépasse 10 : elle n'est pas faite. 1, 3, 5, 7, 9 donnent 5 tours."]],
      e: "i prend 1, 3, 5, 7, 9 (11 dépasse 10) : 5 tours.",
      rc: "Pour i de a à b pas de p : i = a, a + p, a + 2p… tant que i ≤ b." },
    { id: "b-repeter", q: "Quelle boucle exécute son bloc au moins une fois ?",
      c: ["Répéter … Jusqu'à", ["Tant que … Faire", "Tant que teste AVANT le premier tour : si la condition est fausse au départ, 0 tour."], ["Pour i de 1 à 0", "Avec une borne de fin plus petite que celle de début, la boucle Pour ne fait aucun tour."], ["Aucune", "Répéter … Jusqu'à teste la condition APRÈS le bloc : il est donc toujours exécuté au moins une fois."]],
      e: "Répéter fait le bloc puis teste la condition : au minimum un passage. Pratique pour redemander une saisie invalide.",
      rc: "Pour : nombre de tours connu. Tant que : test avant. Répéter : test après." },
    { id: "b-trace-somme", d: 2, q: "Que vaut s à la fin ?", code: "s ← 0\ni ← 1\nTant que i ≤ 4 Faire\n    s ← s + i × i\n    i ← i + 1\nFinTantque",
      c: ["30", ["14", "Le tour i = 4 est fait aussi (4 ≤ 4) : 1 + 4 + 9 + 16."], ["10", "On a additionné i au lieu de i × i : 1 + 2 + 3 + 4 = 10. Avec les carrés : 1 + 4 + 9 + 16 = 30."], ["16", "16 est seulement le dernier terme (4 × 4). s accumule tous les carrés : 1 + 4 + 9 + 16 = 30."]],
      e: "s = 1 + 4 + 9 + 16 = 30 (carrés de 1 à 4).",
      rc: "Bien vérifier le dernier tour : ≤ inclut la borne." }
  ]);
  Q.ajouter("algorithmique", "Tableaux", "04-tableaux", [
    { id: "t-max-init", d: 2, q: "Pour chercher le maximum d'un tableau T de n réels, on initialise <code>max</code> à :",
      c: ["T[1] (la première case)", ["0", "Si toutes les valeurs sont négatives, max resterait 0, qui n'est même pas dans le tableau."], ["T[n]", "Ça marcherait si la boucle comparait ensuite T[1] … T[n−1], mais la méthode attendue part de T[1] et compare avec T[2] … T[n]. L'important est de partir d'une valeur du tableau."], ["n", "n est la taille du tableau, pas une de ses valeurs. Si toutes les cases sont plus petites que n, on renverrait n à tort."]],
      e: "On part d'une vraie valeur du tableau, puis on compare avec T[2] … T[n].",
      rc: "Max/min : initialiser avec le premier élément, pas avec 0." },
    { id: "t-recherche", q: "Recherche séquentielle d'une valeur absente dans un tableau de n cases : combien de comparaisons ?",
      c: ["n", ["1", "Une seule comparaison suffit seulement si la valeur est dans la première case. Absente, il faut tout regarder : n comparaisons."], ["n / 2", "n / 2 est le nombre moyen de comparaisons quand la valeur est présente. Absente, on parcourt les n cases."], ["n²", "La recherche séquentielle parcourt le tableau une seule fois : au plus n comparaisons."]],
      e: "Il faut regarder toutes les cases avant de conclure que la valeur n'y est pas.",
      rc: "Recherche séquentielle : n comparaisons au pire." },
    { id: "t-matrice", q: "Combien de cases a une matrice M de 3 lignes et 4 colonnes, et comment la parcourir ?",
      c: ["12 cases, avec deux boucles Pour imbriquées (lignes puis colonnes)", ["7 cases, avec une seule boucle", "On a additionné 3 + 4. Une matrice a lignes × colonnes = 12 cases, et il faut deux boucles imbriquées."], ["12 cases, avec une seule boucle de 1 à 3", "Une boucle de 1 à 3 ne parcourt que les lignes. Il faut une seconde boucle, de 1 à 4, pour les colonnes."], ["34 cases", "On a collé 3 et 4. Le nombre de cases est 3 × 4 = 12."]],
      e: "3 × 4 = 12. Pour i de 1 à 3 (lignes), Pour j de 1 à 4 (colonnes) : M[i][j].",
      rc: "Matrice n × m : n × m cases, double boucle." }
  ]);
  Q.ajouter("algorithmique", "Fonctions et procédures", "06-fonctions-procedures", [
    { id: "p-copie", d: 2, q: "Une procédure reçoit un entier x passé par valeur (copié) et fait x ← x + 1. Après l'appel, la variable de l'appelant :",
      c: ["n'a pas changé", ["a augmenté de 1", "Ce serait le cas avec un passage par adresse. Par valeur, la procédure modifie une copie : la variable de l'appelant ne bouge pas."], ["vaut 0", "Rien ne remet la variable à 0. Passée par valeur, elle garde exactement sa valeur d'avant l'appel."], ["provoque une erreur", "Modifier un paramètre passé par valeur est permis : on modifie la copie, sans erreur ni effet sur l'appelant."]],
      e: "Passage par valeur : la procédure travaille sur une copie. Pour modifier la variable de l'appelant, il faut un paramètre modifié (par adresse / en entrée-sortie).",
      rc: "Paramètre copié : modifications invisibles dehors. Paramètre modifié : visibles." }
  ]);
})(typeof window !== "undefined" ? window.QCM : globalThis.QCM);
