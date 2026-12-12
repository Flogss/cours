# Khôlle TP d'électricité (SP106) — fiche de révision

Tous les calculs ont été refaits en Python. Pour savoir **comment chaque réponse a été obtenue**, question par question : [kholle-tp-elec-reponses.md](kholle-tp-elec-reponses.md). **Lis d'abord la partie 0** : 5 réponses de tes comptes rendus sont fausses, et ce sont exactement les points sur lesquels un examinateur va appuyer.

---

## 0. À corriger dans tes comptes rendus

| Où | Ce que tu as écrit | La bonne réponse |
|---|---|---|
| TP1 Q10-a (superposition) | v''₀ = 44 µV, v₀ = 2 V | v''₀(t) = **1·sin(ωt) V**, donc v₀(t) = **2 + sin(ωt)** (V). C'est d'ailleurs ce que tu as mesuré : moyenne 2 V, amplitude 1 V. |
| TP2 Q1 (Δt) | Δt = 0,125 **s** | Δt = φ/ω = 0,783 / 6283 = **125 µs** (0,125 ms) |
| TP2 Q7 (RLC parallèle) | P_R = 130 nW, P_L = 8 VAR, P_C = 83 nVAR | P_R = **0,5 mW**, Q_L = **+3,16 mVAR**, Q_C = **−3,16 mVAR** |
| TP2 Q8 | q = 3,16 mW | q = Q_L / P_R = 3,16 / 0,5 = **6,32** (q n'a **pas d'unité**) |
| TP2 Q10 (RLC série) | q = Lω₀/R = 6,32 | Lω₀/R = 158,1 / 26 = **6,08**. Ta mesure (6,1) était juste ; c'est le calcul qui reprenait les chiffres du parallèle. |

---

## 1. TP1 — Fondamentaux

### Les appareils de mesure
- **Ampèremètre** : se branche **en série**. Idéal : résistance interne **nulle**, pour ne pas freiner le courant.
- **Voltmètre** : se branche **en dérivation** (en parallèle). Idéal : résistance interne **infinie**, pour ne prendre aucun courant.
- **Mode DC** : il donne la **valeur moyenne**. Sur un sinus, il affiche 0.
- **Mode AC** : il donne la **valeur efficace** (RMS). Sur une tension continue, il affiche 0.
- Pour un sinus d'amplitude 1 V : V_eff = 1/√2 = **707 mV**. Avec R = 1 kΩ : I_eff = **707 µA**.

> **Question piège :** pourquoi P2 = 0,5 mW alors que la source sinus a aussi « 1 V » ?
> Parce que 1 Vpk est l'amplitude. La puissance se calcule avec la valeur efficace : P = V_eff²/R = (1/√2)²/1000 = 0,5 mW. Avec la source continue de 1 V, on trouve 1 mW.

### Parameter Sweep (on fait varier R de 100 Ω à 5 kΩ)
- Le courant suit I = V/R = 1/R : c'est une **hyperbole**.
- La tension aux bornes de R reste égale à 1 V : c'est une **source de tension** (la tension ne dépend pas de la charge).
- Dans le fichier Q7, c'est le courant qui reste constant (55 µA) : c'est une **source de courant**.
- **Source de tension idéale** : résistance interne R → 0 (Thévenin). **Source de courant idéale** : résistance interne R → ∞ (Norton).

### Thévenin / Norton (E = 6 V ; R = 2 kΩ en série ; R₀ = 2 kΩ en parallèle ; encore 2 kΩ en série vers A)
1. **E_th = tension à vide.** Aucun courant ne passe dans la résistance qui va vers A, donc pas de chute de tension dedans. Il reste un pont diviseur : E_th = 6 × 2/(2+2) = **3 V**.
2. **R_th** : on éteint la source (E remplacée par un fil), puis on regarde depuis A et B : R_th = 2k + (2k // 2k) = 2 + 1 = **3 kΩ**.
3. **I_N = I_cc = E_th / R_th** = 3 / 3000 = **1 mA**. R_N = R_th = 3 kΩ.
4. **Méthode avec la charge Rc = 1 kΩ** :
   - on mesure V₁ = E_th × Rc/(R_th + Rc), soit 0,75 = 3 × 1/(R_th + 1) ;
   - on en tire R_th = **3 kΩ**.
   - Intérêt : pas besoin de court-circuiter la source. En vrai, un court-circuit peut l'abîmer.

### Superposition (V₁ = 6 V continu, V₂ = 3 sin(ωt), trois résistances de 2 kΩ)
- **V₁ seule** (V₂ remplacée par un fil) :
  - R₀ et R₂ sont en parallèle : R₀ // R₂ = 1 kΩ ;
  - pont diviseur : v'₀ = 6 × 1/(2+1) = **2 V**.
- **V₂ seule** : le circuit est symétrique, donc v''₀ = 3 sin(ωt) × 1/3 = **sin(ωt)**.
- **Total** : v₀(t) = **2 + sin(ωt)**. Valeur moyenne 2 V, amplitude 1 V, de 1 V à 3 V.
- Pour éteindre une source de **tension**, on la remplace par un **fil**. Pour une source de **courant**, par un **circuit ouvert**.
- Le principe ne marche que si le circuit est **linéaire**.

---

## 2. TP2 — Régime sinusoïdal

### Circuit RC (V₁ = 1 Vpk, f = 1 kHz, C = 1 µF, R = 160 Ω, et V₂ prise aux bornes de R)
- **Pulsation** : ω = 2πf = 6283 rad/s.
- **Réactance de C** : 1/(Cω) = **159,15 Ω**, presque égale à R. C'est voulu : avec R ≈ 1/(Cω), on obtient un déphasage proche de 45°.
- **Amplitude** : V₂max = V₁max × R / √(R² + (1/Cω)²) = **0,709 V** (≈ 1/√2).
- **Phase** : φ = arctan((1/Cω)/R) = **44,85°**. Comme φ > 0, V₂ est **en avance** sur V₁. Le courant dans un RC est en avance sur la tension, et V₂ est l'image du courant (V₂ = R·i).
- **Lien entre déphasage et décalage dans le temps** : φ = ω·Δt, soit φ(°) = 360 × Δt / T.
  - Ici Δt = **125 µs** et T = 1 ms.
  - Vérification : 360 × 0,125 = 45°.

### Les réglages de l'oscilloscope
- **Timebase** : nombre de secondes par carreau, sur l'axe horizontal.
- **Channel scale** : nombre de volts par carreau, sur l'axe vertical.
- **Mode Y/T** : on voit chaque tension en fonction du temps. **Mode B/A** : on voit V₂ en fonction de V₁ (méthode de Lissajous).

### Méthode de Lissajous (mode B/A)
On trace V₂ en fonction de V₁, et on obtient une **ellipse**.
- **Où l'ellipse coupe l'axe V₁ = 0** :
  - V₁ = 0 quand ωt = 0 ou ωt = π ;
  - alors V₂(M) = V₂max·sin φ et V₂(N) = V₂max·sin(π+φ) = −V₂max·sin φ.
- **On en tire le déphasage** : **sin φ = (V₂(M) − V₂(N)) / (2 V₂max)**. Mesure : sin φ = 0,705, d'où φ = 44,9°.
- **Ce que la forme dit du déphasage** :
  - un segment de droite : φ = 0 ou 180° ;
  - un cercle (si les deux amplitudes sont égales) : φ = 90° ;
  - une ellipse : n'importe quel autre déphasage.
- **Limite** : on obtient sin φ, donc on ne sait pas distinguer φ de 180° − φ, ni dire lequel est en avance. Il faut compléter avec le mode Y/T.

### Puissances dans le RC
- **Impédance** : Z = R − j/(Cω) = 160 − j159,15 Ω.
- **Admittance** : Y = 1/Z = Z* / |Z|² = (3,14 + j3,12)·10⁻³ S.
- **Puissance complexe** : S = ½ V₁ I₁* = ½ |V₁|² Y*. Le ½ vient de ce qu'on travaille avec des **amplitudes** et non des valeurs efficaces.
  - **P = 1,57 mW** : puissance active, celle que R consomme.
  - **Q = −1,56 mVAR** : puissance réactive. Elle est négative parce que le circuit est **capacitif**.
  - **|S| = 2,22 mVA** : puissance apparente.
- **Triangle des puissances** : P à l'horizontale, Q à la verticale (vers le bas, puisque Q < 0), S est l'hypoténuse.
  - Ici P ≈ |Q|, donc l'angle vaut 45° et le facteur de puissance cos φ = P/|S| = 0,707.
- **Retenir** : une résistance consomme seulement du **P**. Une bobine ou un condensateur échangent seulement du **Q** et ne consomment rien en moyenne.

### Résonance
**Fréquence de résonance (identique pour le parallèle et la série)** :
- f₀ = 1/(2π√(LC)) = **10,07 kHz**, avec L = 2,5 mH et C = 100 nF ;
- ω₀ = 63 246 rad/s ;
- Lω₀ = 1/(Cω₀) = **158,1 Ω**.
- Ce qu'il se passe à f₀ : les effets de L et de C s'annulent. Le circuit se comporte comme **R seule**, donc la tension et le courant sont **en phase**.

**RLC parallèle (alimenté par une source de courant de 1 mA, R = 1 kΩ)**

| | RLC parallèle |
|---|---|
| Formule | Y = 1/R + j(Cω − 1/(Lω)) |
| À la résonance | **Y minimale** (= 1/R), donc **V maximale** |
| Tension | V_max = R·I = **1 V** |
| P_R | V²/(2R) = **0,5 mW** |
| Q_L, Q_C | V²/(2Lω₀) = **±3,16 mVAR** (Q_L > 0, Q_C < 0, et Q_L + Q_C = 0) |
| Facteur de qualité q | **R·Cω₀ = R/(Lω₀) = 6,32** |

**RLC série (alimenté par une source de tension de 1 Vpk, R = 26 Ω)**

| | RLC série |
|---|---|
| Formule | Z = R + j(Lω − 1/(Cω)) |
| À la résonance | **Z minimale** (= R), donc **I maximal** |
| Courant | I_max = V/R = **38,5 mA** |
| P_R | ½·R·I² = **19,2 mW** |
| Q_L, Q_C | ½·Lω₀·I² = **±117 mVAR** |
| Facteur de qualité q | **Lω₀/R = 1/(RCω₀) = 6,08** |

- **Facteur de qualité q** = (puissance réactive de L ou de C) / (puissance active), à la résonance.
  - Plus q est grand, plus le pic est **étroit** : on dit que le circuit est **sélectif**.
  - Bande passante : Δf = f₀/q. Pour le parallèle : 10,07/6,32 ≈ 1,6 kHz.
- **Piège** : dans le RLC parallèle, R **grande** donne q grand. Dans le RLC série, c'est R **petite** qui donne q grand. Les formules sont inversées.

---

## 3. TP3 — Mesures à l'oscilloscope (sondes ×1 et ×10)

### Prise en main
- **Signal de test** : un carré de 5 V crête-à-crête, de période T = 1 ms, donc f = **1 kHz**.
- **Déclenchement (trigger)** : l'oscilloscope commence chaque balayage au même endroit du signal. Ici, sur un front montant, quand le signal passe 0,2 V. Sans ça, la courbe défile à l'écran et on ne peut pas la lire.

### Modèle de la chaîne de mesure
Source (V_S, R_S) → câble (R_C en série, C_C en parallèle) → oscilloscope (R_osc // C_osc).
- **Pour que l'oscilloscope affiche exactement V_S** : R_S → 0, R_C → 0, C_C → 0, R_osc → ∞, C_osc → 0.
- **Circuit équivalent** (Thévenin vu par les deux condensateurs) :
  - V = V_S·R_osc/(R_S+R_C+R_osc) ;
  - R = (R_S+R_C) // R_osc ;
  - C = C_C + C_osc.
  - On obtient un **filtre passe-bas RC**.
- **Atténuation** : A(f) = A(0) / √(1 + (f/f₀)²), avec A(0) = R_osc/(R_S+R_C+R_osc) ≈ 1 et f₀ = 1/(2πRC).
- **À la fréquence f₀** : A = A(0)/√2 ≈ **0,707**, soit −3 dB.
- **Borne théorique** : en négligeant la sonde, f₀ < 1/(2π × 50 Ω × 20 pF) = **159 MHz**.

### Ce que tu as mesuré avec la sonde ×1
- Le signal est fidèle (A ≈ 1) jusqu'à environ 1 MHz.
- A = 0,707 vers **8,6 MHz**, bien au-dessous des 159 MHz théoriques.
- **Pourquoi** : c'est la capacité du câble C_C qui limite. On peut la calculer à partir de la mesure :
  - C = 1/(2π × 50 × 8,6·10⁶) ≈ **370 pF** ;
  - donc C_C ≈ 370 − 20 ≈ **350 pF**.
- **Vérification** : avec f₀ = 8,6 MHz, le modèle donne A(5 MHz) = 0,864, A(10 MHz) = 0,652 et A(20 MHz) = 0,395. Tu as mesuré 0,864, 0,66 et 0,397 : le modèle colle à la mesure.

### Sonde ×10 compensée
- **Ce qu'il y a dans la sonde** : une résistance 9·R_osc (9 MΩ) en série, avec une capacité réglable C_V en parallèle dessus.
- **En basse fréquence** : A'(0) = R_osc/(R_S + 10 R_osc) ≈ **0,1**. Le signal affiché est divisé par 10. Il faut régler l'oscilloscope sur « ×10 » pour qu'il remultiplie l'affichage.
- **Condition de compensation** (la question la plus probable) : 9R_osc·C_V = R_osc·(C_C + C_osc), soit **C_V = (C_C + C_osc)/9**.
  - Les deux blocs RC ont alors la même constante de temps.
  - Le pont diviseur vaut 1/10 **à toutes les fréquences**.
- **Comment on la règle** : on regarde le signal carré de test et on tourne la vis jusqu'à avoir des angles bien droits.
  - **Dépassement** (pointes aux fronts) : la sonde est **surcompensée**, C_V est trop grande.
  - **Fronts arrondis** : la sonde est **sous-compensée**, C_V est trop petite.
- **Résultat** : A' reste à 0,1 jusqu'à au moins 20 MHz, donc f'₀ > 20 MHz.
- **Intérêt de la sonde ×10** : on perd un facteur 10 en amplitude. En échange, on gagne une bande passante beaucoup plus large, et une impédance d'entrée 10 fois plus grande (10 MΩ), donc la sonde perturbe beaucoup moins le circuit mesuré.

---

## 4. Questions d'oral probables (réponds à voix haute, puis vérifie)

1. Comment branche-t-on un ampèremètre ? Quelle doit être sa résistance interne, et pourquoi ? → En série ; résistance nulle, pour ne pas changer le courant qu'on mesure.
2. Qu'affiche un multimètre en mode DC quand on lui donne un sinus ? → 0, puisqu'il donne la valeur moyenne.
3. Quelle est la valeur efficace d'un sinus d'amplitude 3 V ? → 3/√2 ≈ 2,12 V.
4. Comment trouve-t-on R_th par la mesure, sans court-circuit ? → On branche une charge connue Rc et on utilise le pont diviseur.
5. Comment éteint-on une source de tension pour appliquer la superposition ? → On la remplace par un fil.
6. Comment passe-t-on d'un décalage Δt à un déphasage ? → φ = ωΔt = 360°·Δt/T.
7. Avec Lissajous, à quoi ressemble la courbe pour φ = 0 ? Pour φ = 90° ? → Un segment ; une ellipse droite (un cercle si les amplitudes sont égales).
8. Pourquoi Q est-il négatif dans le RC ? → Le circuit est capacitif, et un condensateur fournit de la puissance réactive.
9. Qu'est-ce qui caractérise la résonance ? → Tension et courant en phase, Z (ou Y) réelle, et V (en parallèle) ou I (en série) maximal.
10. Qu'est-ce que le facteur de qualité, et à quoi sert-il ? → C'est Q_réactive / P, à la résonance. Il mesure la sélectivité du circuit (Δf = f₀/q).
11. Pourquoi la fréquence de coupure mesurée est-elle bien plus basse que 159 MHz ? → À cause de la capacité du câble de la sonde (≈ 350 pF).
12. Que fait la vis de la sonde ×10 ? → Elle règle C_V pour que C_V = (C_C + C_osc)/9 : l'atténuation vaut alors 1/10 à toutes les fréquences.
13. Qu'est-ce qu'on gagne et qu'est-ce qu'on perd avec la sonde ×10 ? → On perd un facteur 10 en amplitude ; on gagne la bande passante et une impédance d'entrée de 10 MΩ.
