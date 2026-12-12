/* Données de la préparation aux contrôles : matières, chapitres, notions, planning, mini-exercices.
   Les contenus des séances sont dans seance-*.html ; ce fichier sert au tableau de bord,
   au suivi de progression et à la page « Mes erreurs ». */
window.PREPA_DATA = {
  controles: "2026-11-07",
  controlesTexte: "samedi 7 novembre",
  titreControles: "d'électronique et d'algèbre",
  cleStockage: "prepa-elec-algebre-v1",

  matieres: [
    { id: "elec", nom: "Électronique" },
    { id: "algebre", nom: "Algèbre" }
  ],

  chapitres: [
    { id: "e1", m: "elec", nom: "Dipôles et associations", lien: "../matieres/electricite/01-dipoles-et-associations.html" },
    { id: "e2", m: "elec", nom: "Lois et théorèmes", lien: "../matieres/electricite/02-lois-et-theoremes.html" },
    { id: "e3", m: "elec", nom: "Régime sinusoïdal (jusqu'à la loi d'Ohm complexe)", lien: "../matieres/electricite/03-regime-sinusoidal.html" },
    { id: "al1", m: "algebre", nom: "Nombres complexes", lien: "../matieres/algebre/01-nombres-complexes.html" },
    { id: "al2", m: "algebre", nom: "Polynômes", lien: "../matieres/algebre/02-polynomes.html" },
    { id: "al3", m: "algebre", nom: "Arithmétique (jusqu'au 3.3)", lien: "../matieres/algebre/03-arithmetique.html" },
  ],

  notions: [
    { id: "e1-grandeurs", chap: "e1", nom: "Courant, tension, conventions" },
    { id: "e1-associations", chap: "e1", nom: "Série, parallèle, résistance équivalente" },
    { id: "e1-generateurs", chap: "e1", nom: "Générateur réel (U = E − rI)" },
    { id: "e2-kirchhoff", chap: "e2", nom: "Loi d'Ohm, lois des nœuds et des mailles" },
    { id: "e2-diviseurs", chap: "e2", nom: "Ponts diviseurs de tension et de courant" },
    { id: "e2-millman", chap: "e2", nom: "Millman et superposition" },
    { id: "e2-thevenin", chap: "e2", nom: "Thévenin et Norton" },
    { id: "e3-sinus", chap: "e3", nom: "Signal sinusoïdal : amplitude, pulsation, déphasage" },
    { id: "e3-impedances", chap: "e3", nom: "Impédances et loi d'Ohm complexe" },
    { id: "al1-calcul", chap: "al1", nom: "Forme a + ib : calculs, module, conjugué" },
    { id: "al1-exp", chap: "al1", nom: "Forme exponentielle et puissances" },
    { id: "al1-racines", chap: "al1", nom: "Racines et équations du second degré" },
    { id: "al2-racines", chap: "al2", nom: "Division, racines, multiplicité" },
    { id: "al2-factorisation", chap: "al2", nom: "Irréductibles et factorisation" },
    { id: "al2-elements", chap: "al2", nom: "Éléments simples (découper une fraction)" },
    { id: "al3-pgcd", chap: "al3", nom: "Division euclidienne, nombres premiers, diviseurs, PGCD" }
  ],

  /* m : "elec", "algebre" ou "mixte" (rappels et bilans, non comptés dans la progression par matière). */
  seances: [
    { id: "s1", date: "2026-11-03", titre: "Circuits électriques + complexes (1)", page: "seance-1.html", duree: 95,
      resume: "Résistances en série et en parallèle, nœuds, mailles, pont diviseur ; calculer avec i.",
      blocs: [{ id: "s1-b1", titre: "Circuits : courant, tension, résistances", min: 45, m: "elec", chap: ["e1", "e2"] },
              { id: "s1-b2", titre: "Complexes : calculer avec i", min: 40, m: "algebre", chap: ["al1"] },
              { id: "s1-b3", titre: "Bilan", min: 10, m: "mixte", chap: [] }] },
    { id: "s2", date: "2026-11-04", titre: "Millman, Thévenin + complexes (2), polynômes", page: "seance-2.html", duree: 105,
      resume: "Millman et Thévenin ; distance et angle d'un complexe, second degré ; racines et factorisation des polynômes.",
      blocs: [{ id: "s2-b1", titre: "Rappel : circuits et calculs avec i", min: 5, m: "mixte", chap: [] },
              { id: "s2-b2", titre: "Millman et Thévenin", min: 35, m: "elec", chap: ["e2"] },
              { id: "s2-b3", titre: "Complexes : distance, angle, second degré", min: 30, m: "algebre", chap: ["al1"] },
              { id: "s2-b4", titre: "Polynômes", min: 30, m: "algebre", chap: ["al2"] },
              { id: "s2-b5", titre: "Bilan", min: 5, m: "mixte", chap: [] }] },
    { id: "s3", date: "2026-11-05", titre: "Sinusoïdal + arithmétique, éléments simples", page: "seance-3.html", duree: 95,
      resume: "Tension alternative, impédances, loi d'Ohm complexe ; division euclidienne, nombres premiers, PGCD ; découper une fraction en éléments simples.",
      blocs: [{ id: "s3-b1", titre: "Rappel : Millman, Thévenin, polynômes", min: 5, m: "mixte", chap: [] },
              { id: "s3-b2", titre: "Régime sinusoïdal et loi d'Ohm complexe", min: 35, m: "elec", chap: ["e3"] },
              { id: "s3-b3", titre: "Arithmétique : diviseurs et PGCD", min: 30, m: "algebre", chap: ["al3"] },
              { id: "s3-b4", titre: "Polynômes : éléments simples", min: 20, m: "algebre", chap: ["al2"] },
              { id: "s3-b5", titre: "Bilan", min: 5, m: "mixte", chap: [] }] },
    { id: "s4", date: "2026-11-06", titre: "Deux examens blancs", page: "seance-4.html", duree: 110,
      resume: "Examen blanc d'électronique (45 min) et d'algèbre (45 min), chacun suivi de sa correction.",
      blocs: [{ id: "s4-b1", titre: "Examen blanc d'électronique (45 min)", min: 45, m: "elec", chap: ["e1", "e2", "e3"], examen: "elec-a" },
              { id: "s4-b2", titre: "Correction électronique", min: 10, m: "elec", chap: [] },
              { id: "s4-b3", titre: "Examen blanc d'algèbre (45 min)", min: 45, m: "algebre", chap: ["al1", "al2", "al3"], examen: "algebre-a" },
              { id: "s4-b4", titre: "Correction algèbre", min: 10, m: "algebre", chap: [] }] },
    { id: "s5", date: "2026-11-07", titre: "Révision finale (facultative)", page: "seance-5.html", duree: 20, facultatif: true,
      resume: "Uniquement tes erreurs et les formules clés. Aucune nouvelle notion.",
      blocs: [{ id: "s5-b1", titre: "Mes erreurs à revoir", min: 10, m: "mixte", chap: [] },
              { id: "s5-b2", titre: "Formules flash", min: 10, m: "mixte", chap: [] }] }
  ],

  examens: [
    { id: "elec-a", m: "elec", titre: "Électronique — sujet A", page: "examen-elec-a.html", contenu: "Résistance équivalente, générateur réel, diviseurs, Millman, Thévenin, circuit RC et loi d'Ohm complexe" },
    { id: "algebre-a", m: "algebre", titre: "Algèbre — sujet A", page: "examen-algebre-a.html", contenu: "Complexes, second degré, polynômes et racine double, division euclidienne, diviseurs et PGCD" }
  ],

  typesErreur: [
    { id: "formule", nom: "Formule oubliée" },
    { id: "methode", nom: "Mauvaise méthode" },
    { id: "calcul", nom: "Erreur de calcul" },
    { id: "raisonnement", nom: "Raisonnement incomplet" },
    { id: "enonce", nom: "Énoncé mal interprété" },
    { id: "unite", nom: "Unité ou signe incorrect" }
  ],

  /* Mini-exercices pour revoir une notion depuis « Mes erreurs ». Tous créés pour ce site. */
  banque: {
    "e1-grandeurs": [
      [String.raw`Dans quelle unité mesure-t-on un courant ? une tension ? Avec quel appareil, et branché comment ?`, String.raw`Courant en ampères (A), avec un ampèremètre branché en série. Tension en volts (V), avec un voltmètre branché en parallèle (à côté du dipôle).`],
      [String.raw`Convention récepteur : comment sont les flèches de U et de I ?`, String.raw`En sens contraires. C'est la convention utilisée pour R, L, C : \(U = RI\) avec des valeurs positives.`]
    ],
    "e1-associations": [
      [String.raw`Résistance équivalente de 10 Ω et 40 Ω en parallèle ?`, String.raw`\(\frac{10 \times 40}{10 + 40} = \frac{400}{50} = 8\ \Omega\) (plus petite que la plus petite : normal).`],
      [String.raw`Trois résistances de 30 Ω en parallèle, puis en série ?`, String.raw`En parallèle : \(\frac{30}{3} = 10\ \Omega\). En série : \(3 \times 30 = 90\ \Omega\).`]
    ],
    "e1-generateurs": [
      [String.raw`Pile E = 4,5 V, r = 0,5 Ω, qui débite 1 A. Tension à ses bornes ?`, String.raw`\(U = E - rI = 4{,}5 - 0{,}5 \times 1 = 4\) V.`]
    ],
    "e2-kirchhoff": [
      [String.raw`À un nœud arrivent 2 A et 3 A ; deux fils repartent, l'un porte 1 A. Et l'autre ?`, String.raw`Ce qui entre = ce qui sort : \(2 + 3 = 1 + I\), donc \(I = 4\) A.`],
      [String.raw`Une maille : E = 10 V, et deux résistances avec \(U_1 = 6\) V. Que vaut \(U_2\) ?`, String.raw`Loi des mailles : \(E - U_1 - U_2 = 0\), donc \(U_2 = 4\) V.`]
    ],
    "e2-diviseurs": [
      [String.raw`E = 9 V sur \(R_1 = 1\ \text{k}\Omega\) et \(R_2 = 2\ \text{k}\Omega\) en série. Tension sur \(R_2\) ?`, String.raw`\(U_2 = \frac{R_2}{R_1 + R_2}E = \frac23 \times 9 = 6\) V.`],
      [String.raw`I = 3 A se partage entre \(R_1 = 10\ \Omega\) et \(R_2 = 20\ \Omega\) en parallèle. Courant dans \(R_1\) ?`, String.raw`\(I_1 = \frac{R_2}{R_1 + R_2}I = \frac{20}{30} \times 3 = 2\) A (la résistance d'en face au numérateur).`]
    ],
    "e2-millman": [
      [String.raw`Millman : nœud X relié à 10 V par 2 Ω et à la masse par 2 Ω. \(V_X\) ?`, String.raw`\(V_X = \frac{10/2 + 0/2}{1/2 + 1/2} = \frac{5}{1} = 5\) V.`],
      [String.raw`Superposition : comment « éteint »-on un générateur de tension ? de courant ?`, String.raw`Générateur de tension éteint : on le remplace par un fil. Générateur de courant éteint : on le remplace par un interrupteur ouvert.`]
    ],
    "e2-thevenin": [
      [String.raw`Comment trouve-t-on \(E_{th}\) et \(R_{th}\) ?`, String.raw`\(E_{th}\) = tension entre A et B à vide (rien de branché). \(R_{th}\) = résistance vue entre A et B quand on éteint les générateurs.`],
      [String.raw`\(E_{th} = 9\) V, \(R_{th} = 3\ \Omega\), on branche 6 Ω. Courant ?`, String.raw`\(I = \frac{E_{th}}{R_{th} + R} = \frac{9}{9} = 1\) A.`]
    ],
    "e3-sinus": [
      [String.raw`\(u(t) = 10\cos(100\pi t)\) : amplitude, pulsation, fréquence, période ?`, String.raw`Amplitude 10 V ; \(\omega = 100\pi\) rad/s ; \(f = \frac{\omega}{2\pi} = 50\) Hz ; \(T = \frac1f = 20\) ms.`],
      [String.raw`Deux sinusoïdes de période 20 ms décalées de 5 ms : déphasage ?`, String.raw`\(\varphi = 2\pi\frac{\Delta t}{T} = 2\pi \times \frac{5}{20} = \frac\pi2\) (90°).`]
    ],
    "e3-impedances": [
      [String.raw`Impédances de R, L et C en sinusoïdal ?`, String.raw`\(Z_R = R\), \(Z_L = jL\omega\), \(Z_C = \frac{1}{jC\omega} = -\frac{j}{C\omega}\).`],
      [String.raw`Loi d'Ohm complexe : \(|Z| = 50\ \Omega\) et la tension a une amplitude de 10 V. Amplitude du courant ?`, String.raw`\(U = ZI\), donc en amplitudes \(I_m = \frac{U_m}{|Z|} = \frac{10}{50} = 0{,}2\) A.`],
      [String.raw`\(Z = 30 + 40j\) : module et argument ?`, String.raw`\(|Z| = \sqrt{30^2 + 40^2} = 50\ \Omega\) ; \(\arg Z = \arctan\frac{40}{30} \approx 53°\).`]
    ],
    "al1-calcul": [
      [String.raw`Calculer \((2 + i)(3 - i)\).`, String.raw`\(6 - 2i + 3i - i^2 = 6 + i + 1 = 7 + i\).`],
      [String.raw`Module et conjugué de \(z = 3 - 4i\) ?`, String.raw`\(|z| = \sqrt{9 + 16} = 5\) ; \(\bar z = 3 + 4i\).`]
    ],
    "al1-exp": [
      [String.raw`Forme exponentielle de \(1 - i\) ?`, String.raw`Distance \(\sqrt2\), angle \(-\frac\pi4\) : \(\sqrt2e^{-i\pi/4}\).`],
      [String.raw`Calculer \((1 + i)^4\).`, String.raw`\((1 + i)^2 = 2i\), donc \((1 + i)^4 = (2i)^2 = -4\).`]
    ],
    "al1-racines": [
      [String.raw`Résoudre \(z^2 + 9 = 0\).`, String.raw`\(z^2 = -9 = (3i)^2\) : \(z = 3i\) ou \(z = -3i\).`],
      [String.raw`Résoudre \(z^2 - 2z + 2 = 0\).`, String.raw`\(\Delta = 4 - 8 = -4 = (2i)^2\) : \(z = \frac{2 \pm 2i}{2} = 1 \pm i\).`]
    ],
    "al2-racines": [
      [String.raw`Reste de la division de \(X^3 + 2\) par \(X - 1\) ?`, String.raw`C'est \(P(1) = 1 + 2 = 3\).`],
      [String.raw`1 est-il racine double de \(X^2 - 2X + 1\) ?`, String.raw`Oui : \(X^2 - 2X + 1 = (X - 1)^2\). Ou : \(P(1) = 0\) et \(P'(1) = 2 - 2 = 0\).`]
    ],
    "al2-factorisation": [
      [String.raw`Factoriser \(X^2 + 1\) dans \(\C[X]\) et dans \(\R[X]\).`, String.raw`Dans \(\C\) : \((X - i)(X + i)\). Dans \(\R\) : il reste \(X^2 + 1\) (Δ &lt; 0, irréductible).`],
      [String.raw`Factoriser \(X^2 - 4\) dans \(\R[X]\).`, String.raw`\((X - 2)(X + 2)\) (racines 2 et −2).`]
    ],
    "al2-elements": [
      [String.raw`Décomposer \(\dfrac{1}{X(X - 1)}\).`, String.raw`\(\frac{1}{X - 1} - \frac1X\) (vérif en X = 2 : \(\frac12 = 1 - \frac12\)).`],
      [String.raw`Décomposer \(\dfrac{2}{(X - 1)(X + 1)}\).`, String.raw`On cache \((X - 1)\), X = 1 : \(\frac22 = 1\). On cache \((X + 1)\), X = −1 : \(\frac{2}{-2} = -1\). Résultat \(\frac{1}{X - 1} - \frac{1}{X + 1}\).`]
    ],
    "al3-pgcd": [
      [String.raw`PGCD(48, 18) par l'algorithme d'Euclide ?`, String.raw`\(48 = 2 \times 18 + 12\) ; \(18 = 1 \times 12 + 6\) ; \(12 = 2 \times 6 + 0\). PGCD = 6.`],
      [String.raw`Décomposer 60 en nombres premiers, puis donner son nombre de diviseurs.`, String.raw`\(60 = 2^2 \times 3 \times 5\) ; nombre de diviseurs \((2 + 1)(1 + 1)(1 + 1) = 12\).`]
    ]
  }
};
