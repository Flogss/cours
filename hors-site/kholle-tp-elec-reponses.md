# TP d'électricité : comment tu as obtenu chaque réponse

Pour chaque réponse écrite dans tes comptes rendus, voici :
- **Méthode** : ce qu'il fallait faire (un calcul, ou bien un réglage et une lecture dans Multisim ou à l'oscilloscope) ;
- **Calcul** : le calcul pas à pas, avec les nombres.

Les réponses qui étaient fausses sont signalées par ⚠️, et corrigées. Tous les calculs ont été vérifiés en Python.

---

# TP1 — Fondamentaux

## Q1 — Les icônes de composants (1 : sources, 2 : passifs, 3 : diodes, 4 : transistors)
**Méthode :** on clique sur chaque icône de la barre horizontale « Place component ». On lit le nom du groupe (« Group ») dans la fenêtre qui s'ouvre.
- 1 = *Sources* (tension, courant, masse) ;
- 2 = *Basic* (R, L, C, interrupteurs) ;
- 3 = *Diodes* (Zener, LED, pont) ;
- 4 = *Transistors*.

## Q2 — Les instruments (5 : multimètre, 6 : générateur de fonctions, 7 : wattmètre, 8 : oscilloscope)
**Méthode :** on passe la souris sur chaque icône de la barre verticale de droite, et une bulle donne le nom de l'instrument.

## Q3-a — XMM1 en dérivation = voltmètre ; XMM2 en série = ampèremètre
**Méthode :** on regarde le schéma.
- XMM1 a ses deux fils aux deux bornes de R1 : il est **en dérivation**. Il voit la même tension que R1 : c'est donc lui le **voltmètre**.
- XMM2 est sur le fil, dans la boucle : le courant **le traverse**. Il est **en série** : c'est donc lui l'**ampèremètre**.

## Q3-a — Source continue de 1 V : en mode DC, V = 1 V et I = 1 mA
**Calcul :**
- La source est branchée directement aux bornes de R1, donc **V = 1 V**.
- **Loi d'Ohm** : I = V/R = 1 / 1000 = **1 mA**.

## Q3-a — Même source continue : en mode AC, I = 0 et V = 0
**Méthode :** le mode AC ne mesure que la partie **qui varie** du signal, c'est-à-dire sa valeur efficace sans la composante continue. Une tension continue ne varie pas, donc le multimètre affiche **0**.

## Q3-b — Sinus de 1 Vpk : en mode AC, V = 707 mV et I = 707 µA
**Calcul :**
- Le mode AC affiche la **valeur efficace**. Pour un sinus d'amplitude V_max, la valeur efficace vaut V_max/√2.
- **V_eff** = 1/√2 = 0,707 V = **707 mV**.
- **Loi d'Ohm** : I_eff = 0,707 / 1000 = **707 µA**.

## Q3-b — Même sinus : en mode DC, I = 0 et V = 0
**Méthode :** le mode DC affiche la **valeur moyenne**. Un sinus passe autant de temps au-dessus de 0 qu'en dessous, donc sa moyenne vaut **0**.

## Q3-c — Le mode AC donne la valeur efficace, le mode DC la valeur moyenne
C'est la conclusion des quatre mesures précédentes.

## Q4 — P1 = 1 mW, P2 = 0,5 mW (les wattmètres affichent 1 mW et 500 µW)
**Calcul :**
- La formule à utiliser est P = U²_eff / R.
- **P1** (source continue de 1 V) : la valeur efficace d'une tension continue est la tension elle-même, 1 V. P1 = 1² / 1000 = **1 mW**.
- **P2** (sinus d'amplitude 1 V) : U_eff = 1/√2. P2 = (1/√2)² / 1000 = (1/2) / 1000 = **0,5 mW**.
- Ta formule P2 = U²/(2R) donne le même résultat : U_max²/(2R) = (U_max/√2)²/R.

**Méthode :** pour vérifier, on lance la simulation et on lit chaque wattmètre. On trouve 1 mW et 500 µW, comme prévu par la théorie.

## Q5-b — La courbe est F(x) = 1/x
**Méthode :** le *Parameter Sweep* fait varier R1 de 100 Ω à 5 kΩ, et trace à chaque fois le courant I(V1).

**Calcul :**
- **Loi d'Ohm** : I = V1/R1 = 1/R1. C'est une **hyperbole**, de la forme 1/x.
- **Vérification sur deux points** :
  - R1 = 100 Ω donne I = 10 mA ;
  - R1 = 5 kΩ donne I = 0,2 mA.

## Q6 — Une source de tension, car la tension reste constante
**Méthode :** on reprend le même balayage, mais cette fois on choisit en sortie la **tension** aux bornes de R1.

**Ce qu'on observe :**
- La courbe est une droite horizontale à 1 V.
- Que R1 vaille 100 Ω ou 5 kΩ, la tension ne bouge pas.
- Une source qui garde **sa tension** quelle que soit la charge est, par définition, une **source de tension**.

## Q7 — La grandeur relevée est un courant de 55 µA ; c'est une source de courant
**Méthode :** on lance le *Run* déjà programmé dans le fichier, et on lit la courbe.
- La courbe est une droite horizontale à **55 µA**, quelle que soit la résistance balayée.
- C'est le courant qui ne dépend pas de la charge : il s'agit d'une **source de courant**.

## Q8 — Source de tension idéale : R → 0 ; source de courant idéale : R → ∞
**Raisonnement pour Thévenin :**
- La tension de sortie s'écrit V_AB = E − R·I.
- Pour qu'elle ne dépende pas du courant I (donc pas de la charge), il faut que le terme R·I disparaisse, c'est-à-dire **R → 0**.

**Raisonnement pour Norton :**
- Le courant de sortie s'écrit I_AB = I_N − V/R. La partie V/R est le courant qui « fuit » dans la résistance interne.
- Pour qu'il ne dépende pas de la charge, ce terme doit disparaître, c'est-à-dire **R → ∞**.

## Q9 — Le modèle de Thévenin : V = 3 V, R = 3 kΩ ; le modèle de Norton : I = 1 mA, R = 3 kΩ
**Calcul de E_th (la tension à vide, A et B non reliés) :**
- Aucun courant ne sort par A. Donc aucun courant ne traverse le 2 kΩ placé vers A, et il n'y a aucune chute de tension dedans.
- La tension entre A et B est donc celle aux bornes de R₀.
- Pont diviseur entre R (2 kΩ) et R₀ (2 kΩ) : E_th = E·R₀/(R + R₀) = 6 × 2/4 = **3 V**.

**Calcul de R_th :**
- On éteint la source : E est remplacée par un fil.
- Vu depuis A et B, on trouve le 2 kΩ côté A, en série avec (R // R₀).
- R_th = 2 + (2×2)/(2+2) = 2 + 1 = **3 kΩ**.

**Calcul de I_N :**
- I_N = E_th / R_th = 3 V / 3 kΩ = **1 mA**.
- R_N = R_th = **3 kΩ** : c'est la même résistance dans les deux modèles.

## Q9-a — Mesures : V₀ = 3 V et I₀ = 1 mA
**Méthode :**
- On branche le multimètre en **voltmètre** entre A et B. Sa résistance est infinie, donc A et B sont bien « à vide » : on lit **V₀ = 3 V**, et c'est E_th.
- Puis on le passe en **ampèremètre** entre A et B. Sa résistance est nulle, donc A et B sont en **court-circuit** : on lit **I₀ = 1 mA**, et c'est I_N.

**Vérification par le calcul** du courant de court-circuit :
1. Une fois A et B reliés, le 2 kΩ côté A se retrouve en parallèle avec R₀ : 2 // 2 = 1 kΩ.
2. La source voit 2 + 1 = 3 kΩ, donc elle débite I = 6/3 = 2 mA.
3. Ce courant se partage en deux moitiés égales entre les deux branches de 2 kΩ. Il passe donc **1 mA** par A et B.

## Q9-b — Avec la charge : V₀ = 3 V, V₁ = 0,75 V, d'où R = 3 kΩ
**Méthode :**
- Interrupteur **ouvert** : on lit **V₀ = 3 V**, c'est E_th.
- Interrupteur **fermé** : Rc = 1 kΩ est branchée, et on lit **V₁ = 0,75 V**.

**Calcul :**
- Avec la charge, R_th et Rc forment un **pont diviseur** : V₁ = V₀ · Rc/(R_th + Rc).
- On isole R_th : R_th = Rc·(V₀/V₁ − 1) = 1 kΩ × (3/0,75 − 1) = 1 × (4 − 1) = **3 kΩ**.

**Intérêt :** on trouve R_th **sans court-circuiter** la source. Sur un vrai montage, un court-circuit peut détruire la source.

## Q10-a — L'effet de chaque source ⚠️
Ta copie disait v''₀ = 44 µV et v₀ = 2 V. **C'est faux.** Voici le bon calcul.

**V₁ seule** (S2 désactive V₂, qui est remplacée par un fil) :
1. R₀ et R₂ se retrouvent en parallèle : 2 // 2 = 1 kΩ.
2. Pont diviseur avec R1 : v'₀ = 6 × 1/(2 + 1) = **2 V**.

**V₂ seule** (V₁ remplacée par un fil) : le montage est symétrique.
1. Cette fois, R₀ et R₁ sont en parallèle : 1 kΩ.
2. Pont diviseur avec R2 : v''₀ = 3 sin(ωt) × 1/3 = **sin(ωt)** (amplitude 1 V).

**Les deux sources ensemble** : on additionne les deux effets. **v₀(t) = 2 + sin(ωt)**.

## Q10-b — Valeur moyenne = 2 V, amplitude = 1 V
**Méthode :** à l'oscilloscope, on place un curseur sur le **sommet** de la courbe (3 V) et l'autre sur le **creux** (1 V).
- **Valeur moyenne** = (max + min)/2 = (3 + 1)/2 = **2 V**.
- **Amplitude** = (max − min)/2 = (3 − 1)/2 = **1 V**.

Ces deux mesures confirment v₀ = 2 + sin(ωt).

---

# TP2 — Régime sinusoïdal

## Q1 — V₂max = 0,709 V et φ = 44,85° (théorie)
**Calcul de l'amplitude :**
1. **Réactance de C** : on commence par calculer ω puis 1/(Cω).
   - ω = 2π × 1000 = 6283 rad/s ;
   - 1/(Cω) = 1/(10⁻⁶ × 6283) = **159,15 Ω**.
2. **Pont diviseur en complexe** : V₂ = V₁ · R / (R + 1/(jCω)) = V₁ · R / (R − j/(Cω)).
3. **Module** : V₂max = V₁max · R / √(R² + (1/Cω)²) = 1 × 160 / √(160² + 159,15²) = 160 / 225,7 = **0,709 V**.

**Calcul de la phase :**
- Le dénominateur R − j/(Cω) a pour argument −arctan((1/Cω)/R).
- La phase de V₂ est l'opposé de cet argument : φ = +arctan(159,15/160) = arctan(0,995) = **44,85°**.

## Q1 — Les réglages : Timebase/Scale règle le temps, Channel/Scale règle l'amplitude
- **Timebase/Scale** : secondes par carreau (axe horizontal). On le règle pour voir 1 période, ici T = 1 ms.
- **Channel A/B Scale** : volts par carreau (axe vertical). On le règle pour que la courbe remplisse l'écran.

## Q1 — Mesures : V₂max = 702 mV et Δt ⚠️
**Méthode pour V₂max :** on place un curseur sur le **sommet** de V₂ et on lit la tension : 702 mV. C'est proche de la théorie (709 mV).

**Méthode pour Δt :**
1. On place un curseur au passage par 0 **en montant** de V₂.
2. On place l'autre au passage par 0 **en montant** de V₁.
3. L'écart entre les deux vaut **Δt = 125 µs**. ⚠️ Tu avais écrit 0,125 **s** : c'est 0,125 **ms**.

**Calcul du déphasage :** φ = ω·Δt = 6283 × 125·10⁻⁶ = 0,785 rad = **45°**. On peut aussi faire 360° × Δt/T = 360 × 0,125/1 = 45°.

## Q2 — Lissajous : sin φ = (V₂(M) − V₂(N)) / (2V₂max)
**Démonstration :**
1. **Points M et N** : ce sont les points de la courbe où V₁ = V₁max·sin(ωt) vaut 0, c'est-à-dire ωt = 0 ou ωt = π.
2. **En ωt = 0** : V₂(M) = V₂max·sin(0 + φ) = V₂max·sin φ.
3. **En ωt = π** : V₂(N) = V₂max·sin(π + φ) = −V₂max·sin φ.
4. **On soustrait** : V₂(M) − V₂(N) = 2V₂max·sin φ, d'où la formule.

## Q2 — sin φ = 0,705, donc φ = 44,9°
**Méthode :** en mode B/A, on place les curseurs sur les deux points où l'ellipse coupe l'axe vertical, et on lit V₂(M) et V₂(N). On lit aussi V₂max, le point le plus haut de l'ellipse.

**Calcul :**
- sin φ = (V₂(M) − V₂(N))/(2V₂max) = **0,705** ;
- φ = arcsin(0,705) = **44,9°**.

## Q3 — AC Sweep : V₂max = 711 mV et φ = 44,84° à 1 kHz
**Méthode :**
1. Simulate → Analyses → **AC Sweep**, de 100 Hz à 10 kHz, avec V(R1) en sortie.
2. Grapher trace deux courbes : le **module** et la **phase**, en fonction de f.
3. On place le curseur sur f = 1 kHz et on lit **711 mV** sur la courbe du module, **44,84°** sur celle de la phase.

Ces valeurs sont cohérentes avec la théorie (709 mV et 44,85°) et avec l'oscilloscope.

## Q4 — Y = 3,14·10⁻³ + j3,12·10⁻³ S
**Calcul :**
1. **Impédance** : Z = R − j/(Cω) = 160 − j159,15.
2. **Astuce pour inverser** : Y = 1/Z = Z*/|Z|². On multiplie en haut et en bas par le conjugué.
3. **Le dénominateur** : |Z|² = 160² + 159,15² = 25 600 + 25 329 = **50 929**.
4. **Le résultat** : Y = (160 + j159,15)/50 929 = **3,14·10⁻³ + j3,12·10⁻³ S**.

## Q4 — S, puis P = 1,57 mW et Q = −1,56 mVAR
**Calcul :**
1. **Formule** : S = ½·V·I*, avec I = Y·V. Donc S = ½·V·V*·Y* = ½|V|²·Y*. Le ½ vient de ce qu'on travaille avec des amplitudes.
2. **Ici |V| = 1**, donc S = ½(3,14·10⁻³ − j3,12·10⁻³).
3. **Partie réelle** : **P = 1,57 mW**.
4. **Partie imaginaire** : **Q = −1,56 mVAR**. Elle est négative parce que le circuit est capacitif.

## Q4 — AC Sweep des puissances : P(V1) = 2,25 mW, P(R1) = 1,58 mW, P(C1) = 1,56 mW
**Méthode :** même analyse AC Sweep, avec en sortie P(V1), P(R1) et P(C1). On place le curseur à 1 kHz et on lit chaque courbe.

**Comment comparer avec le calcul :**
- **P(R1) = 1,58 mW** correspond à **P** (1,57 mW) : seule la résistance consomme de la puissance active.
- **P(C1) = 1,56 mW** correspond à **|Q|** (1,56 mVAR) : le condensateur ne fait qu'échanger de la puissance réactive.
- **P(V1) = 2,25 mW** correspond à **|S|** = √(1,57² + 1,56²) = 2,22 mVA. La source fournit la puissance apparente : c'est l'hypoténuse du triangle des puissances.

## Q5 — RLC parallèle : Y(ω), f₀ = 10,07 kHz, V_MAX = 1 V, P_R = 0,5 mW
**Calcul de Y(ω) :**
- En parallèle, on additionne les admittances : Y = 1/R + jCω + 1/(jLω).
- Comme 1/j = −j : **Y = 1/R + j(Cω − 1/(Lω))**.

**Calcul de f₀ :**
- I et V sont en phase quand Y est **réel**, c'est-à-dire quand Cω = 1/(Lω).
- On en tire ω₀ = 1/√(LC) :
  - LC = 2,5·10⁻³ × 10⁻⁷ = 2,5·10⁻¹⁰, et sa racine vaut 1,581·10⁻⁵ ;
  - ω₀ = 63 246 rad/s ;
  - f₀ = ω₀/2π = **10,07 kHz**.

**Calcul de V_MAX :**
- À la résonance, Y = 1/R.
- V_MAX = I_MAX/Y = R·I_MAX = 1000 × 10⁻³ = **1 V**.

**Calcul de P_R :**
- P = V_MAX²/(2R) = 1/2000 = **0,5 mW**.
- On divise par 2 parce que V_MAX est une amplitude.

## Q6 — AC Sweep : V_max = 0,997 V à f₀ ≈ 10 kHz
**Méthode :** AC Sweep de 1 à 20 kHz, avec V en sortie. On place le curseur au **sommet** du pic, et on lit 0,997 V et environ 10 kHz.

Ces mesures sont conformes à la théorie (1 V et 10,07 kHz).

## Q7 — Les puissances à la résonance ⚠️
Tes valeurs (130 nW, 8 VAR, 83 nVAR) sont fausses. Tu as sans doute placé le curseur loin du pic, ou mal lu l'unité.

**Méthode :** on place le curseur **au sommet du pic**, à 10,07 kHz, sur chaque courbe.

**Calcul des bonnes valeurs :**
- **P_R** = V²/(2R) = **0,5 mW**.
- **Lω₀** = 2,5·10⁻³ × 63 246 = **158,1 Ω**.
- **Q_L** = V²/(2Lω₀) = 1/(2 × 158,1) = **+3,16 mVAR**.
- **Q_C** = −V²·Cω₀/2 = **−3,16 mVAR**. Le condensateur compense exactement la bobine.

## Q8 — q = RCω₀ = 6,32 ⚠️ (et non « 3,16 mW »)
**Calcul de trois façons, qui doivent toutes donner 6,32 :**
- **RCω₀** = 1000 × 10⁻⁷ × 63 246 = **6,32** ;
- **R/(Lω₀)** = 1000/158,1 = **6,32** ;
- **Q_L/P_R** = 3,16 mVAR / 0,5 mW = **6,32**.

**Attention :** q est un rapport de deux puissances, donc il **n'a pas d'unité**.

## Q9 — RLC série : Z(ω), f₀ = 10,07 kHz, I_MAX = 38,5 mA, P = 19,2 mW
**Calcul de Z(ω) :**
- En série, on additionne les impédances : Z = R + jLω + 1/(jCω).
- Comme 1/j = −j : **Z = R + j(Lω − 1/(Cω))**.

**Calcul de f₀ :**
- I et V sont en phase quand Z est réel, c'est-à-dire quand Lω = 1/(Cω).
- On retrouve ω₀ = 1/√(LC), d'où **la même f₀ = 10,07 kHz**.

**Calcul de I_MAX :**
- À la résonance, Z = R.
- I_MAX = V_MAX/R = 1/26 = **38,5 mA**.

**Calcul de P :**
- P = ½·R·I_MAX² = ½ × 26 × 0,0385² = **19,2 mW**.
- Autre façon : V_MAX²/(2R) = 1/52, ce qui donne la même chose.

## Q10 — Mesures : P_R = 19,18 mW, P_L = 116 mW, P_C = 117 mW ; q ⚠️
**Méthode :** AC Sweep des trois puissances, avec le curseur au sommet du pic.

**Vérification par la théorie :**
- Q_L = ½·Lω₀·I² = ½ × 158,1 × 0,0385² = **117 mVAR**. C'est la même valeur pour C, au signe près.

**Calcul de q :**
- Avec tes mesures : q = Q_L/P_R = 117/19,18 = **6,1**. Ce calcul était juste.
- Avec les formules : q = Lω₀/R = 158,1/26 = **6,08**. ⚠️ Tu avais écrit 6,32 en reprenant les nombres du circuit parallèle, mais ici R vaut 26 Ω et non 1 kΩ.

---

# TP3 — Mesures à l'oscilloscope

## Q1 — Vpp = 5 V, T = 1 ms, f = 1 kHz
**Méthode :**
1. On met l'oscilloscope en mode « Par défaut ».
2. On règle le **trigger** sur front montant à 0,2 V : la courbe s'arrête de défiler.
3. On règle la base de temps pour voir 2 périodes.

**Mesures avec les curseurs :**
- **Curseurs horizontaux** sur le haut et le bas du carré : l'écart donne **Vpp = 5 V**.
- **Curseurs verticaux** sur deux fronts montants qui se suivent : l'écart donne **T = 1 ms**.
- **Fréquence** : f = 1/T = 1/0,001 = **1 kHz**.

## Q2 — R_S → 0, R_C → 0, C_C → 0, R_osc → ∞, C_osc → 0
**Raisonnement, élément par élément :**
- **R_S et R_C** sont **en série** sur le chemin du signal. Une partie de la tension se perd dedans. Pour ne rien perdre, il faut qu'elles soient **nulles**.
- **C_C et C_osc** sont **en parallèle** vers la masse. En haute fréquence, le courant « fuit » par ces condensateurs. Pour éviter cette fuite, il faut qu'ils soient **nuls**.
- **R_osc** est aussi en parallèle vers la masse. Pour qu'elle ne prenne aucun courant, il faut qu'elle soit **infinie**.

## Q3 — Les valeurs de la documentation : R_S = 50 Ω, R_osc = 1 MΩ, C_osc = 20 pF
**Méthode :** ce sont les spécifications de NI-VirtualBench, lues dans sa documentation technique.

## Q3 — Le circuit équivalent : V, R, C, A(0) et f₀
**Construction pas à pas :**
1. **C_C et C_osc** sont en parallèle, donc ils s'additionnent : **C = C_C + C_osc**.
2. **Thévenin** : on prend le reste du circuit (V_S, R_S + R_C, R_osc), vu depuis les bornes de C, et on le remplace par son équivalent de Thévenin.
   - **V = V_S · R_osc/(R_S + R_C + R_osc)** : c'est un pont diviseur.
   - **R = (R_S + R_C)·R_osc/(R_S + R_C + R_osc)** : c'est (R_S + R_C) en parallèle avec R_osc.
3. **On obtient un circuit RC passe-bas** :
   - en complexe : V_osc = V/(1 + jRCω) ;
   - en module : A(f) = A(0)/√(1 + (f/f₀)²) ;
   - avec **A(0) = R_osc/(R_S + R_C + R_osc)** et **f₀ = 1/(2πRC)**.

## Q3 — A(0) ≈ 1 et f₀ < 159 MHz
**Calcul :**
- **A(0)** : R_osc = 1 MΩ est bien plus grand que R_S + R_C (environ 50 Ω). Donc **A(0) ≈ 1**.
- **f₀** :
  - On ne connaît pas la sonde, mais on sait deux choses : R ≥ R_S et C ≥ C_osc.
  - Donc f₀ = 1/(2πRC) ≤ 1/(2π·R_S·C_osc) = 1/(2π × 50 × 20·10⁻¹²) = **159 MHz**.
  - C'est la meilleure valeur possible, celle qu'on aurait avec une sonde parfaite.

## Q4 — Le tableau, A(0) = 1 et f₀ ≈ 8,6 MHz
**Méthode :**
1. On règle le générateur sur un sinus de 10 V crête-à-crête.
2. Pour chaque fréquence du tableau, on mesure V_osc crête-à-crête avec les curseurs.
3. On calcule **A = V_osc/V_S**. Par exemple, à 5 MHz : 8,64/10 = 0,864.

**Lecture de A(0) :** c'est le **plateau** de la courbe aux basses fréquences. De 20 kHz à 1 MHz, A ≈ 1, donc **A(0) = 1**.

**Lecture de f₀ :** f₀ est la fréquence où A = A(0)/√2 = **0,707**.
- **Méthode 1, sur le graphe** : 0,707 tombe entre 7 MHz (A = 0,776) et 10 MHz (A = 0,66), donc f₀ est environ entre 8,6 et 8,8 MHz.
- **Méthode 2, avec la formule** : on prend un point mesuré et on isole f₀ dans A = 1/√(1+(f/f₀)²), ce qui donne f₀ = f/√(1/A² − 1).
  - Avec le point à 5 MHz : f₀ = 5/√(1/0,864² − 1) = 5/0,583 = **8,58 MHz**.
  - Les points à 7 MHz et 20 MHz redonnent eux aussi environ 8,6 MHz. Le modèle est donc bon.

**Commentaire :**
- Les mesures sont fidèles jusqu'à environ 1 MHz.
- La limite (8,6 MHz) est bien plus basse que les 159 MHz théoriques. C'est la **capacité du câble de la sonde** qui la fait chuter :
  - C = 1/(2π × 50 × 8,6·10⁶) ≈ 370 pF ;
  - donc C_C ≈ 350 pF.

## Q5 — Sonde ×10 : A'(0) = R_osc/(R_S + 10R_osc) ≈ 0,1
**Calcul :**
- En basse fréquence, les condensateurs se comportent comme des circuits **ouverts**. Il ne reste que les résistances : R_S, puis 9R_osc, puis R_osc.
- C'est un pont diviseur : A'(0) = R_osc/(R_S + 9R_osc + R_osc) = R_osc/(R_S + 10R_osc).
- R_S (50 Ω) est négligeable devant 10 MΩ, donc A'(0) ≈ 1/10 = **0,1**.

## Q6 — Sonde ×10 compensée : A' ≈ 0,1 jusqu'à 20 MHz
**Méthode :**
1. On met la sonde sur ×10 et on regarde le signal carré de test.
2. On tourne la vis jusqu'à ce que le carré ait des **angles droits** : ni pointes, ni arrondis.
3. On mesure V_osc à 20 kHz, 200 kHz, 2 MHz et 20 MHz, et on calcule A = V_osc/10.

**Résultats :**
- **0,098, 0,107, 0,098, 0,09** : A' reste autour de 0,1, donc **A'(0) ≈ 0,1**, comme la théorie le prévoit.
- **À 20 MHz**, A' vaut 0,09, soit 0,09/0,1 = **0,9 fois** sa valeur en basse fréquence. C'est encore au-dessus de 0,707, donc la coupure n'est pas atteinte : **f'₀ > 20 MHz**.
- **Pour comparer** : sans compensation, à 20 MHz, on était tombé à 0,397.

**Conclusion :** la sonde ×10 divise le signal par 10, mais elle reste fidèle bien plus haut en fréquence.
