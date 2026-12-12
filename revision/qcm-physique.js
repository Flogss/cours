/* QCM de physique (DE du 9 janvier). Bonne réponse = 1er choix. Réponses vérifiées par calcul. */
(function (Q) {
  if (!Q) return;
  Q.ajouter("physique", "Cinématique", "01-reperes-cinematique", [
    { id: "k-vitesse", q: "\\(x(t) = 3t^2 + 2t\\) (en m, \\(t\\) en s). Vitesse à \\(t = 2\\) s ?",
      c: ["14 m/s", ["16 m/s", "16 m est la POSITION \\(x(2)\\). La vitesse est la dérivée."], ["12 m/s", "On a oublié la dérivée de \\(2t\\). \\(v(t) = 6t + 2\\), donc \\(v(2) = 12 + 2 = 14\\) m/s."], ["6 m/s", "6 m/s² est l'accélération (dérivée seconde)."]],
      e: "\\(v(t) = x'(t) = 6t + 2\\), donc \\(v(2) = 14\\) m/s.",
      rc: "\\(v = \\frac{dx}{dt}\\), \\(a = \\frac{dv}{dt}\\)." },
    { id: "k-chute", q: "Un objet tombe depuis le repos (\\(g = 10\\) m/s², sans frottement). Distance parcourue en 3 s ?",
      c: ["45 m", ["90 m", "Il manque le \\(\\frac12\\) : \\(d = \\frac12 g t^2\\)."], ["30 m", "30 est la vitesse atteinte (\\(gt = 30\\) m/s), pas la distance. \\(d = \\frac12 g t^2 = 5 \\times 9 = 45\\) m."], ["15 m", "On a oublié le carré du temps : \\(\\frac12 \\times 10 \\times 3^2 = 45\\) m, pas \\(\\frac12 \\times 10 \\times 3\\)."]],
      e: "\\(d = \\frac12 g t^2 = \\frac12 \\times 10 \\times 9 = 45\\) m (et la vitesse vaut alors \\(gt = 30\\) m/s).",
      rc: "Mouvement uniformément accéléré depuis le repos : \\(v = at\\), \\(d = \\frac12 at^2\\)." },
    { id: "k-circulaire", d: 2, q: "Dans un mouvement circulaire uniforme, l'accélération est :",
      c: ["dirigée vers le centre, de norme \\(v^2/R\\)", ["nulle, car la vitesse est constante", "La NORME de la vitesse est constante, mais sa direction tourne : le vecteur vitesse change, donc \\(\\vec a \\neq \\vec 0\\)."], ["tangente à la trajectoire", "Une accélération tangente changerait la valeur de la vitesse. Ici la vitesse garde la même norme, seule sa direction tourne : l'accélération pointe vers le centre."], ["dirigée vers l'extérieur", "La « force centrifuge » est une sensation dans le référentiel qui tourne. Dans un référentiel galiléen, l'accélération est centripète (vers le centre), \\(a = \\frac{v^2}{R}\\)."]],
      e: "Le vecteur vitesse tourne sans changer de longueur : l'accélération est centripète, \\(a = \\frac{v^2}{R} = R\\omega^2\\).",
      rc: "Base de Frenet : \\(a_t = \\frac{dv}{dt}\\), \\(a_n = \\frac{v^2}{R}\\)." },
    { id: "k-conversion", q: "72 km/h en m/s ?",
      c: ["20 m/s", ["259,2 m/s", "Pour passer de km/h à m/s on DIVISE par 3,6."], ["7,2 m/s", "On a divisé par 10. Il faut diviser par 3,6 (1 km/h = \\(\\frac{1000}{3600}\\) m/s) : \\(\\frac{72}{3{,}6} = 20\\) m/s."], ["2 m/s", "On a divisé par 36. Le facteur est 3,6 : \\(\\frac{72}{3{,}6} = 20\\) m/s."]],
      e: "\\(72\\ \\text{km/h} = \\frac{72\\,000\\ \\text{m}}{3600\\ \\text{s}} = 20\\) m/s.",
      rc: "km/h → m/s : ÷ 3,6. m/s → km/h : × 3,6." },
    { id: "k-polaire", d: 3, q: "Un point parcourt un cercle de rayon \\(R\\) avec \\(\\dot\\theta = \\omega\\) constant. Vecteur vitesse en coordonnées polaires ?",
      c: ["\\(R\\omega\\,\\vec u_\\theta\\)", ["\\(R\\omega\\,\\vec u_r\\)", "\\(\\vec u_r\\) pointe vers l'extérieur ; la vitesse est tangente au cercle, donc selon \\(\\vec u_\\theta\\)."], ["\\(\\omega\\,\\vec u_\\theta\\)", "Il manque le rayon : \\(\\omega\\) est en rad/s, pas en m/s. \\(\\vec v = r\\dot\\theta\\,\\vec u_\\theta = R\\omega\\,\\vec u_\\theta\\)."], ["\\(R\\,\\vec u_\\theta\\)", "Il manque la vitesse angulaire : \\(R\\) est en mètres, pas en m/s. \\(\\vec v = R\\omega\\,\\vec u_\\theta\\)."]],
      e: "\\(\\vec v = \\dot r\\,\\vec u_r + r\\dot\\theta\\,\\vec u_\\theta\\). Ici \\(r = R\\) constant donc \\(\\dot r = 0\\) : \\(\\vec v = R\\omega\\,\\vec u_\\theta\\).",
      rc: "Polaires : \\(\\vec{OM} = r\\vec u_r\\), \\(\\vec v = \\dot r\\vec u_r + r\\dot\\theta\\vec u_\\theta\\)." }
  ]);

  Q.ajouter("physique", "Forces et lois de Newton", "02-forces-lois-de-newton", [
    { id: "n-inertie", q: "Si la somme des forces sur un objet est nulle :",
      c: ["il est immobile ou en mouvement rectiligne uniforme", ["il s'arrête forcément", "Sans force, rien ne freine : un objet en mouvement continue tout droit à vitesse constante."], ["son accélération est constante non nulle", "D'après \\(\\sum \\vec F = m\\vec a\\), une somme nulle donne \\(\\vec a = \\vec 0\\) : la vitesse ne change pas."], ["il tombe", "Un objet qui tombe subit son poids non compensé : la somme des forces n'est pas nulle. Si elle est nulle, la vitesse reste constante."]],
      e: "1re loi de Newton (principe d'inertie) : \\(\\sum \\vec F = \\vec 0 \\iff \\vec v\\) constant (dans un référentiel galiléen).",
      rc: "1re loi : inertie. 2e loi : \\(\\sum\\vec F = m\\vec a\\). 3e loi : actions réciproques." },
    { id: "n-pfd", q: "Une force de 10 N agit seule sur une masse de 2 kg. Accélération ?",
      c: ["5 m/s²", ["20 m/s²", "On a multiplié \\(F \\times m\\). \\(F = ma\\) donne \\(a = \\frac{F}{m} = \\frac{10}{2} = 5\\) m/s²."], ["0,2 m/s²", "Quotient inversé : \\(a = \\frac{F}{m} = \\frac{10}{2}\\), pas \\(\\frac{2}{10}\\)."], ["12 m/s²", "On a additionné force et masse, qui n'ont pas la même unité. \\(a = \\frac{F}{m} = 5\\) m/s²."]],
      e: "\\(a = \\frac{F}{m} = \\frac{10}{2} = 5\\) m/s².",
      rc: "2e loi de Newton : \\(\\sum \\vec F = m\\vec a\\)." },
    { id: "n-reciproque", q: "La Terre attire une pomme avec une force \\(F\\). La pomme attire la Terre avec :",
      c: ["une force de même norme \\(F\\), de sens opposé", ["une force beaucoup plus petite", "Les forces sont égales ; c'est l'ACCÉLÉRATION de la Terre qui est minuscule (masse énorme)."], ["une force nulle", "La Terre bouge très peu car sa masse est énorme, mais la force qu'elle subit n'est pas nulle : elle vaut exactement \\(F\\) (3e loi de Newton)."], ["une force de même sens", "Les forces réciproques sont opposées : \\(\\vec F_{\\text{pomme/Terre}} = -\\vec F_{\\text{Terre/pomme}}\\). La pomme tire la Terre vers elle."]],
      e: "3e loi de Newton : \\(\\vec F_{A/B} = -\\vec F_{B/A}\\), toujours, quelles que soient les masses.",
      rc: "Actions réciproques : même norme, même droite, sens opposés, sur deux objets différents." },
    { id: "n-poids", q: "Poids d'une personne de 70 kg (\\(g = 9{,}8\\) N/kg) ?",
      c: ["686 N", ["70 N", "70 kg est la masse. Le poids est une force : \\(P = mg\\)."], ["7,1 N", "On a divisé \\(70\\) par \\(9{,}8\\). Le poids est \\(P = mg = 70 \\times 9{,}8 = 686\\) N."], ["686 kg", "Le calcul est juste mais l'unité est fausse : un poids est une force, en newtons. La masse reste 70 kg."]],
      e: "\\(P = mg = 70 \\times 9{,}8 = 686\\) N.",
      rc: "Masse en kg (ne change pas), poids en N : \\(P = mg\\)." },
    { id: "n-plan-incline", d: 2, q: "Un objet glisse sans frottement sur un plan incliné d'angle \\(\\alpha\\). Accélération ?",
      c: ["\\(g\\sin\\alpha\\)", ["\\(g\\cos\\alpha\\)", "\\(g\\cos\\alpha\\) est la composante perpendiculaire au plan, compensée par la réaction."], ["\\(g\\)", "\\(g\\) correspond à la chute libre verticale (\\(\\alpha = 90°\\)). Sur une pente, seule la composante du poids parallèle au plan, \\(mg\\sin\\alpha\\), accélère l'objet."], ["\\(g\\tan\\alpha\\)", "\\(g\\tan\\alpha\\) deviendrait infini pour \\(\\alpha = 90°\\), absurde. La projection du poids sur la pente donne \\(g\\sin\\alpha\\)."]],
      e: "On projette le poids sur la pente : \\(mg\\sin\\alpha\\). La réaction est perpendiculaire au plan et ne compte pas. Donc \\(a = g\\sin\\alpha\\) (vérif : \\(\\alpha = 90°\\) → chute libre \\(a = g\\)).",
      rc: "Plan incliné : composante du poids le long de la pente \\(mg\\sin\\alpha\\), perpendiculaire \\(mg\\cos\\alpha\\)." }
  ]);

  Q.ajouter("physique", "Énergie, travail, puissance", "03-energie-travail-puissance", [
    { id: "e-cinetique", q: "Énergie cinétique d'une voiture de 1000 kg roulant à 20 m/s ?",
      c: ["200 kJ", ["400 kJ", "N'oublie pas le \\(\\frac12\\) : \\(E_c = \\frac12 mv^2\\)."], ["10 kJ", "On a oublié le carré de la vitesse : \\(\\frac12 \\times 1000 \\times 20 = 10\\,000\\). Avec \\(v^2 = 400\\) : 200 000 J."], ["20 kJ", "Il manque le carré et le \\(\\frac12\\) ne compense pas. \\(E_c = \\frac12 mv^2 = 500 \\times 400 = 200\\) kJ."]],
      e: "\\(E_c = \\frac12 \\times 1000 \\times 20^2 = 500 \\times 400 = 200\\,000\\) J.",
      rc: "\\(E_c = \\frac12 mv^2\\) (v au carré !)." },
    { id: "e-travail-poids", q: "Un objet de 2 kg descend de 5 m (\\(g = 10\\) N/kg). Travail du poids ?",
      c: ["+100 J", ["−100 J", "En descente, le poids va dans le sens du mouvement : travail MOTEUR, positif."], ["0 J", "Le travail du poids est nul seulement pour un déplacement horizontal. Ici l'objet descend de 5 m : \\(W = mgh = 100\\) J."], ["10 J", "On a oublié \\(g\\) : \\(2 \\times 5 = 10\\). \\(W = mgh = 2 \\times 10 \\times 5 = 100\\) J."]],
      e: "\\(W = mg(z_A - z_B) = 2 \\times 10 \\times 5 = +100\\) J.",
      rc: "\\(W_{\\vec P} = mg(z_{\\text{départ}} - z_{\\text{arrivée}})\\) : positif en descente." },
    { id: "e-conservation", d: 2, q: "Un objet est lâché sans vitesse de 20 m de haut (\\(g = 10\\), sans frottement). Vitesse au sol ?",
      c: ["20 m/s", ["400 m/s", "\\(v^2 = 400\\), il faut prendre la racine."], ["200 m/s", "On a oublié la racine (ou calculé \\(gh\\)). \\(v^2 = 2gh = 400\\), donc \\(v = \\sqrt{400} = 20\\) m/s."], ["10 m/s", "Vérifie : avec \\(v = 10\\), \\(\\frac12 v^2 = 50\\) J/kg alors que \\(gh = 200\\) J/kg. Il faut \\(v = \\sqrt{2gh} = 20\\) m/s."]],
      e: "Énergie mécanique conservée : \\(mgh = \\frac12 mv^2\\), donc \\(v = \\sqrt{2gh} = \\sqrt{400} = 20\\) m/s.",
      rc: "Sans frottement : \\(E_m = E_c + E_p\\) constante." },
    { id: "e-puissance", q: "Un moteur fournit 600 J en 2 minutes. Puissance moyenne ?",
      c: ["5 W", ["300 W", "Le temps doit être en secondes : 2 min = 120 s."], ["1200 W", "On a multiplié par le temps au lieu de diviser, et 2 minutes valent 120 s. \\(P = \\frac{600}{120} = 5\\) W."], ["0,2 W", "Quotient inversé : \\(P = \\frac{W}{t} = \\frac{600}{120} = 5\\) W, pas \\(\\frac{120}{600}\\)."]],
      e: "\\(P = \\frac{W}{t} = \\frac{600}{120} = 5\\) W.",
      rc: "\\(P = \\frac{E}{t}\\) avec \\(t\\) en secondes ; 1 W = 1 J/s." },
    { id: "e-conservation-condition", q: "L'énergie mécanique d'un système se conserve quand :",
      c: ["seules des forces conservatives travaillent (pas de frottement)", ["la vitesse est constante", "Une vitesse constante ne suffit pas : une voiture qui roule à vitesse constante en montée gagne de l'énergie potentielle. Il faut l'absence de travail de forces non conservatives."], ["l'objet est immobile au départ", "L'état de départ ne compte pas. Ce qui compte, c'est l'absence de frottements (forces non conservatives) pendant le mouvement."], ["le poids est nul", "Le poids est une force conservative : il ne fait pas perdre d'énergie mécanique. Ce sont les frottements qui en font perdre."]],
      e: "Les frottements (non conservatifs) transforment de l'énergie mécanique en chaleur : \\(\\Delta E_m = W_{\\text{frottements}} < 0\\).",
      rc: "\\(\\Delta E_m = W_{\\text{forces non conservatives}}\\)." }
  ]);

  Q.ajouter("physique", "Structure de la matière", "04-structure-de-la-matiere", [
    { id: "m-nucleons", q: "L'atome \\(^{35}_{17}\\mathrm{Cl}\\) contient :",
      c: ["17 protons, 18 neutrons, 17 électrons", ["17 protons, 35 neutrons", "35 = nombre total de nucléons (protons + neutrons). Neutrons = 35 − 17."], ["18 protons, 17 neutrons", "Protons et neutrons sont inversés. Le nombre du bas \\(Z = 17\\) donne les protons ; les neutrons sont \\(A - Z = 35 - 17 = 18\\)."], ["35 protons, 17 électrons", "35 est le nombre de nucléons \\(A\\) (protons + neutrons), pas de protons. Il y a \\(Z = 17\\) protons."]],
      e: "\\(Z = 17\\) protons (et 17 électrons, l'atome est neutre). \\(A = 35\\) nucléons, donc \\(35 - 17 = 18\\) neutrons.",
      rc: "\\(^A_Z X\\) : \\(Z\\) protons, \\(A - Z\\) neutrons." },
    { id: "m-photon", d: 2, q: "Énergie d'un photon de longueur d'onde 500 nm (\\(h = 6{,}63 \\times 10^{-34}\\), \\(c = 3 \\times 10^8\\)) ?",
      c: ["≈ 2,5 eV", ["≈ 4,0 × 10⁻¹⁹ eV", "4,0 × 10⁻¹⁹ est la valeur en JOULES. Pour les eV, on divise par 1,6 × 10⁻¹⁹."], ["≈ 0,4 eV", "On a gardé \\(4{,}0\\) (la valeur en \\(10^{-19}\\) J) sans convertir. En eV on divise par \\(1{,}6 \\times 10^{-19}\\) : \\(\\frac{4{,}0}{1{,}6} \\approx 2{,}5\\) eV."], ["≈ 25 eV", "Erreur d'un facteur 10, souvent sur les nanomètres : \\(500\\) nm \\(= 5 \\times 10^{-7}\\) m. On trouve \\(\\approx 4{,}0 \\times 10^{-19}\\) J \\(\\approx 2{,}5\\) eV (lumière visible : 1,6 à 3,3 eV)."]],
      e: "\\(E = \\frac{hc}{\\lambda} = \\frac{6{,}63 \\times 10^{-34} \\times 3 \\times 10^8}{500 \\times 10^{-9}} \\approx 4{,}0 \\times 10^{-19}\\) J, soit \\(\\frac{4{,}0 \\times 10^{-19}}{1{,}6 \\times 10^{-19}} \\approx 2{,}5\\) eV.",
      rc: "\\(E = h\\nu = \\frac{hc}{\\lambda}\\) ; 1 eV = 1,6 × 10⁻¹⁹ J ; λ en mètres." },
    { id: "m-config-o", q: "Configuration électronique de l'oxygène (\\(Z = 8\\)) ?",
      c: ["\\(1s^2\\,2s^2\\,2p^4\\)", ["\\(1s^2\\,2s^2\\,2p^6\\)", "Ça fait 10 électrons (le néon). L'oxygène en a 8."], ["\\(1s^2\\,2p^6\\)", "On a sauté la sous-couche \\(2s\\), qui se remplit avant \\(2p\\). Et cela ferait \\(2 + 6 = 8\\) électrons mal rangés : \\(1s^2\\,2s^2\\,2p^4\\)."], ["\\(1s^2\\,2s^4\\,2p^2\\)", "Une sous-couche \\(s\\) contient au plus 2 électrons, donc \\(2s^4\\) est impossible. On a \\(1s^2\\,2s^2\\,2p^4\\)."]],
      e: "On remplit dans l'ordre \\(1s\\) (2 max), \\(2s\\) (2 max), \\(2p\\) (6 max) : \\(2 + 2 + 4 = 8\\).",
      rc: "Klechkowski : 1s, 2s, 2p, 3s, 3p, 4s, 3d… ; s ≤ 2, p ≤ 6, d ≤ 10 électrons." },
    { id: "m-cfc", d: 2, q: "Nombre d'atomes par maille dans un cristal cubique à faces centrées (CFC) ?",
      c: ["4", ["14", "On compte les atomes visibles, mais chacun est partagé entre plusieurs mailles."], ["2", "2 atomes par maille, c'est le cubique centré (\\(8 \\times \\frac18 + 1\\)). Le CFC a 6 atomes de face partagés en deux : \\(1 + 6 \\times \\frac12 = 4\\)."], ["1", "1 atome par maille, c'est le cubique simple (seulement les sommets). En CFC on ajoute les faces : \\(1 + 3 = 4\\)."]],
      e: "8 sommets partagés entre 8 mailles : \\(8 \\times \\frac18 = 1\\) ; 6 faces partagées entre 2 mailles : \\(6 \\times \\frac12 = 3\\). Total 4.",
      rc: "Cubique simple : 1 ; cubique centré : 2 ; CFC : 4." },
    { id: "m-bandes", q: "Un semi-conducteur (comme le silicium) se caractérise par :",
      c: ["une petite bande interdite (environ 1 eV)", ["des bandes de valence et de conduction qui se chevauchent", "Bandes qui se chevauchent : c'est un conducteur (métal). Un semi-conducteur a une petite bande interdite, environ 1 eV."], ["une très grande bande interdite (plus de 5 eV)", "Un grand gap caractérise un isolant (diamant ≈ 5,5 eV). Le silicium a un gap d'environ 1,1 eV."], ["l'absence de bande de valence", "Tous les solides ont une bande de valence. Ce qui distingue le semi-conducteur, c'est un petit gap (≈ 1 eV) entre valence et conduction."]],
      e: "Conducteur : bandes qui se touchent. Isolant : grand gap. Semi-conducteur : petit gap (Si ≈ 1,1 eV), franchissable avec un peu d'énergie (chaleur, lumière).",
      rc: "Bande de valence, bande interdite (gap), bande de conduction." }
  ]);

  Q.ajouter("physique", "Ondes mécaniques", "05-ondes-mecaniques", [
    { id: "o-lambda", q: "Un son se propage à 340 m/s avec une fréquence de 680 Hz. Longueur d'onde ?",
      c: ["0,5 m", ["2 m", "C'est \\(f/v\\) inversé : \\(\\lambda = v / f\\)."], ["231 200 m", "On a multiplié \\(v \\times f\\). La longueur d'onde est \\(\\lambda = \\frac{v}{f} = \\frac{340}{680} = 0{,}5\\) m."], ["2 cm", "Quotient inversé : \\(\\frac{680}{340} = 2\\), et sans unité de longueur. \\(\\lambda = \\frac{v}{f} = 0{,}5\\) m."]],
      e: "\\(\\lambda = \\frac{v}{f} = \\frac{340}{680} = 0{,}5\\) m.",
      rc: "\\(\\lambda = vT = \\frac{v}{f}\\)." },
    { id: "o-retard", q: "Une onde se propage à 340 m/s. Retard pour parcourir 1,7 km ?",
      c: ["5 s", ["0,2 s", "Quotient inversé : \\(\\tau = \\frac{d}{v} = \\frac{1700}{340} = 5\\) s."], ["578 s", "On a multiplié \\(1{,}7 \\times 340\\). Le retard est \\(\\frac{d}{v}\\), avec \\(d\\) en mètres : \\(\\frac{1700}{340} = 5\\) s."], ["50 s", "Erreur de conversion : 1,7 km = 1700 m (et non 17 000 m). \\(\\frac{1700}{340} = 5\\) s."]],
      e: "\\(\\tau = \\frac{d}{v} = \\frac{1700}{340} = 5\\) s.",
      rc: "Retard \\(\\tau = \\frac{d}{v}\\) (distance en m)." },
    { id: "o-longitudinale", q: "Le son dans l'air est une onde :",
      c: ["longitudinale (compression dans le sens de propagation)", ["transversale", "Dans une onde transversale (corde), la perturbation est perpendiculaire à la propagation. Dans l'air, les molécules oscillent dans le sens de propagation : longitudinale."], ["électromagnétique", "Le son a besoin d'un milieu matériel (il ne passe pas dans le vide) : c'est une onde mécanique, pas électromagnétique."], ["qui transporte de la matière", "Les molécules d'air oscillent autour de leur position sans avancer avec l'onde. Une onde transporte de l'énergie, pas de matière."]],
      e: "L'air est comprimé et dilaté dans la direction où l'onde avance : onde longitudinale. Une onde transporte de l'énergie, pas de matière.",
      rc: "Transversale : perturbation ⟂ propagation (corde). Longitudinale : parallèle (son, ressort)." },
    { id: "o-decibels", d: 2, q: "Une source produit 60 dB. Deux sources identiques ensemble produisent :",
      c: ["≈ 63 dB", ["120 dB", "Les décibels ne s'additionnent pas : on additionne les INTENSITÉS, puis on reprend le log."], ["60 dB", "Deux sources doublent l'intensité, donc le niveau augmente : \\(10\\log 2 \\approx 3\\) dB de plus, soit 63 dB."], ["66 dB", "+6 dB correspond à une intensité multipliée par 4. Doubler l'intensité ajoute \\(10\\log 2 \\approx 3\\) dB : 63 dB."]],
      e: "Intensité doublée : \\(L = 10\\log(2I/I_0) = 60 + 10\\log 2 \\approx 60 + 3 = 63\\) dB.",
      rc: "\\(L = 10\\log\\frac{I}{I_0}\\) ; ×2 sur l'intensité → +3 dB ; ×10 → +10 dB." },
    { id: "o-stationnaire", d: 2, q: "Corde de 0,5 m fixée aux deux bouts. Longueur d'onde du mode fondamental ?",
      c: ["1 m", ["0,5 m", "Le fondamental a un seul fuseau, qui fait une DEMI-longueur d'onde : \\(L = \\lambda/2\\)."], ["0,25 m", "On a divisé \\(L\\) par 2. Au mode fondamental, la corde contient une demi-longueur d'onde : \\(L = \\frac{\\lambda}{2}\\), donc \\(\\lambda = 2L = 1\\) m."], ["2 m", "On a multiplié par 4. Mode fondamental : \\(L = \\frac{\\lambda}{2}\\), donc \\(\\lambda = 2 \\times 0{,}5 = 1\\) m."]],
      e: "Modes propres : \\(L = n\\frac{\\lambda}{2}\\). Pour \\(n = 1\\) : \\(\\lambda = 2L = 1\\) m.",
      rc: "Corde fixée aux 2 bouts : \\(\\lambda_n = \\frac{2L}{n}\\), \\(f_n = n\\frac{v}{2L}\\)." }
  ]);
})(typeof window !== "undefined" ? window.QCM : globalThis.QCM);
