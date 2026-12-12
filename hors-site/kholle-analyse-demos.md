# Khôlle d'analyse (C. Bianca) : les 8 théorèmes

À la khôlle, on tire un théorème (40 %) : 10 % pour l'énoncé et 30 % pour la démonstration. Il y a aussi une étude de fonction (60 %).

Attention : l'énoncé demandé est celui du polycopié (pages 86, 100, 102, 105 et 148). Ici, l'énoncé est donné sous une forme équivalente : compare-le à ton poly.

Les théorèmes s'enchaînent. Il suffit de comprendre la chaîne :

```
Bolzano  →  Darboux (TVI)
Weierstrass + Fermat  →  Rolle  →  Lagrange (TAF)  →  L'Hôpital (via Cauchy)
Torricelli-Barrow : à part (intégrale)
```

---

## 1. Weierstrass (bornes atteintes)

**Énoncé.** Si \(f\) est continue sur un segment \([a, b]\), alors \(f\) est bornée et atteint ses bornes : il existe \(c, d \in [a, b]\) tels que \(f(c) = \min f\) et \(f(d) = \max f\).

**Idée.** Une fonction continue sur un segment ne peut ni « s'envoler » ni « rater » son sommet.

**Démonstration.**
1. *Bornée.* Supposons \(f\) non majorée. Alors, pour chaque \(n\), il existe \(x_n \in [a, b]\) avec \(f(x_n) > n\). La suite \((x_n)\) est bornée, donc (Bolzano-Weierstrass) elle a une sous-suite \(x_{\varphi(n)} \to \ell \in [a, b]\). Par continuité, \(f(x_{\varphi(n)}) \to f(\ell)\), qui est fini. Or \(f(x_{\varphi(n)}) > \varphi(n) \to +\infty\). C'est une contradiction.
2. *Atteinte.* Soit \(M = \sup f\), qui existe d'après le point 1. Pour chaque \(n\), il existe \(x_n\) avec \(M - \frac1n < f(x_n) \le M\). On extrait une sous-suite \(x_{\varphi(n)} \to d \in [a, b]\). Par continuité, \(f(d) = \lim f(x_{\varphi(n)}) = M\) (gendarmes). Même raisonnement pour le minimum.

**Contre-exemple.** \(f(x) = x\) sur \(]0, 1[\) : l'intervalle n'est pas fermé, et le sup 1 n'est pas atteint.

## 2. Bolzano (théorème des zéros)

**Énoncé.** Si \(f\) est continue sur \([a, b]\) et si \(f(a)f(b) < 0\), alors il existe \(c \in ]a, b[\) tel que \(f(c) = 0\).

**Idée.** On coupe en deux, on garde la moitié où le signe change, et on recommence (dichotomie).

**Démonstration.** On suppose \(f(a) < 0 < f(b)\) et on pose \(a_0 = a\), \(b_0 = b\). On prend le milieu \(m = \frac{a_n + b_n}2\) :
- si \(f(m) \le 0\), on pose \(a_{n+1} = m\) et \(b_{n+1} = b_n\) ;
- sinon, on pose \(a_{n+1} = a_n\) et \(b_{n+1} = m\).

Alors :
- \((a_n)\) est croissante, \((b_n)\) est décroissante, et \(b_n - a_n = \frac{b - a}{2^n} \to 0\) : les suites sont **adjacentes**. Elles ont donc la même limite \(c \in [a, b]\).
- Pour tout \(n\), \(f(a_n) \le 0 < f(b_n)\). Par continuité, \(f(c) = \lim f(a_n) \le 0\) et \(f(c) = \lim f(b_n) \ge 0\). Donc \(f(c) = 0\).
- \(c \ne a\) et \(c \ne b\), car \(f(a) \ne 0\) et \(f(b) \ne 0\).

## 3. Darboux (valeurs intermédiaires)

**Énoncé.** Si \(f\) est continue sur un intervalle \(I\) et si \(a, b \in I\), alors \(f\) prend toutes les valeurs entre \(f(a)\) et \(f(b)\).

**Démonstration.** Soit \(y\) strictement entre \(f(a)\) et \(f(b)\). On pose \(g(x) = f(x) - y\). La fonction \(g\) est continue, et \(g(a)\) et \(g(b)\) sont de signes contraires. Par Bolzano, il existe \(c\) avec \(g(c) = 0\), c'est-à-dire \(f(c) = y\).

**Conséquence.** L'image d'un intervalle par une fonction continue est un intervalle. Avec Weierstrass, \(f([a, b]) = [\min f, \max f]\).

*(Si ton poly appelle « Darboux » la propriété des valeurs intermédiaires d'une **dérivée**, vérifie la page 86 : à cette page du chapitre sur la continuité, c'est l'énoncé ci-dessus.)*

## 4. Fermat (extremum local)

**Énoncé.** Si \(f\) est dérivable en \(c\), intérieur à l'intervalle, et si \(f\) a un extremum local en \(c\), alors \(f'(c) = 0\).

**Démonstration** (cas d'un maximum). Près de \(c\), on a \(f(x) \le f(c)\).
- Pour \(x > c\) : \(\frac{f(x) - f(c)}{x - c} \le 0\). On passe à la limite : \(f'(c) \le 0\).
- Pour \(x < c\) : \(\frac{f(x) - f(c)}{x - c} \ge 0\) (négatif divisé par négatif). Donc \(f'(c) \ge 0\).
- Conclusion : \(f'(c) = 0\).

**Contre-exemple.** La réciproque est fausse : \(x^3\) a une dérivée nulle en 0, mais pas d'extremum.

## 5. Rolle

**Énoncé.** Si \(f\) est continue sur \([a, b]\), dérivable sur \(]a, b[\) et \(f(a) = f(b)\), alors il existe \(c \in ]a, b[\) tel que \(f'(c) = 0\).

**Démonstration.**
- Par **Weierstrass**, \(f\) atteint son max \(M\) et son min \(m\).
- Si \(m = M\), \(f\) est constante et \(f' = 0\) partout.
- Sinon, \(M\) ou \(m\) est différent de \(f(a) = f(b)\), donc il est atteint en un \(c\) intérieur. Par **Fermat**, \(f'(c) = 0\).

**Contre-exemple.** \(|x|\) sur \([-1, 1]\) : elle n'est pas dérivable en 0, et sa dérivée ne s'annule nulle part.

## 6. Lagrange (accroissements finis)

**Énoncé.** Si \(f\) est continue sur \([a, b]\) et dérivable sur \(]a, b[\), alors il existe \(c \in ]a, b[\) tel que \(f(b) - f(a) = f'(c)(b - a)\).

**Idée.** Il existe un point où la tangente est parallèle à la corde.

**Démonstration.** On pose \(g(x) = f(x) - \frac{f(b) - f(a)}{b - a}(x - a)\).
- \(g\) est continue et dérivable comme \(f\), et \(g(a) = g(b) = f(a)\).
- Par **Rolle**, il existe \(c\) avec \(g'(c) = f'(c) - \frac{f(b) - f(a)}{b - a} = 0\).

**Conséquence.** Si \(f' \ge 0\) sur un intervalle, alors \(f\) est croissante.

## 7. L'Hôpital

**Énoncé.** Soient \(f\) et \(g\) continues sur \([a, b]\), dérivables sur \(]a, b[\), avec \(f(a) = g(a) = 0\) et \(g' \ne 0\) sur \(]a, b[\). Si \(\frac{f'(x)}{g'(x)} \to \ell\) quand \(x \to a^+\), alors \(\frac{f(x)}{g(x)} \to \ell\).

**Démonstration.**
1. *Lemme de Cauchy.* Pour \(x \in ]a, b]\), on pose \(h(t) = f(t)g(x) - g(t)f(x)\).
   - On a \(h(a) = 0\) et \(h(x) = 0\).
   - Par **Rolle**, il existe \(c_x \in ]a, x[\) avec \(f'(c_x)g(x) = g'(c_x)f(x)\).
2. \(g(x) \ne 0\) : sinon Rolle sur \(g\) donnerait un zéro de \(g'\). On peut donc écrire \(\frac{f(x)}{g(x)} = \frac{f'(c_x)}{g'(c_x)}\).
3. Quand \(x \to a^+\), on a \(a < c_x < x\), donc \(c_x \to a^+\) (gendarmes). Ainsi \(\frac{f(x)}{g(x)} = \frac{f'(c_x)}{g'(c_x)} \to \ell\).

**Exemple.** \(\lim_0 \frac{\sin x}{x} = \lim_0 \frac{\cos x}1 = 1\).

## 8. Torricelli-Barrow (théorème fondamental)

**Énoncé.** Si \(f\) est continue sur \([a, b]\), alors \(F(x) = \int_a^x f(t)\,dt\) est dérivable et \(F' = f\). Autrement dit, \(F\) est la primitive de \(f\) qui s'annule en \(a\).

**Démonstration.** Soit \(x\) fixé et \(h \ne 0\).
- Par Chasles, \(F(x + h) - F(x) = \int_x^{x+h} f(t)\,dt\).
- Donc \(\frac{F(x + h) - F(x)}{h} - f(x) = \frac1h\int_x^{x+h}(f(t) - f(x))\,dt\).
- Soit \(\varepsilon > 0\). Par continuité en \(x\), il existe \(\delta\) tel que \(|t - x| < \delta \Rightarrow |f(t) - f(x)| < \varepsilon\).
- Pour \(|h| < \delta\), la valeur absolue de l'expression est \(\le \frac1{|h|} \times |h|\,\varepsilon = \varepsilon\).
- Donc le taux d'accroissement tend vers \(f(x)\) : \(F'(x) = f(x)\).

**Conséquence.** \(\int_a^b f = G(b) - G(a)\) pour toute primitive \(G\) de \(f\).

---

## Au tableau (2 minutes par théorème)

1. L'énoncé exact du poly, avec ses hypothèses.
2. L'idée en une phrase, avec un dessin.
3. La démonstration (3 à 5 lignes), en citant le théorème utilisé (« par Rolle… »).
4. Un contre-exemple qui montre pourquoi une hypothèse est nécessaire.
