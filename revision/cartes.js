/* Cartes de mémoire (créées pour ce site) : rappel actif des formules, définitions, propriétés et méthodes,
   + une carte « Feynman » par chapitre (expliquer avec ses mots, puis cocher les points clés).
   Utilisées par la page Révision (séance du jour, mode « Cartes de mémoire »). Notions limitées à ce qui est dans tes chapitres ;
   notations de tes cours (\j en électricité, [n] pour les congruences). Exemples chiffrés vérifiés par calcul.
   Format : Moteur.ajouterCartes(matière, chapitre, fichier, [{ id, t: formule|def|prop|methode|feynman, q, r, p: [points clés] }]) */
(function (M) {
  if (!M) return;

  /* ======================= ALGÈBRE ======================= */
  M.ajouterCartes("algebre", "Nombres complexes", "01-nombres-complexes", [
    { id: "cx-module", t: "formule", q: "Module de \\(z = a + ib\\) ?", r: "\\(|z| = \\sqrt{a^2 + b^2}\\) : la distance de \\(z\\) à l'origine. Exemple : \\(|3 + 4i| = \\sqrt{9 + 16} = 5\\)." },
    { id: "cx-expo", t: "formule", q: "Que vaut \\(e^{i\\theta}\\) ? Forme exponentielle de \\(z\\) ?", r: "\\(e^{i\\theta} = \\cos\\theta + i\\sin\\theta\\). Tout \\(z \\ne 0\\) s'écrit \\(z = re^{i\\theta}\\) avec \\(r = |z|\\) et \\(\\theta = \\arg z\\)." },
    { id: "cx-moivre", t: "formule", q: "Formule de Moivre ?", r: "\\((\\cos\\theta + i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)\\), c'est-à-dire \\((e^{i\\theta})^n = e^{in\\theta}\\)." },
    { id: "cx-produit", t: "prop", q: "Module et argument d'un produit \\(zz'\\) ?", r: "\\(|zz'| = |z| \\times |z'|\\) et \\(\\arg(zz') = \\arg z + \\arg z'\\) (à \\(2\\pi\\) près) : on multiplie les distances, on ajoute les angles." },
    { id: "cx-inverse", t: "methode", q: "Comment écrire \\(\\dfrac{1}{a + ib}\\) sous la forme algébrique ?", r: "Multiplier en haut et en bas par le conjugué \\(a - ib\\) : \\(\\dfrac{a - ib}{a^2 + b^2}\\). Exemple : \\(\\dfrac{1}{1 + i} = \\dfrac{1 - i}{2}\\)." },
    { id: "cx-delta", t: "methode", q: "Résoudre \\(az^2 + bz + c = 0\\) (coefficients réels) quand \\(\\Delta \\lt 0\\) ?", r: "\\(z = \\dfrac{-b \\pm i\\sqrt{-\\Delta}}{2a}\\) : deux racines conjuguées. Exemple : \\(z^2 - 6z + 13 = 0\\), \\(\\Delta = -16\\), \\(z = 3 \\pm 2i\\)." },
    { id: "cx-unite", t: "formule", q: "Racines \\(n\\)-ièmes de l'unité ?", r: "\\(\\omega_k = e^{2ik\\pi/n}\\) pour \\(k = 0, 1, \\dots, n - 1\\) : \\(n\\) points régulièrement espacés sur le cercle de rayon 1." },
    { id: "cx-feynman", t: "feynman", q: "Explique avec tes mots pourquoi multiplier par \\(i\\) fait tourner un point d'un quart de tour.", r: "<p>Voici ce qu'une bonne explication doit contenir.</p>",
      p: ["\\(i = e^{i\\pi/2}\\) : module 1, argument \\(\\pi/2\\)", "Multiplier des complexes : on multiplie les modules et on ajoute les arguments", "Donc le point garde sa distance à l'origine et tourne de \\(\\pi/2\\) (90°)", "Un exemple : \\(i \\times 1 = i\\), le point (1 ; 0) va en (0 ; 1)"] }
  ]);
  M.ajouterCartes("algebre", "Polynômes", "02-polynomes", [
    { id: "po-racine", t: "prop", q: "\\(a\\) est racine de \\(P\\) : qu'est-ce que ça donne pour la factorisation ?", r: "\\(P(a) = 0 \\iff (X - a)\\) divise \\(P\\), c'est-à-dire \\(P = (X - a)Q\\)." },
    { id: "po-multiplicite", t: "prop", q: "Racine \\(a\\) de multiplicité \\(m\\) : caractérisation avec les dérivées ?", r: "\\(P(a) = P'(a) = \\dots = P^{(m-1)}(a) = 0\\) et \\(P^{(m)}(a) \\ne 0\\)." },
    { id: "po-somme-produit", t: "formule", q: "Somme et produit des racines de \\(aX^2 + bX + c\\) ?", r: "\\(x_1 + x_2 = -\\dfrac{b}{a}\\) et \\(x_1x_2 = \\dfrac{c}{a}\\). Exemple : \\(X^2 - 5X + 6\\) : racines 2 et 3, somme 5, produit 6." },
    { id: "po-division", t: "def", q: "Division euclidienne de \\(A\\) par \\(B\\) : que trouve-t-on ?", r: "Un unique couple \\((Q, R)\\) avec \\(A = BQ + R\\) et \\(\\deg R \\lt \\deg B\\)." },
    { id: "po-irr-r", t: "prop", q: "Quels sont les polynômes irréductibles dans \\(\\R[X]\\) ? dans \\(\\C[X]\\) ?", r: "Dans \\(\\R[X]\\) : ceux de degré 1 et ceux de degré 2 avec \\(\\Delta \\lt 0\\). Dans \\(\\C[X]\\) : seulement ceux de degré 1." },
    { id: "po-conjugue", t: "prop", q: "\\(P\\) à coefficients réels et \\(z\\) racine complexe de \\(P\\) : que dire de \\(\\bar z\\) ?", r: "\\(\\bar z\\) est aussi racine de \\(P\\) (avec la même multiplicité)." },
    { id: "po-elements-simples", t: "methode", q: "Décomposer \\(\\dfrac{1}{x(x + 1)}\\) en éléments simples ?", r: "On cherche \\(\\dfrac{a}{x} + \\dfrac{b}{x + 1}\\). \\(a\\) : cacher \\(x\\) et remplacer \\(x\\) par 0 → \\(a = 1\\) ; \\(b\\) : cacher \\(x + 1\\) et remplacer \\(x\\) par −1 → \\(b = -1\\). Donc \\(\\dfrac{1}{x} - \\dfrac{1}{x + 1}\\)." },
    { id: "po-feynman", t: "feynman", q: "Explique comment factoriser \\(P = X^3 - 4X^2 + X + 6\\).", r: "<p>Factorisation : \\(P = (X + 1)(X - 2)(X - 3)\\).</p>",
      p: ["Chercher une racine évidente parmi les diviseurs de 6 : \\(P(-1) = -1 - 4 - 1 + 6 = 0\\)", "Donc \\(X + 1\\) divise \\(P\\) ; la division donne \\(X^2 - 5X + 6\\)", "Factoriser le second degré : racines 2 et 3", "Vérifier en redéveloppant \\((X + 1)(X - 2)(X - 3)\\)"] }
  ]);
  M.ajouterCartes("algebre", "Arithmétique", "03-arithmetique", [
    { id: "ar-euclide", t: "methode", q: "Comment calculer \\(\\mathrm{PGCD}(a, b)\\) avec l'algorithme d'Euclide ?", r: "\\(\\mathrm{PGCD}(a, b) = \\mathrm{PGCD}(b, r)\\) où \\(r\\) est le reste de \\(a\\) par \\(b\\) ; on recommence ; le dernier reste non nul est le PGCD. Exemple : \\(84 = 2 \\times 36 + 12\\), \\(36 = 3 \\times 12 + 0\\) → PGCD = 12." },
    { id: "ar-bezout", t: "prop", q: "Théorème de Bézout ?", r: "\\(a\\) et \\(b\\) sont premiers entre eux \\(\\iff\\) il existe \\(u, v \\in \\Z\\) tels que \\(au + bv = 1\\). (Plus généralement \\(au + bv = \\mathrm{PGCD}(a, b)\\) a des solutions.)" },
    { id: "ar-gauss", t: "prop", q: "Lemme de Gauss ?", r: "Si \\(a\\) divise \\(bc\\) et que \\(a\\) est premier avec \\(b\\), alors \\(a\\) divise \\(c\\)." },
    { id: "ar-ppcm", t: "formule", q: "Lien entre PGCD et PPCM ?", r: "\\(\\mathrm{PGCD}(a, b) \\times \\mathrm{PPCM}(a, b) = ab\\) (pour \\(a, b \\gt 0\\)). Exemple : \\(12 \\times 252 = 84 \\times 36 = 3024\\)." },
    { id: "ar-congruence", t: "def", q: "Que veut dire \\(a \\equiv b\\ [n]\\) ?", r: "\\(n\\) divise \\(a - b\\) : \\(a\\) et \\(b\\) ont le même reste dans la division par \\(n\\). On peut additionner et multiplier des congruences (et élever à une puissance)." },
    { id: "ar-fermat", t: "prop", q: "Petit théorème de Fermat ?", r: "Si \\(p\\) est premier et ne divise pas \\(a\\) : \\(a^{p-1} \\equiv 1\\ [p]\\). Exemple : \\(2^{10} \\equiv 1\\ [11]\\)." },
    { id: "ar-diophante", t: "methode", q: "Trouver une solution particulière de \\(ax + by = c\\) ?", r: "Il en existe si et seulement si \\(\\mathrm{PGCD}(a, b)\\) divise \\(c\\). On remonte l'algorithme d'Euclide pour écrire le PGCD sous la forme \\(au + bv\\), puis on multiplie par \\(c / \\mathrm{PGCD}\\)." },
    { id: "ar-feynman", t: "feynman", q: "Explique pourquoi \\(\\mathrm{PGCD}(a, b) = \\mathrm{PGCD}(b, r)\\), où \\(r\\) est le reste de \\(a\\) par \\(b\\).", r: "<p>C'est ce qui justifie l'algorithme d'Euclide.</p>",
      p: ["On écrit \\(a = bq + r\\)", "Un diviseur commun de \\(a\\) et \\(b\\) divise \\(a - bq = r\\)", "Un diviseur commun de \\(b\\) et \\(r\\) divise \\(bq + r = a\\)", "Mêmes diviseurs communs, donc même PGCD (exemple : PGCD(84, 36) = PGCD(36, 12) = 12)"] }
  ]);
  M.ajouterCartes("algebre", "Logique, ensembles et applications", "04-logique-ensembles", [
    { id: "lo-neg-pourtout", t: "prop", q: "Négation de « \\(\\forall x,\\ P(x)\\) » ? et de « \\(\\exists x,\\ P(x)\\) » ?", r: "« \\(\\exists x,\\ \\text{non } P(x)\\) » et « \\(\\forall x,\\ \\text{non } P(x)\\) » : on échange \\(\\forall\\) et \\(\\exists\\) et on nie la fin." },
    { id: "lo-demorgan", t: "prop", q: "Négation de « P et Q » ? de « P ou Q » ?", r: "« non P ou non Q » ; « non P et non Q » (lois de De Morgan)." },
    { id: "lo-implication", t: "prop", q: "Quand « P ⇒ Q » est-elle fausse ? Quelle est sa négation ?", r: "Seulement quand P est vraie et Q fausse. Sa négation est donc « P et non Q »." },
    { id: "lo-contraposee", t: "def", q: "Contraposée et réciproque de « P ⇒ Q » ?", r: "Contraposée : « non Q ⇒ non P », équivalente à P ⇒ Q. Réciproque : « Q ⇒ P », qui peut être fausse même si P ⇒ Q est vraie." },
    { id: "lo-injective", t: "def", q: "Application injective ? surjective ?", r: "Injective : \\(f(x) = f(x') \\Rightarrow x = x'\\) (au plus un antécédent). Surjective : tout \\(y\\) de l'arrivée a au moins un antécédent. Les deux : bijective." },
    { id: "lo-ensembles", t: "prop", q: "Complémentaire de \\(A \\cup B\\) ? de \\(A \\cap B\\) ?", r: "\\(\\overline{A \\cup B} = \\overline{A} \\cap \\overline{B}\\) et \\(\\overline{A \\cap B} = \\overline{A} \\cup \\overline{B}\\)." },
    { id: "lo-feynman", t: "feynman", q: "Explique la différence entre « \\(\\forall x,\\ \\exists y,\\ y \\gt x\\) » et « \\(\\exists y,\\ \\forall x,\\ y \\gt x\\) » (dans \\(\\R\\)).", r: "<p>La première est vraie, la seconde est fausse.</p>",
      p: ["Avec « ∀x ∃y », y peut dépendre de x (prendre y = x + 1)", "Avec « ∃y ∀x », il faut UN même y plus grand que tous les réels", "Un tel y n'existe pas (x = y donnerait y > y)", "L'ordre des quantificateurs change le sens de la phrase"] }
  ]);

  /* ======================= ANALYSE ======================= */
  M.ajouterCartes("analyse", "Fonctions réelles d'une variable réelle", "01-fonctions-reelles", [
    { id: "fo-domaine", t: "methode", q: "Les trois contraintes à vérifier pour trouver un domaine de définition ?", r: "Racine carrée : \\(\\sqrt{u}\\) demande \\(u \\ge 0\\). Logarithme : \\(\\ln u\\) demande \\(u \\gt 0\\). Dénominateur : jamais égal à 0." },
    { id: "fo-parite", t: "def", q: "Fonction paire ? impaire ?", r: "Domaine symétrique et \\(f(-x) = f(x)\\) : paire (courbe symétrique par rapport à l'axe des ordonnées). \\(f(-x) = -f(x)\\) : impaire (symétrique par rapport à l'origine)." },
    { id: "fo-periode", t: "def", q: "Fonction périodique de période \\(T\\) ?", r: "\\(f(x + T) = f(x)\\) pour tout \\(x\\). Exemple : \\(\\cos\\) et \\(\\sin\\) sont \\(2\\pi\\)-périodiques." },
    { id: "fo-ln", t: "formule", q: "\\(\\ln(ab)\\), \\(\\ln\\dfrac{a}{b}\\), \\(\\ln(a^n)\\) ?", r: "\\(\\ln a + \\ln b\\) ; \\(\\ln a - \\ln b\\) ; \\(n\\ln a\\) (pour \\(a, b \\gt 0\\))." },
    { id: "fo-exp", t: "formule", q: "\\(e^{a + b}\\), \\(e^{-a}\\), \\((e^a)^n\\) ?", r: "\\(e^a \\times e^b\\) ; \\(\\dfrac{1}{e^a}\\) ; \\(e^{na}\\)." },
    { id: "fo-bijection", t: "def", q: "Fonction bijective de \\(I\\) sur \\(J\\) ?", r: "Tout \\(y \\in J\\) a exactement un antécédent dans \\(I\\) ; on peut alors définir la réciproque \\(f^{-1}\\) (courbe symétrique par rapport à la droite \\(y = x\\))." },
    { id: "fo-feynman", t: "feynman", q: "Explique comment trouver le domaine de \\(f(x) = \\dfrac{\\ln(x - 1)}{x - 3}\\).", r: "<p>\\(D = \\left]1 ; 3\\right[ \\cup \\left]3 ; +\\infty\\right[\\).</p>",
      p: ["Le logarithme impose \\(x - 1 \\gt 0\\), donc \\(x \\gt 1\\)", "Le dénominateur impose \\(x \\ne 3\\)", "On croise les deux : \\(]1 ; 3[ \\cup ]3 ; +\\infty[\\)", "Méthode : lister chaque contrainte (racine, ln, dénominateur), puis les croiser"] }
  ]);
  M.ajouterCartes("analyse", "Suites : monotonie et limites", "02-suites-limites", [
    { id: "su-monotonie", t: "methode", q: "Comment étudier le sens de variation d'une suite ?", r: "Étudier le signe de \\(u_{n+1} - u_n\\). Si tous les termes sont strictement positifs, on peut aussi comparer \\(\\dfrac{u_{n+1}}{u_n}\\) à 1." },
    { id: "su-gendarmes", t: "prop", q: "Théorème des gendarmes ?", r: "Si \\(v_n \\le u_n \\le w_n\\) et si \\(v_n\\) et \\(w_n\\) tendent vers la même limite \\(\\ell\\), alors \\(u_n \\to \\ell\\)." },
    { id: "su-qn", t: "formule", q: "Limite de \\(q^n\\) selon \\(q\\) ?", r: "0 si \\(|q| \\lt 1\\) ; 1 si \\(q = 1\\) ; \\(+\\infty\\) si \\(q \\gt 1\\) ; pas de limite si \\(q \\le -1\\)." },
    { id: "su-fi", t: "def", q: "Quelles sont les formes indéterminées ?", r: "\\(\\infty - \\infty\\), \\(0 \\times \\infty\\), \\(\\dfrac{\\infty}{\\infty}\\), \\(\\dfrac{0}{0}\\) : il faut transformer l'expression (factoriser, quantité conjuguée…)." },
    { id: "su-dominant", t: "methode", q: "Limite de \\(\\dfrac{3n^2 + 1}{n^2 - n}\\) ?", r: "Factoriser par le terme dominant en haut et en bas : \\(\\dfrac{3 + 1/n^2}{1 - 1/n} \\to 3\\). La limite d'une fraction de polynômes est celle du rapport des termes de plus haut degré." },
    { id: "su-feynman", t: "feynman", q: "Explique pourquoi \\(\\dfrac{3n^2 + 1}{n^2 - n}\\) tend vers 3.", r: "<p>Factorisation par le terme dominant.</p>",
      p: ["C'est une forme \\(\\infty/\\infty\\) : on ne peut pas conclure directement", "On factorise par \\(n^2\\) : \\(\\dfrac{3 + 1/n^2}{1 - 1/n}\\)", "\\(1/n^2 \\to 0\\) et \\(1/n \\to 0\\)", "Donc la limite vaut \\(3/1 = 3\\)"] }
  ]);
  M.ajouterCartes("analyse", "Suites récurrentes et adjacentes", "03-suites-recurrentes-adjacentes", [
    { id: "sr-arith", t: "formule", q: "Suite arithmétique de raison \\(r\\) : terme général et somme ?", r: "\\(u_n = u_0 + nr\\) ; \\(u_0 + u_1 + \\dots + u_n = (n + 1)\\dfrac{u_0 + u_n}{2}\\) (nombre de termes × moyenne du premier et du dernier)." },
    { id: "sr-geo", t: "formule", q: "Suite géométrique de raison \\(q \\ne 1\\) : terme général et somme ?", r: "\\(u_n = u_0q^n\\) ; \\(u_0 + u_1 + \\dots + u_n = u_0\\dfrac{1 - q^{n+1}}{1 - q}\\)." },
    { id: "sr-recurrence", t: "methode", q: "Les trois étapes d'une démonstration par récurrence ?", r: "Initialisation : vrai au premier rang. Hérédité : si c'est vrai au rang \\(n\\), alors c'est vrai au rang \\(n + 1\\). Conclusion : vrai pour tout \\(n\\)." },
    { id: "sr-arithgeo", t: "methode", q: "Suite \\(u_{n+1} = au_n + b\\) avec \\(a \\ne 1\\) : comment trouver \\(u_n\\) ?", r: "Point fixe \\(\\ell = \\dfrac{b}{1 - a}\\) ; \\(v_n = u_n - \\ell\\) est géométrique de raison \\(a\\) ; donc \\(u_n = \\ell + a^n(u_0 - \\ell)\\)." },
    { id: "sr-monotone", t: "prop", q: "Théorème de la limite monotone ?", r: "Une suite croissante et majorée converge ; une suite décroissante et minorée converge." },
    { id: "sr-adjacentes", t: "def", q: "Suites adjacentes ?", r: "L'une croissante, l'autre décroissante, et \\(v_n - u_n \\to 0\\). Alors elles convergent vers la même limite." },
    { id: "sr-pointfixe", t: "prop", q: "\\(u_{n+1} = f(u_n)\\) converge vers \\(\\ell\\) et \\(f\\) est continue : que vérifie \\(\\ell\\) ?", r: "\\(\\ell = f(\\ell)\\) : la limite est un point fixe de \\(f\\)." },
    { id: "sr-feynman", t: "feynman", q: "Explique pourquoi la suite \\(u_{n+1} = 0{,}5\\,u_n + 3\\), \\(u_0 = 2\\), tend vers 6.", r: "<p>\\(u_n = 6 - 4 \\times 0{,}5^n\\).</p>",
      p: ["Point fixe : \\(\\ell = 0{,}5\\ell + 3\\) donne \\(\\ell = 6\\)", "\\(v_n = u_n - 6\\) vérifie \\(v_{n+1} = 0{,}5\\,v_n\\) : suite géométrique, \\(v_0 = -4\\)", "Donc \\(u_n = 6 - 4 \\times 0{,}5^n\\)", "\\(0{,}5^n \\to 0\\) car \\(|0{,}5| \\lt 1\\), donc \\(u_n \\to 6\\)"] }
  ]);
  M.ajouterCartes("analyse", "Limites et continuité des fonctions", "04-limites-continuite", [
    { id: "li-croissances", t: "prop", q: "Croissances comparées en \\(+\\infty\\) ?", r: "Pour \\(a \\gt 0\\) : \\(\\dfrac{\\ln x}{x^a} \\to 0\\) et \\(\\dfrac{e^x}{x^a} \\to +\\infty\\). L'exponentielle l'emporte sur les puissances, qui l'emportent sur le logarithme." },
    { id: "li-usuelles", t: "formule", q: "Limites en 0 de \\(\\dfrac{\\sin x}{x}\\), \\(\\dfrac{e^x - 1}{x}\\), \\(\\dfrac{\\ln(1 + x)}{x}\\) ?", r: "Toutes valent 1 (ce sont des taux d'accroissement en 0)." },
    { id: "li-continuite", t: "def", q: "\\(f\\) est continue en \\(a\\) si… ?", r: "\\(\\lim\\limits_{x \\to a} f(x) = f(a)\\) : on peut tracer la courbe sans lever le crayon en \\(a\\)." },
    { id: "li-asymptotes", t: "def", q: "Asymptote horizontale ? verticale ?", r: "Horizontale \\(y = \\ell\\) si \\(f(x) \\to \\ell\\) en \\(\\pm\\infty\\). Verticale \\(x = a\\) si \\(f(x) \\to \\pm\\infty\\) quand \\(x \\to a\\)." },
    { id: "li-oblique", t: "methode", q: "Trouver une asymptote oblique \\(y = ax + b\\) ?", r: "\\(a = \\lim \\dfrac{f(x)}{x}\\), puis \\(b = \\lim\\,(f(x) - ax)\\) ; c'est une asymptote si \\(f(x) - (ax + b) \\to 0\\)." },
    { id: "li-tvi", t: "prop", q: "Théorème des valeurs intermédiaires ?", r: "Si \\(f\\) est continue sur \\([a, b]\\), elle prend toutes les valeurs entre \\(f(a)\\) et \\(f(b)\\). Si de plus \\(f\\) est strictement monotone, la solution de \\(f(x) = k\\) est unique." },
    { id: "li-feynman", t: "feynman", q: "Explique pourquoi \\(x^3 + x - 1 = 0\\) a exactement une solution dans \\([0, 1]\\).", r: "<p>TVI + stricte monotonie.</p>",
      p: ["\\(f(x) = x^3 + x - 1\\) est continue (polynôme)", "\\(f(0) = -1 \\lt 0\\) et \\(f(1) = 1 \\gt 0\\) : 0 est entre les deux", "TVI : au moins une solution dans \\([0, 1]\\)", "\\(f'(x) = 3x^2 + 1 \\gt 0\\) : \\(f\\) strictement croissante, donc une seule"] }
  ]);
  M.ajouterCartes("analyse", "Dérivées et développements limités", "05-derivees-developpements-limites", [
    { id: "de-produit", t: "formule", q: "Dérivées de \\(uv\\) et de \\(\\dfrac{u}{v}\\) ?", r: "\\((uv)' = u'v + uv'\\) ; \\(\\left(\\dfrac{u}{v}\\right)' = \\dfrac{u'v - uv'}{v^2}\\)." },
    { id: "de-compo", t: "formule", q: "Dérivée de \\(f(u(x))\\) ? Cas de \\(e^u\\) et \\(\\ln u\\) ?", r: "\\(u'(x)\\,f'(u(x))\\). Donc \\((e^u)' = u'e^u\\) et \\((\\ln u)' = \\dfrac{u'}{u}\\)." },
    { id: "de-tangente", t: "formule", q: "Équation de la tangente à la courbe de \\(f\\) en \\(a\\) ?", r: "\\(y = f'(a)(x - a) + f(a)\\)." },
    { id: "de-rolle", t: "prop", q: "Théorème de Rolle ?", r: "\\(f\\) continue sur \\([a, b]\\), dérivable sur \\(]a, b[\\) et \\(f(a) = f(b)\\) : il existe \\(c \\in ]a, b[\\) tel que \\(f'(c) = 0\\)." },
    { id: "de-taf", t: "prop", q: "Égalité des accroissements finis ?", r: "\\(f\\) continue sur \\([a, b]\\), dérivable sur \\(]a, b[\\) : il existe \\(c \\in ]a, b[\\) tel que \\(f(b) - f(a) = f'(c)(b - a)\\)." },
    { id: "de-dl2", t: "formule", q: "DL en 0 à l'ordre 2 de \\(e^x\\), \\(\\ln(1 + x)\\), \\(\\cos x\\) ?", r: "\\(e^x = 1 + x + \\dfrac{x^2}{2} + o(x^2)\\) ; \\(\\ln(1 + x) = x - \\dfrac{x^2}{2} + o(x^2)\\) ; \\(\\cos x = 1 - \\dfrac{x^2}{2} + o(x^2)\\)." },
    { id: "de-dl3", t: "formule", q: "DL en 0 à l'ordre 3 de \\(\\dfrac{1}{1 - x}\\) et de \\(\\sin x\\) ?", r: "\\(\\dfrac{1}{1 - x} = 1 + x + x^2 + x^3 + o(x^3)\\) ; \\(\\sin x = x - \\dfrac{x^3}{6} + o(x^3)\\)." },
    { id: "de-hopital", t: "methode", q: "Règle de L'Hôpital (forme 0/0 en \\(a\\)) ?", r: "Si \\(f(a) = g(a) = 0\\) et \\(\\dfrac{f'(x)}{g'(x)} \\to \\ell\\) quand \\(x \\to a\\), alors \\(\\dfrac{f(x)}{g(x)} \\to \\ell\\)." },
    { id: "de-feynman", t: "feynman", q: "Explique comment calculer \\(\\lim\\limits_{x \\to 0} \\dfrac{e^x - 1 - x}{x^2}\\) avec un développement limité.", r: "<p>La limite vaut \\(\\dfrac{1}{2}\\).</p>",
      p: ["C'est une forme \\(0/0\\)", "DL de \\(e^x\\) à l'ordre 2 : \\(1 + x + \\dfrac{x^2}{2} + o(x^2)\\)", "Le numérateur vaut \\(\\dfrac{x^2}{2} + o(x^2)\\)", "On divise par \\(x^2\\) : \\(\\dfrac{1}{2} + o(1) \\to \\dfrac{1}{2}\\)"] }
  ]);
  M.ajouterCartes("analyse", "Primitives et intégrales", "06-primitives-integrales", [
    { id: "pr-puissance", t: "formule", q: "Primitive de \\(x^n\\) (\\(n \\ne -1\\)) ? de \\(\\dfrac{1}{x}\\) ?", r: "\\(\\dfrac{x^{n+1}}{n + 1}\\) ; \\(\\ln|x|\\)." },
    { id: "pr-forme-u", t: "formule", q: "Primitives de \\(u'u^n\\) (\\(n \\ne -1\\)), \\(\\dfrac{u'}{u}\\), \\(u'e^u\\) ?", r: "\\(\\dfrac{u^{n+1}}{n + 1}\\) ; \\(\\ln|u|\\) ; \\(e^u\\)." },
    { id: "pr-trigo", t: "formule", q: "Primitives de \\(\\cos x\\) et de \\(\\sin x\\) ?", r: "\\(\\sin x\\) et \\(-\\cos x\\) (dérive pour vérifier : \\((-\\cos x)' = \\sin x\\))." },
    { id: "pr-fondamental", t: "prop", q: "Calculer \\(\\int_a^b f(x)\\,dx\\) avec une primitive ?", r: "Si \\(F\\) est une primitive de \\(f\\) (continue) : \\(\\int_a^b f(x)\\,dx = F(b) - F(a)\\)." },
    { id: "pr-ipp", t: "formule", q: "Formule de l'intégration par parties ?", r: "\\(\\int_a^b u'v = \\big[uv\\big]_a^b - \\int_a^b uv'\\)." },
    { id: "pr-ipp-choix", t: "methode", q: "IPP : que choisir comme \\(v\\) (le facteur qu'on dérive) ?", r: "Ce qui se simplifie en dérivant : un polynôme, ou \\(\\ln x\\). Exemple : \\(\\int xe^x\\,dx\\) avec \\(v = x\\), \\(u' = e^x\\) : \\(xe^x - e^x\\)." },
    { id: "pr-changement", t: "methode", q: "Changement de variable \\(t = u(x)\\) dans une intégrale ?", r: "\\(\\int_a^b f(u(x))\\,u'(x)\\,dx = \\int_{u(a)}^{u(b)} f(t)\\,dt\\) : on remplace \\(u(x)\\) par \\(t\\), \\(u'(x)\\,dx\\) par \\(dt\\), et on change les bornes." },
    { id: "pr-feynman", t: "feynman", q: "Explique de deux façons pourquoi \\(\\int_0^1 2x\\,dx = 1\\).", r: "<p>Par une primitive et par une aire.</p>",
      p: ["Une primitive de \\(2x\\) est \\(x^2\\)", "\\(\\int_0^1 2x\\,dx = 1^2 - 0^2 = 1\\)", "L'intégrale est l'aire sous la droite \\(y = 2x\\) entre 0 et 1", "C'est un triangle de base 1 et de hauteur 2 : aire \\(= 1 \\times 2 / 2 = 1\\)"] }
  ]);

  /* ======================= ÉLECTRICITÉ ======================= */
  M.ajouterCartes("electricite", "Dipôles, générateurs et associations", "01-dipoles-et-associations", [
    { id: "di-ohm", t: "formule", q: "Loi d'Ohm (convention récepteur) ? Unités ?", r: "\\(U = RI\\) : \\(U\\) en volts (V), \\(R\\) en ohms (Ω), \\(I\\) en ampères (A)." },
    { id: "di-assoc", t: "formule", q: "Résistance équivalente de \\(R_1\\) et \\(R_2\\) en série ? en parallèle ?", r: "Série : \\(R_1 + R_2\\). Parallèle : \\(\\dfrac{1}{R_{eq}} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2}\\), soit \\(R_{eq} = \\dfrac{R_1R_2}{R_1 + R_2}\\). Exemple : 6 Ω ∥ 3 Ω = 18/9 = 2 Ω." },
    { id: "di-conventions", t: "def", q: "Convention récepteur et convention générateur ?", r: "Récepteur : flèches de \\(U\\) et de \\(I\\) en sens opposés. Générateur : dans le même sens. En convention récepteur, \\(P = UI \\gt 0\\) veut dire que le dipôle reçoit de l'énergie." },
    { id: "di-generateur", t: "formule", q: "Tension aux bornes d'un générateur réel de f.é.m. \\(E\\) et de résistance interne \\(r\\) ?", r: "\\(U = E - rI\\) (convention générateur) : la tension baisse quand le courant débité augmente." },
    { id: "di-lc", t: "prop", q: "Relations courant-tension d'un condensateur et d'une bobine ?", r: "Condensateur : \\(i = C\\dfrac{du}{dt}\\) (sa tension ne peut pas sauter). Bobine : \\(u = L\\dfrac{di}{dt}\\) (son courant ne peut pas sauter)." },
    { id: "di-feynman", t: "feynman", q: "Explique pourquoi deux résistances en parallèle ont une résistance équivalente plus petite que chacune d'elles.", r: "<p>Plus de chemins pour le courant.</p>",
      p: ["En parallèle, les deux résistances ont la même tension \\(U\\)", "Les courants s'additionnent : \\(I = U/R_1 + U/R_2\\)", "Pour la même tension, il passe plus de courant qu'avec une seule résistance", "Donc \\(R_{eq} = U/I\\) est plus petite que \\(R_1\\) et que \\(R_2\\)"] }
  ]);
  M.ajouterCartes("electricite", "Lois et théorèmes", "02-lois-et-theoremes", [
    { id: "lt-noeuds", t: "prop", q: "Loi des nœuds ?", r: "La somme des courants qui arrivent à un nœud est égale à la somme des courants qui en repartent." },
    { id: "lt-mailles", t: "prop", q: "Loi des mailles ?", r: "En parcourant une maille dans un sens choisi, la somme algébrique des tensions est nulle." },
    { id: "lt-diviseur-u", t: "formule", q: "Pont diviseur de tension (\\(R_1\\), \\(R_2\\) en série sous \\(U\\)) ?", r: "\\(U_2 = U\\dfrac{R_2}{R_1 + R_2}\\), valable si rien n'est branché en parallèle sur \\(R_2\\) (même courant dans les deux)." },
    { id: "lt-diviseur-i", t: "formule", q: "Pont diviseur de courant (\\(R_1 \\parallel R_2\\), courant total \\(I\\)) ?", r: "\\(I_2 = I\\dfrac{R_1}{R_1 + R_2}\\) : le courant dans \\(R_2\\) fait intervenir l'AUTRE résistance en haut." },
    { id: "lt-millman", t: "formule", q: "Théorème de Millman ?", r: "\\(V_A = \\dfrac{\\sum E_k / R_k}{\\sum 1 / R_k}\\) : chaque branche relie A à la masse par une source \\(E_k\\) en série avec \\(R_k\\) (\\(E_k = 0\\) pour une simple résistance)." },
    { id: "lt-thevenin", t: "methode", q: "Thévenin : comment trouver \\(E_{th}\\) et \\(R_{th}\\) ?", r: "\\(E_{th}\\) : tension à vide entre les deux bornes. \\(R_{th}\\) : résistance vue entre les bornes, sources éteintes (source de tension → fil, source de courant → circuit ouvert)." },
    { id: "lt-norton", t: "formule", q: "Passer du modèle de Thévenin au modèle de Norton ?", r: "\\(I_N = \\dfrac{E_{th}}{R_{th}}\\) et \\(R_N = R_{th}\\)." },
    { id: "lt-superposition", t: "methode", q: "Principe de superposition ?", r: "Dans un circuit linéaire, une tension ou un courant est la somme des contributions de chaque source prise seule, les autres étant éteintes." },
    { id: "lt-feynman", t: "feynman", q: "Explique le pont diviseur de tension avec \\(U = 12\\) V, \\(R_1 = 1\\) kΩ, \\(R_2 = 2\\) kΩ.", r: "<p>\\(U_2 = 8\\) V.</p>",
      p: ["Série : même courant \\(I = 12 / 3\\,000 = 4\\) mA", "\\(U_2 = R_2I = 2\\,000 \\times 0{,}004 = 8\\) V", "Avec la formule : \\(U_2 = 12 \\times \\dfrac{2}{3} = 8\\) V", "Valable seulement si aucune charge n'est branchée sur \\(R_2\\)"] }
  ]);
  M.ajouterCartes("electricite", "Régime sinusoïdal et impédances complexes", "03-regime-sinusoidal", [
    { id: "rs-impedances", t: "formule", q: "Impédances complexes de \\(R\\), \\(L\\), \\(C\\) ?", r: "\\(Z_R = R\\), \\(Z_L = \\j L\\omega\\), \\(Z_C = \\dfrac{1}{\\j C\\omega}\\)." },
    { id: "rs-omega", t: "formule", q: "Lien entre pulsation, fréquence et période ?", r: "\\(\\omega = 2\\pi f = \\dfrac{2\\pi}{T}\\) (\\(\\omega\\) en rad/s, \\(f\\) en Hz, \\(T\\) en s)." },
    { id: "rs-dephasage", t: "methode", q: "Comment lire le déphasage entre \\(u\\) et \\(i\\) ?", r: "\\(\\varphi = \\arg \\underline Z\\). \\(\\varphi \\gt 0\\) : circuit inductif, \\(u\\) en avance sur \\(i\\). \\(\\varphi \\lt 0\\) : circuit capacitif." },
    { id: "rs-rl", t: "formule", q: "Impédance d'un RL série et son module ?", r: "\\(\\underline Z = R + \\j L\\omega\\), \\(|\\underline Z| = \\sqrt{R^2 + (L\\omega)^2}\\)." },
    { id: "rs-limites", t: "prop", q: "Comportement de L et C à très basse et très haute fréquence ?", r: "\\(\\omega \\to 0\\) : bobine = fil, condensateur = circuit ouvert. \\(\\omega \\to \\infty\\) : bobine = circuit ouvert, condensateur = fil." },
    { id: "rs-resonance", t: "formule", q: "Pulsation de résonance d'un RLC série ?", r: "\\(\\omega_0 = \\dfrac{1}{\\sqrt{LC}}\\) : les impédances de L et de C se compensent, \\(\\underline Z = R\\) et le courant est maximal." },
    { id: "rs-feynman", t: "feynman", q: "Explique pourquoi un condensateur « laisse passer » les hautes fréquences et bloque le continu.", r: "<p>Tout vient de \\(|Z_C| = \\dfrac{1}{C\\omega}\\).</p>",
      p: ["\\(Z_C = \\dfrac{1}{\\j C\\omega}\\), donc \\(|Z_C| = \\dfrac{1}{C\\omega}\\)", "Quand \\(\\omega\\) augmente, \\(|Z_C|\\) diminue", "À haute fréquence \\(|Z_C| \\to 0\\) : il se comporte comme un fil", "En continu (\\(\\omega = 0\\)), \\(|Z_C|\\) est infinie : circuit ouvert"] }
  ]);
  M.ajouterCartes("electricite", "Puissance électrique", "04-puissance-electrique", [
    { id: "pu-continu", t: "formule", q: "Puissance reçue par un dipôle en continu ? par une résistance ?", r: "\\(P = UI\\) ; pour une résistance \\(P = RI^2 = \\dfrac{U^2}{R}\\)." },
    { id: "pu-energie", t: "formule", q: "Énergie consommée en fonction de la puissance ? 1 kWh en joules ?", r: "\\(W = P \\times t\\) (J si \\(P\\) en W et \\(t\\) en s). 1 kWh = 1 000 W × 3 600 s = 3,6 × 10⁶ J." },
    { id: "pu-efficace", t: "formule", q: "Valeur efficace d'une tension sinusoïdale d'amplitude \\(U_m\\) ?", r: "\\(U = \\dfrac{U_m}{\\sqrt 2}\\). Exemple : 230 V efficaces ⇔ amplitude \\(230\\sqrt 2 \\approx 325\\) V." },
    { id: "pu-pqs", t: "formule", q: "Puissances active, réactive et apparente en sinusoïdal ?", r: "\\(P = UI\\cos\\varphi\\) (W), \\(Q = UI\\sin\\varphi\\) (var), \\(S = UI\\) (VA), avec \\(U\\) et \\(I\\) efficaces ; \\(S^2 = P^2 + Q^2\\)." },
    { id: "pu-facteur", t: "def", q: "Facteur de puissance ?", r: "\\(\\cos\\varphi = \\dfrac{P}{S}\\). Pour un dipôle d'impédance \\(\\underline Z\\) : \\(\\cos\\varphi = \\dfrac{R}{|\\underline Z|}\\)." },
    { id: "pu-lc", t: "prop", q: "Puissance active reçue par une bobine ou un condensateur parfaits ?", r: "Nulle : \\(\\varphi = \\pm\\dfrac{\\pi}{2}\\), donc \\(\\cos\\varphi = 0\\). Seules les résistances consomment de la puissance active." },
    { id: "pu-feynman", t: "feynman", q: "Explique ce que mesure le facteur de puissance avec \\(U = 230\\) V, \\(I = 5\\) A et \\(P = 920\\) W.", r: "<p>\\(\\cos\\varphi = 0{,}8\\).</p>",
      p: ["\\(S = UI = 230 \\times 5 = 1\\,150\\) VA (puissance apparente)", "\\(\\cos\\varphi = P / S = 920 / 1\\,150 = 0{,}8\\)", "Seuls 80 % de \\(UI\\) sont réellement consommés (puissance active)", "Le reste est de la puissance réactive : \\(Q = S\\sin\\varphi = 1\\,150 \\times 0{,}6 = 690\\) var"] }
  ]);

  /* ---------- Physique ---------- */
  M.ajouterCartes("physique", "Repères et cinématique", "01-reperes-cinematique", [
    { id: "ci-vitesse", t: "formule", q: "Comment obtient-on la vitesse et l'accélération à partir de la position \\(x(t)\\) ?", r: "On dérive : \\(v(t) = x'(t)\\), puis \\(a(t) = v'(t) = x''(t)\\). Exemple : \\(x = 3t^2 + 2t\\) donne \\(v = 6t + 2\\) et \\(a = 6\\) m/s²." },
    { id: "ci-chute", t: "formule", q: "Chute libre depuis le repos : vitesse et distance au bout de \\(t\\) secondes ?", r: "\\(v = gt\\) et \\(d = \\frac12 g t^2\\). Avec \\(g = 10\\) m/s² et \\(t = 3\\) s : \\(v = 30\\) m/s, \\(d = 45\\) m." },
    { id: "ci-polaire", t: "formule", q: "Vitesse en coordonnées polaires ?", r: "\\(\\vec v = \\dot r\\,\\vec u_r + r\\dot\\theta\\,\\vec u_\\theta\\). Sur un cercle (\\(r = R\\) constant) : \\(\\vec v = R\\dot\\theta\\,\\vec u_\\theta\\)." },
    { id: "ci-circulaire", t: "prop", q: "Mouvement circulaire uniforme : direction et norme de l'accélération ?", r: "Vers le centre (centripète), de norme \\(a = \\frac{v^2}{R} = R\\omega^2\\). La vitesse garde sa norme mais change de direction." },
    { id: "ci-referentiel", t: "def", q: "Qu'est-ce qu'un référentiel ? Pourquoi en préciser un ?", r: "Un objet de référence muni d'un repère et d'une horloge. Le mouvement dépend du référentiel : un passager est immobile par rapport au train, mais en mouvement par rapport au quai." },
    { id: "ci-conversion", t: "methode", q: "Convertir des km/h en m/s ?", r: "Diviser par 3,6 (car 1 km/h = \\(\\frac{1000}{3600}\\) m/s). Exemple : 72 km/h = 20 m/s. Dans l'autre sens, multiplier par 3,6." }
  ]);
  M.ajouterCartes("physique", "Forces et lois de Newton", "02-forces-lois-de-newton", [
    { id: "nw-inertie", t: "prop", q: "1re loi de Newton (principe d'inertie) ?", r: "Dans un référentiel galiléen, \\(\\sum \\vec F = \\vec 0\\) si et seulement si le vecteur vitesse est constant : immobile ou mouvement rectiligne uniforme." },
    { id: "nw-pfd", t: "formule", q: "2e loi de Newton (principe fondamental de la dynamique) ?", r: "\\(\\sum \\vec F = m\\vec a\\). Exemple : 10 N sur 2 kg donnent \\(a = 5\\) m/s²." },
    { id: "nw-reciproque", t: "prop", q: "3e loi de Newton (actions réciproques) ?", r: "\\(\\vec F_{A/B} = -\\vec F_{B/A}\\) : même norme, même droite d'action, sens opposés, quelles que soient les masses." },
    { id: "nw-poids", t: "formule", q: "Poids d'un objet de masse \\(m\\) ?", r: "\\(P = mg\\), en newtons, vertical vers le bas. 70 kg avec \\(g = 9{,}8\\) N/kg : \\(P = 686\\) N. La masse reste en kg." },
    { id: "nw-plan", t: "methode", q: "Méthode pour un solide sur un plan incliné sans frottement ?", r: "1) Système et référentiel. 2) Bilan des forces : poids, réaction normale. 3) Axe le long de la pente. 4) Projeter : \\(mg\\sin\\alpha = ma\\), donc \\(a = g\\sin\\alpha\\)." },
    { id: "nw-feynman", t: "feynman", q: "Explique avec tes mots pourquoi une pomme et la Terre s'attirent avec la même force, alors que seule la pomme semble bouger.", r: "<p>Une bonne explication contient :</p>",
      p: ["3e loi : les deux forces ont exactement la même norme \\(F\\)", "2e loi : l'accélération vaut \\(a = F/m\\)", "La masse de la Terre est énorme, donc son accélération est minuscule", "La pomme, légère, a une accélération visible (\\(g\\))"] }
  ]);
  M.ajouterCartes("physique", "Énergie, travail et puissance", "03-energie-travail-puissance", [
    { id: "en-ec", t: "formule", q: "Énergie cinétique ?", r: "\\(E_c = \\frac12 mv^2\\), en joules. 1000 kg à 20 m/s : \\(E_c = 500 \\times 400 = 200\\) kJ." },
    { id: "en-ep", t: "formule", q: "Énergie potentielle de pesanteur ? Énergie mécanique ?", r: "\\(E_p = mgz\\) (axe \\(z\\) vers le haut) et \\(E_m = E_c + E_p\\)." },
    { id: "en-travail", t: "formule", q: "Travail d'une force constante \\(\\vec F\\) sur un déplacement \\(\\vec{AB}\\) ?", r: "\\(W = \\vec F \\cdot \\vec{AB} = F \\times AB \\times \\cos\\alpha\\). Travail du poids : \\(W = mg(z_A - z_B)\\), positif quand l'objet descend." },
    { id: "en-tec", t: "prop", q: "Théorème de l'énergie cinétique ?", r: "\\(\\Delta E_c = E_c(B) - E_c(A) = \\sum W_{A \\to B}(\\vec F)\\) : la variation d'énergie cinétique est la somme des travaux de toutes les forces." },
    { id: "en-conservation", t: "prop", q: "Quand l'énergie mécanique se conserve-t-elle ? Application à une chute de hauteur \\(h\\).", r: "Quand seules des forces conservatives travaillent (pas de frottement). Alors \\(mgh = \\frac12 mv^2\\), donc \\(v = \\sqrt{2gh}\\) : 20 m donnent 20 m/s." },
    { id: "en-puissance", t: "formule", q: "Puissance moyenne ? Lien entre kWh et joules ?", r: "\\(P = \\frac{W}{\\Delta t}\\) en watts (J/s). 1 kWh = 1000 W × 3600 s = 3,6 MJ." }
  ]);
  M.ajouterCartes("physique", "Structure de la matière", "04-structure-de-la-matiere", [
    { id: "ma-noyau", t: "def", q: "Que signifient \\(A\\) et \\(Z\\) dans \\(^{A}_{Z}\\mathrm{X}\\) ?", r: "\\(Z\\) = nombre de protons (et d'électrons pour l'atome neutre), \\(A\\) = nombre de nucléons. Neutrons : \\(N = A - Z\\). Exemple : \\(^{35}_{17}\\mathrm{Cl}\\) a 18 neutrons." },
    { id: "ma-photon", t: "formule", q: "Énergie d'un photon de longueur d'onde \\(\\lambda\\) ? Conversion en eV ?", r: "\\(E = h\\nu = \\frac{hc}{\\lambda}\\). On divise les joules par \\(1{,}6 \\times 10^{-19}\\) pour avoir des eV. 500 nm donnent environ 2,5 eV." },
    { id: "ma-niveaux", t: "formule", q: "Niveaux d'énergie de l'hydrogène (et des hydrogénoïdes) ?", r: "\\(E_n = -13{,}6\\,\\frac{Z^2}{n^2}\\) eV. Une transition de \\(n\\) vers \\(p < n\\) émet un photon d'énergie \\(E_n - E_p\\)." },
    { id: "ma-config", t: "methode", q: "Comment écrire une configuration électronique ?", r: "Remplir dans l'ordre de Klechkowski : \\(1s, 2s, 2p, 3s, 3p, 4s, 3d\\)… avec au plus 2 électrons par \\(s\\), 6 par \\(p\\), 10 par \\(d\\). Oxygène (\\(Z = 8\\)) : \\(1s^2\\,2s^2\\,2p^4\\)." },
    { id: "ma-mailles", t: "prop", q: "Nombre d'atomes par maille : cubique simple, centré, faces centrées ?", r: "Simple : \\(8 \\times \\frac18 = 1\\). Centré : \\(1 + 1 = 2\\). Faces centrées : \\(1 + 6 \\times \\frac12 = 4\\)." },
    { id: "ma-bandes", t: "def", q: "Conducteur, isolant, semi-conducteur : que dit la théorie des bandes ?", r: "Conducteur : bandes de valence et de conduction qui se chevauchent. Isolant : grande bande interdite (plus de 5 eV environ). Semi-conducteur : petite bande interdite (Si ≈ 1,1 eV)." }
  ]);
  M.ajouterCartes("physique", "Ondes mécaniques", "05-ondes-mecaniques", [
    { id: "on-def", t: "def", q: "Qu'est-ce qu'une onde mécanique progressive ? Que transporte-t-elle ?", r: "La propagation d'une perturbation dans un milieu matériel. Elle transporte de l'énergie, pas de matière." },
    { id: "on-longi", t: "def", q: "Onde longitudinale ou transversale : quelle différence ?", r: "Longitudinale : la perturbation est dans le sens de propagation (son dans l'air). Transversale : elle est perpendiculaire (corde secouée)." },
    { id: "on-retard", t: "formule", q: "Retard d'une onde de célérité \\(v\\) sur une distance \\(d\\) ?", r: "\\(\\tau = \\frac{d}{v}\\). Son à 340 m/s sur 1,7 km : \\(\\tau = 5\\) s." },
    { id: "on-lambda", t: "formule", q: "Lien entre longueur d'onde, célérité, période et fréquence ?", r: "\\(\\lambda = vT = \\frac{v}{f}\\). 340 m/s à 680 Hz : \\(\\lambda = 0{,}5\\) m." },
    { id: "on-stationnaire", t: "formule", q: "Modes propres d'une corde de longueur \\(L\\) fixée aux deux bouts ?", r: "\\(L = n\\frac{\\lambda}{2}\\), soit \\(\\lambda_n = \\frac{2L}{n}\\) et \\(f_n = \\frac{nv}{2L}\\). Fondamental (\\(n = 1\\)) : \\(\\lambda = 2L\\)." },
    { id: "on-db", t: "formule", q: "Niveau sonore en décibels ? Effet d'un doublement de l'intensité ?", r: "\\(L = 10\\log\\frac{I}{I_0}\\) avec \\(I_0 = 10^{-12}\\) W/m². Doubler \\(I\\) ajoute \\(10\\log 2 \\approx 3\\) dB." }
  ]);

  /* ---------- Python ---------- */
  M.ajouterCartes("python", "Bases : types et opérateurs", "prepa-python/seance-1", [
    { id: "py-types", t: "def", q: "Les 4 types de base de Python ?", r: "<code>int</code> (entier), <code>float</code> (réel, avec un point), <code>str</code> (texte entre guillemets), <code>bool</code> (<code>True</code> / <code>False</code>)." },
    { id: "py-div", t: "formule", q: "Que font <code>/</code>, <code>//</code>, <code>%</code> et <code>**</code> ?", r: "<code>7 / 2</code> = 3.5 (toujours un float) ; <code>7 // 2</code> = 3 (quotient entier) ; <code>7 % 2</code> = 1 (reste) ; <code>2 ** 3</code> = 8 (puissance)." },
    { id: "py-input", t: "prop", q: "Que renvoie <code>input()</code> ? Comment lire un nombre ?", r: "Toujours une chaîne. Pour un entier : <code>n = int(input(\"n ? \"))</code> ; pour un réel : <code>float(input(...))</code>." },
    { id: "py-chaine-op", t: "prop", q: "Que donnent <code>\"5\" + \"2\"</code>, <code>\"5\" * 2</code> et <code>\"5\" + 2</code> ?", r: "<code>\"52\"</code> (on colle), <code>\"55\"</code> (on répète), et une <code>TypeError</code> (on ne mélange pas str et int avec +)." },
    { id: "py-affect", t: "prop", q: "Que fait <code>x, y = y, x + y</code> ?", r: "Toute la partie droite est calculée d'abord avec les anciennes valeurs, puis rangée. Avec x = 5, y = 2 : x = 2, y = 7." }
  ]);
  M.ajouterCartes("python", "Conditions et boucles", "prepa-python/seance-2", [
    { id: "py-range", t: "formule", q: "Quelles valeurs prend <code>range(a, b, pas)</code> ?", r: "De <code>a</code> inclus jusqu'à <code>b</code> exclu, de <code>pas</code> en <code>pas</code>. <code>range(2, 10, 3)</code> : 2, 5, 8. <code>range(5)</code> : 0 à 4." },
    { id: "py-elif", t: "prop", q: "Dans un <code>if / elif / else</code>, combien de branches s'exécutent ?", r: "Une seule : la première dont la condition est vraie. Les suivantes sont ignorées, même si leur condition est vraie aussi." },
    { id: "py-while", t: "methode", q: "Comment suivre une boucle <code>while</code> à la main ?", r: "Faire un tableau des variables, une ligne par tour : tester la condition AVANT chaque tour, mettre à jour, s'arrêter dès que la condition est fausse." },
    { id: "py-print-end", t: "prop", q: "Que fait <code>print(x, end=\"\")</code> ?", r: "Affiche x sans retour à la ligne : le prochain <code>print</code> continue sur la même ligne. Par défaut, <code>end</code> vaut <code>\"\\n\"</code>." },
    { id: "py-listes", t: "formule", q: "Indices et tranches d'une liste <code>L</code> ?", r: "<code>L[0]</code> = premier, <code>L[-1]</code> = dernier. <code>L[1:4]</code> = indices 1, 2, 3 (fin exclue). <code>L[::-1]</code> = liste à l'envers." }
  ]);
  M.ajouterCartes("python", "Chaînes, listes 2D, format et modules", "prepa-python/seance-3", [
    { id: "py-immuable", t: "prop", q: "Peut-on écrire <code>s[0] = \"J\"</code> sur une chaîne ?", r: "Non : les chaînes sont immuables, <code>TypeError</code>. On en crée une nouvelle : <code>s = \"J\" + s[1:]</code>." },
    { id: "py-ord", t: "formule", q: "Que font <code>ord</code> et <code>chr</code> ?", r: "<code>ord(\"A\")</code> = 65 (code du caractère), <code>chr(66)</code> = <code>\"B\"</code>. Minuscule vers majuscule : <code>chr(ord(c) - 32)</code>." },
    { id: "py-2d", t: "methode", q: "Parcourir une liste 2D <code>M</code> (liste de lignes) ?", r: "Deux boucles : <code>for i in range(len(M)):</code> puis <code>for j in range(len(M[i])):</code>, et l'élément est <code>M[i][j]</code> (ligne i, colonne j)." },
    { id: "py-format", t: "formule", q: "Afficher un réel avec 2 décimales ?", r: "<code>format(x, \".2f\")</code> ou <code>round(x, 2)</code>. <code>format(3.14159, \".2f\")</code> donne <code>\"3.14\"</code> (une chaîne) ; <code>round</code> donne un nombre." },
    { id: "py-import", t: "prop", q: "Différence entre <code>import math</code> et <code>from math import sqrt</code> ?", r: "Avec <code>import math</code> on écrit <code>math.sqrt(9)</code> ; avec <code>from math import sqrt</code> on écrit directement <code>sqrt(9)</code>." }
  ]);
  M.ajouterCartes("python", "Fonctions", "python/01-fonctions", [
    { id: "py-return", t: "prop", q: "Différence entre <code>print</code> et <code>return</code> dans une fonction ?", r: "<code>return</code> renvoie une valeur réutilisable et arrête la fonction. <code>print</code> affiche seulement. Sans <code>return</code>, la fonction renvoie <code>None</code>." },
    { id: "py-portee", t: "prop", q: "Une affectation dans une fonction modifie-t-elle la variable globale de même nom ?", r: "Non : elle crée une variable locale. Et si la fonction lit cette variable avant de l'affecter, c'est une <code>UnboundLocalError</code>." },
    { id: "py-mutable", t: "prop", q: "Une fonction peut-elle modifier une liste reçue en paramètre ? Un entier ?", r: "La liste oui (<code>l.append(4)</code> se voit après l'appel : c'est le même objet). L'entier non : <code>x = x + 1</code> crée une nouvelle valeur locale." },
    { id: "py-defaut", t: "prop", q: "Règle des paramètres par défaut ?", r: "Ils se placent après les paramètres obligatoires : <code>def f(a, b=2):</code>. <code>f(3)</code> utilise b = 2, <code>f(3, 4)</code> utilise b = 4." },
    { id: "py-main", t: "def", q: "À quoi sert <code>if __name__ == \"__main__\":</code> ?", r: "Le code dessous ne s'exécute que si on lance le fichier directement, pas quand on l'importe depuis un autre fichier." }
  ]);
  M.ajouterCartes("python", "Collections", "python/02-collections", [
    { id: "py-vides", t: "formule", q: "Comment écrire une liste, un tuple, un set et un dictionnaire vides ?", r: "<code>[]</code>, <code>()</code>, <code>set()</code>, <code>{}</code>. Attention : <code>{}</code> est un dictionnaire, pas un set." },
    { id: "py-tuple1", t: "prop", q: "Comment écrire un tuple à un seul élément ?", r: "Avec une virgule : <code>(3,)</code>. <code>(3)</code> est simplement l'entier 3." },
    { id: "py-set", t: "prop", q: "Propriétés d'un set ? Que font <code>&amp;</code> et <code>|</code> ?", r: "Pas de doublons, pas d'ordre, pas d'indice. <code>&amp;</code> = intersection (éléments communs), <code>|</code> = union." },
    { id: "py-dict", t: "prop", q: "Sur un dictionnaire <code>d</code>, que teste <code>x in d</code> ? Que fait <code>d[\"a\"] = 5</code> ?", r: "<code>in</code> cherche parmi les clés (pour les valeurs : <code>d.values()</code>). L'affectation crée la clé si elle n'existe pas, sinon remplace sa valeur." },
    { id: "py-sort", t: "prop", q: "Différence entre <code>L.sort()</code> et <code>sorted(L)</code> ?", r: "<code>L.sort()</code> trie L sur place et renvoie <code>None</code>. <code>sorted(L)</code> renvoie une nouvelle liste triée et laisse L intacte." }
  ]);

  /* ---------- Algorithmique ---------- */
  M.ajouterCartes("algorithmique", "Introduction à l'algorithmique", "01-introduction-algorithmique", [
    { id: "al-def", t: "def", q: "Qu'est-ce qu'un algorithme ?", r: "Une suite finie et ordonnée d'instructions non ambiguës qui transforme des données d'entrée en un résultat, et qui se termine." },
    { id: "al-concevoir", t: "methode", q: "Les étapes pour concevoir un algorithme ?", r: "1) Identifier les entrées et les sorties. 2) Décrire le traitement en étapes simples. 3) Écrire l'algorithme. 4) Le tester à la main (trace) sur un exemple." },
    { id: "al-representer", t: "def", q: "Deux façons de représenter un algorithme ?", r: "Le pseudo-code (texte structuré : Si, Pour, Tant que…) et l'organigramme (schéma avec des formes : ovale début/fin, losange pour un test, rectangle pour une action)." }
  ]);
  M.ajouterCartes("algorithmique", "Variables, opérateurs et conditions", "02-variables-operateurs-conditions", [
    { id: "al-affect", t: "def", q: "Que fait <code>x ← x + 1</code> ?", r: "On calcule la partie droite avec la valeur actuelle de x, puis on range le résultat dans x : x augmente de 1. La flèche n'est pas une égalité." },
    { id: "al-divmod", t: "formule", q: "Que valent <code>a div b</code> et <code>a mod b</code> ?", r: "Le quotient entier et le reste de la division euclidienne : 17 = 5 × 3 + 2, donc <code>17 div 5</code> = 3 et <code>17 mod 5</code> = 2." },
    { id: "al-pair", t: "methode", q: "Tester si un entier n est pair ?", r: "<code>Si n mod 2 = 0 Alors</code> … (le reste de la division par 2 est nul)." },
    { id: "al-selon", t: "def", q: "À quoi sert <code>Selon … Cas …</code> ?", r: "À choisir un traitement selon la valeur d'UNE variable parmi plusieurs valeurs précises. Il remplace une cascade de Si / Sinon Si." },
    { id: "al-echange", t: "methode", q: "Échanger les valeurs de a et b ?", r: "Avec une variable temporaire : <code>tmp ← a</code>, <code>a ← b</code>, <code>b ← tmp</code>. Écrire <code>a ← b</code> puis <code>b ← a</code> perd l'ancienne valeur de a." }
  ]);
  M.ajouterCartes("algorithmique", "Boucles et trace d'exécution", "03-boucles-trace-execution", [
    { id: "al-3boucles", t: "prop", q: "Quand utiliser Pour, Tant que, Répéter … Jusqu'à ?", r: "Pour : nombre de tours connu. Tant que : on teste avant chaque tour (peut faire 0 tour). Répéter … Jusqu'à : on teste après, donc au moins 1 tour (saisie à redemander)." },
    { id: "al-trace", t: "methode", q: "Comment faire une trace d'exécution ?", r: "Un tableau avec une colonne par variable (et une pour la condition), une ligne par instruction ou par tour, en notant chaque nouvelle valeur." },
    { id: "al-somme", t: "methode", q: "Schéma classique pour calculer une somme ?", r: "<code>s ← 0</code> avant la boucle, puis <code>s ← s + terme</code> à chaque tour. Pour un produit, on part de <code>p ← 1</code>." },
    { id: "al-pas", t: "methode", q: "Combien de tours fait <code>Pour i ← a à b pas de p</code> ?", r: "On liste les valeurs a, a + p, a + 2p… sans dépasser b. <code>Pour i ← 1 à 10 pas de 2</code> : 1, 3, 5, 7, 9, soit 5 tours." }
  ]);
  M.ajouterCartes("algorithmique", "Tableaux", "04-tableaux", [
    { id: "al-tab", t: "def", q: "Tableau 1D : indices et taille logique ?", r: "Les cases sont T[1] à T[n]. La taille logique (TLog) est le nombre de cases réellement remplies, inférieure ou égale à la taille déclarée." },
    { id: "al-max", t: "methode", q: "Chercher le maximum d'un tableau T de n cases ?", r: "<code>max ← T[1]</code>, puis <code>Pour i ← 2 à n Faire Si T[i] > max Alors max ← T[i]</code>. On part d'une vraie valeur du tableau." },
    { id: "al-recherche", t: "prop", q: "Recherche séquentielle : combien de comparaisons au pire ?", r: "n : si la valeur est absente (ou dans la dernière case), il faut regarder toutes les cases." },
    { id: "al-inserer", t: "methode", q: "Insérer une valeur à la position k d'un tableau rempli jusqu'à TLog ?", r: "Décaler vers la droite en partant de la FIN : <code>Pour i ← TLog à k pas de −1 : T[i+1] ← T[i]</code>, puis <code>T[k] ← valeur</code> et <code>TLog ← TLog + 1</code>. Partir du début écraserait les valeurs." },
    { id: "al-matrice", t: "methode", q: "Parcourir une matrice M de nl lignes et nc colonnes ?", r: "Deux boucles imbriquées : <code>Pour i ← 1 à nl</code> (lignes), puis <code>Pour j ← 1 à nc</code> (colonnes), et la case est M[i][j]. Elle a nl × nc cases." }
  ]);
  M.ajouterCartes("algorithmique", "Chaînes de caractères", "05-chaines-de-caracteres", [
    { id: "al-longueur", t: "def", q: "Comment connaître la longueur d'une chaîne s et accéder à ses caractères ?", r: "<code>longueur(s)</code> donne le nombre de caractères ; on les parcourt un par un avec une boucle Pour, comme les cases d'un tableau." },
    { id: "al-compter", t: "methode", q: "Compter les occurrences d'un caractère c dans une chaîne s ?", r: "Un compteur à 0, une boucle sur tous les caractères de s, et <code>+1</code> à chaque fois que le caractère vaut c." }
  ]);
  M.ajouterCartes("algorithmique", "Fonctions et procédures", "06-fonctions-procedures", [
    { id: "al-fonction", t: "def", q: "Différence entre une fonction et une procédure ?", r: "Une fonction renvoie une valeur (<code>Fonction nom(p : type) → type_retour</code>, avec Retourner). Une procédure ne renvoie rien : elle agit (affiche, modifie des paramètres)." },
    { id: "al-copie", t: "prop", q: "Paramètre copié (par valeur) ou paramètre modifié : que voit l'appelant ?", r: "Copié : la procédure travaille sur une copie, la variable de l'appelant ne change pas. Modifié : la procédure agit sur la variable de l'appelant, le changement se voit après l'appel." },
    { id: "al-portee", t: "prop", q: "Portée d'une variable déclarée dans une fonction ?", r: "Elle est locale : elle n'existe que pendant l'exécution de la fonction et n'est pas visible depuis l'algorithme principal." }
  ]);
})(typeof window !== "undefined" ? window.Moteur : globalThis.Moteur);
