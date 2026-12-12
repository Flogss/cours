"""Schémas vectoriels (SVG) pour l'espace de préparation : circuits électriques, plan complexe,
horloge modulo n, diagrammes de flèches et d'ensembles.

Les couleurs viennent des classes CSS (prepa/prepa.css), donc les schémas suivent le thème clair/sombre.
Utilisation : dans une page de prepa/, écrire <!--schema nom--><!--/schema--> ; outils/prepa.py
remplace le contenu par le SVG du schéma `nom` défini dans SCHEMAS ci-dessous.
"""
import math

S = 46  # pixels par unité de grille


def _f(x):
    return f"{x:.1f}".rstrip("0").rstrip(".")


def sup(base, exp):
    return f'{base}<tspan dy="-7" font-size="11">{exp}</tspan><tspan dy="7"> </tspan>'


def sub(base, ind):
    return f'{base}<tspan dy="5" font-size="11">{ind}</tspan><tspan dy="-5"> </tspan>'


class Dessin:
    def __init__(self, largeur, hauteur, titre=""):
        self.l, self.h, self.titre, self.el = largeur, hauteur, titre, []

    def px(self, p):
        return (p[0] * S + S * 0.6, p[1] * S + S * 0.6)

    def ajout(self, s):
        self.el.append(s)

    def svg(self):
        w, h = self.l * S + S * 1.2, self.h * S + S * 1.2
        titre = f"<title>{self.titre}</title>" if self.titre else ""
        return (f'<svg class="schema-svg" viewBox="0 0 {_f(w)} {_f(h)}" width="{_f(w)}" role="img" '
                f'xmlns="http://www.w3.org/2000/svg">{titre}' + "".join(self.el) + "</svg>")

    # --- primitives ---
    def ligne(self, a, b, cls="fil"):
        (x1, y1), (x2, y2) = self.px(a), self.px(b)
        self.ajout(f'<line class="{cls}" x1="{_f(x1)}" y1="{_f(y1)}" x2="{_f(x2)}" y2="{_f(y2)}"/>')

    def fil(self, *pts, cls="fil"):
        d = " ".join(f"{_f(self.px(p)[0])},{_f(self.px(p)[1])}" for p in pts)
        self.ajout(f'<polyline class="{cls}" points="{d}"/>')

    def texte(self, p, t, cls="lbl", ancre="middle", dx=0, dy=0):
        x, y = self.px(p)
        self.ajout(f'<text class="{cls}" x="{_f(x + dx)}" y="{_f(y + dy)}" text-anchor="{ancre}" dominant-baseline="middle">{t}</text>')

    def fleche_tete(self, pointe, direction, cls, taille=9):
        x, y = self.px(pointe)
        dx, dy = direction
        n = math.hypot(dx, dy) or 1
        dx, dy = dx / n, dy / n
        bx, by = x - dx * taille, y - dy * taille
        px_, py_ = -dy * taille * 0.5, dx * taille * 0.5
        self.ajout(f'<polygon class="{cls}" points="{_f(x)},{_f(y)} {_f(bx + px_)},{_f(by + py_)} {_f(bx - px_)},{_f(by - py_)}"/>')


class Circuit(Dessin):
    """Composants placés entre deux points d'une même ligne horizontale ou verticale."""

    def _geo(self, a, b, long):
        (xa, ya), (xb, yb) = a, b
        L = math.hypot(xb - xa, yb - ya)
        ux, uy = (xb - xa) / L, (yb - ya) / L
        m = ((xa + xb) / 2, (ya + yb) / 2)
        d1 = (m[0] - ux * long / 2, m[1] - uy * long / 2)
        d2 = (m[0] + ux * long / 2, m[1] + uy * long / 2)
        return ux, uy, m, d1, d2

    def _etiquette(self, m, ux, uy, nom, cote, ecart=0.55):
        nx, ny = -uy * cote, ux * cote
        if abs(uy) > 0.5:  # vertical : étiquette à droite ou à gauche
            self.texte((m[0] + nx * ecart, m[1]), nom, "lbl", "start" if nx > 0 else "end")
        else:
            self.texte((m[0], m[1] + ny * ecart), nom, "lbl")

    def resistance(self, a, b, nom="", cote=-1, cls="comp"):
        ux, uy, m, d1, d2 = self._geo(a, b, 1.0)
        self.ligne(a, d1); self.ligne(d2, b)
        x, y = self.px(m)
        w, h = (S * 1.0, S * 0.36) if abs(ux) > 0.5 else (S * 0.36, S * 1.0)
        self.ajout(f'<rect class="{cls} fond" x="{_f(x - w / 2)}" y="{_f(y - h / 2)}" width="{_f(w)}" height="{_f(h)}" rx="2"/>')
        if nom:
            self._etiquette(m, ux, uy, nom, cote)

    def dipole(self, a, b, nom="", cote=-1):
        self.resistance(a, b, "", cote)
        ux, uy, m, _, _ = self._geo(a, b, 1)
        if nom:
            self._etiquette(m, ux, uy, nom, cote)

    def condensateur(self, a, b, nom="", cote=-1):
        ux, uy, m, d1, d2 = self._geo(a, b, 0.22)
        self.ligne(a, d1); self.ligne(d2, b)
        px_, py_ = -uy * 0.34, ux * 0.34
        for d in (d1, d2):
            self.ligne((d[0] - px_, d[1] - py_), (d[0] + px_, d[1] + py_), "comp epais")
        if nom:
            self._etiquette(m, ux, uy, nom, cote)

    def bobine(self, a, b, nom="", cote=-1):
        ux, uy, m, d1, d2 = self._geo(a, b, 1.0)
        self.ligne(a, d1); self.ligne(d2, b)
        x1, y1 = self.px(d1)
        r = S * 1.0 / 8
        nx, ny = -uy, ux
        d = f"M{_f(x1)},{_f(y1)}"
        for _ in range(4):
            x2, y2 = x1 + ux * 2 * r, y1 + uy * 2 * r
            d += f" A{_f(r)},{_f(r)} 0 0 {1 if cote < 0 else 0} {_f(x2)},{_f(y2)}"
            x1, y1 = x2, y2
        self.ajout(f'<path class="comp" d="{d}"/>')
        if nom:
            self._etiquette(m, ux, uy, nom, cote, 0.6)

    def source_tension(self, a, b, nom="", cote=-1, alternatif=False):
        """Générateur de tension : cercle traversé par le fil (le + est du côté de b)."""
        ux, uy, m, d1, d2 = self._geo(a, b, 0.84)
        self.ligne(a, d1); self.ligne(d2, b)
        x, y = self.px(m)
        self.ajout(f'<circle class="comp fond" cx="{_f(x)}" cy="{_f(y)}" r="{_f(S * 0.42)}"/>')
        if alternatif:
            r = S * 0.2
            self.ajout(f'<path class="comp" d="M{_f(x - r)},{_f(y)} q{_f(r / 2)},{_f(-r)} {_f(r)},0 t{_f(r)},0"/>')
        else:
            self.ligne(d1, d2, "comp")
        if nom:
            self._etiquette(m, ux, uy, nom, cote, 0.7)

    def source_courant(self, a, b, nom="", cote=-1):
        ux, uy, m, d1, d2 = self._geo(a, b, 0.84)
        self.ligne(a, d1); self.ligne(d2, b)
        x, y = self.px(m)
        self.ajout(f'<circle class="comp fond" cx="{_f(x)}" cy="{_f(y)}" r="{_f(S * 0.42)}"/>')
        q1 = (m[0] - ux * 0.25, m[1] - uy * 0.25); q2 = (m[0] + ux * 0.25, m[1] + uy * 0.25)
        self.ligne(q1, q2, "comp")
        self.fleche_tete(q2, (ux, uy), "comp-plein", 8)
        if nom:
            self._etiquette(m, ux, uy, nom, cote, 0.7)

    # --- annotations ---
    def courant(self, p, direction, nom="", cote=-1):
        """Flèche de courant (rouge) posée sur un fil au point p."""
        self.fleche_tete((p[0] + direction[0] * 0.12, p[1] + direction[1] * 0.12), direction, "courant", 11)
        if nom:
            dx, dy = direction
            if abs(dx) > 0.5:
                self.texte((p[0], p[1] + 0.38 * cote), nom, "lbl-courant")
            else:
                self.texte((p[0] - 0.3 * cote, p[1]), nom, "lbl-courant", "end" if cote > 0 else "start")

    def tension(self, de, vers, nom="", decal=(0, 0), cote_lbl=None):
        """Flèche de tension (bleue) de `de` vers `vers` (la pointe indique le +)."""
        a = (de[0] + decal[0], de[1] + decal[1]); b = (vers[0] + decal[0], vers[1] + decal[1])
        self.ligne(a, b, "tension")
        self.fleche_tete(b, (b[0] - a[0], b[1] - a[1]), "tension-plein", 11)
        if nom:
            m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            if abs(b[0] - a[0]) < 0.01:  # flèche verticale
                gauche = (cote_lbl or (1 if decal[0] >= 0 else -1)) < 0
                self.texte((m[0] + (-0.18 if gauche else 0.18), m[1]), nom, "lbl-tension", "end" if gauche else "start")
            else:
                self.texte((m[0], m[1] + (cote_lbl or (-0.3 if decal[1] <= 0 else 0.35))), nom, "lbl-tension")

    def noeud(self, p, nom="", pos=(0.25, -0.25)):
        x, y = self.px(p)
        self.ajout(f'<circle class="noeud" cx="{_f(x)}" cy="{_f(y)}" r="4"/>')
        if nom:
            self.texte((p[0] + pos[0], p[1] + pos[1]), nom, "lbl")

    def borne(self, p, nom="", pos=(-0.3, 0)):
        x, y = self.px(p)
        self.ajout(f'<circle class="borne" cx="{_f(x)}" cy="{_f(y)}" r="5"/>')
        if nom:
            self.texte((p[0] + pos[0], p[1] + pos[1]), nom, "lbl")

    def masse(self, p):
        x, y = self.px(p)
        self.ajout(f'<line class="fil" x1="{_f(x)}" y1="{_f(y)}" x2="{_f(x)}" y2="{_f(y + 10)}"/>')
        for i, w in enumerate((16, 10, 4)):
            self.ajout(f'<line class="fil" x1="{_f(x - w)}" y1="{_f(y + 10 + 5 * i)}" x2="{_f(x + w)}" y2="{_f(y + 10 + 5 * i)}"/>')

    def boite(self, a, b, nom=""):
        (x1, y1), (x2, y2) = self.px(a), self.px(b)
        self.ajout(f'<rect class="boite" x="{_f(x1)}" y="{_f(y1)}" width="{_f(x2 - x1)}" height="{_f(y2 - y1)}" rx="8"/>')
        if nom:
            self.texte(((a[0] + b[0]) / 2, b[1] - 0.25), nom, "lbl-doux")

    def parcours(self, centre, rayon=0.45, nom=""):
        """Flèche circulaire (sens de parcours d'une maille), sens horaire."""
        x, y = self.px(centre)
        r = rayon * S
        a0, a1 = math.radians(-60), math.radians(220)
        p0 = (x + r * math.cos(a0), y + r * math.sin(a0)); p1 = (x + r * math.cos(a1), y + r * math.sin(a1))
        self.ajout(f'<path class="parcours" d="M{_f(p0[0])},{_f(p0[1])} A{_f(r)},{_f(r)} 0 1 1 {_f(p1[0])},{_f(p1[1])}"/>')
        tx, ty = -math.sin(a1), math.cos(a1)
        self.ajout(f'<polygon class="parcours-plein" points="{_f(p1[0] + tx * 2)},{_f(p1[1] + ty * 2)} {_f(p1[0] - tx * 7 - ty * 5)},{_f(p1[1] - ty * 7 + tx * 5)} {_f(p1[0] - tx * 7 + ty * 5)},{_f(p1[1] - ty * 7 - tx * 5)}"/>')
        if nom:
            self.texte(centre, nom, "lbl-doux")


class Plan(Dessin):
    """Plan complexe : axes, grille, points, vecteurs, angles, cercles."""

    def __init__(self, xmin, xmax, ymin, ymax, titre="", unite=1.0):
        self.xmin, self.xmax, self.ymin, self.ymax, self.u = xmin, xmax, ymin, ymax, unite
        super().__init__((xmax - xmin) * unite, (ymax - ymin) * unite, titre)
        for k in range(math.ceil(xmin), math.floor(xmax) + 1):
            self.ligne((k, ymin), (k, ymax), "grille")
        for k in range(math.ceil(ymin), math.floor(ymax) + 1):
            self.ligne((xmin, k), (xmax, k), "grille")
        self.ligne((xmin, 0), (xmax, 0), "axe"); self.ligne((0, ymin), (0, ymax), "axe")
        self.fleche_tete((xmax, 0), (1, 0), "axe-plein", 8); self.fleche_tete((0, ymax), (0, -1), "axe-plein", 8)
        self.texte((xmax - 0.25, -0.35), "Re", "lbl-doux"); self.texte((0.45, ymax - 0.2), "Im", "lbl-doux")
        self.texte((-0.25, -0.3), "O", "lbl-doux")

    def px(self, p):
        return ((p[0] - self.xmin) * self.u * S + S * 0.6, (self.ymax - p[1]) * self.u * S + S * 0.6)

    def point(self, z, nom="", pos=(0.25, 0.3), cls="point"):
        x, y = self.px(z)
        self.ajout(f'<circle class="{cls}" cx="{_f(x)}" cy="{_f(y)}" r="5"/>')
        if nom:
            self.texte((z[0] + pos[0], z[1] + pos[1]), nom, "lbl-point")

    def vecteur(self, a, b, cls="vecteur", nom="", pos=(0, 0)):
        self.ligne(a, b, cls)
        self.fleche_tete(b, (b[0] - a[0], -(b[1] - a[1])), cls + "-plein", 11)
        if nom:
            m = ((a[0] + b[0]) / 2 + pos[0], (a[1] + b[1]) / 2 + pos[1])
            self.texte(m, nom, "lbl-" + cls)

    def fleche_tete(self, pointe, direction, cls, taille=9):
        Dessin.fleche_tete(self, pointe, direction, cls, taille)

    def pointilles(self, a, b):
        self.ligne(a, b, "pointilles")

    def cercle(self, r, cls="cercle", centre=(0, 0)):
        x, y = self.px(centre)
        self.ajout(f'<circle class="{cls}" cx="{_f(x)}" cy="{_f(y)}" r="{_f(r * self.u * S)}"/>')

    def angle(self, theta, r=0.7, nom="θ", theta0=0.0):
        x, y = self.px((0, 0))
        R = r * self.u * S
        p0 = (x + R * math.cos(theta0), y - R * math.sin(theta0)); p1 = (x + R * math.cos(theta), y - R * math.sin(theta))
        grand = 1 if abs(theta - theta0) > math.pi else 0
        sens = 0 if theta > theta0 else 1
        self.ajout(f'<path class="arc" d="M{_f(p0[0])},{_f(p0[1])} A{_f(R)},{_f(R)} 0 {grand} {sens} {_f(p1[0])},{_f(p1[1])}"/>')
        tm = (theta0 + theta) / 2
        self.texte(((r + 0.32) * math.cos(tm), (r + 0.32) * math.sin(tm)), nom, "lbl-arc")

    def polygone(self, pts, cls="polygone"):
        d = " ".join(f"{_f(self.px(p)[0])},{_f(self.px(p)[1])}" for p in pts)
        self.ajout(f'<polygon class="{cls}" points="{d}"/>')


def horloge(n, depart=None, arrivee=None, cycle=None, titre="", etiquettes=None):
    """Cercle des restes modulo n. `cycle` : liste de restes reliés par des flèches."""
    d = Dessin(5.2, 5.2, titre)
    c = (2.6, 2.6); R = 2.0
    cx, cy = d.px(c)
    d.ajout(f'<circle class="cadran" cx="{_f(cx)}" cy="{_f(cy)}" r="{_f(R * S)}"/>')
    pos = {}
    for k in range(n):
        a = -math.pi / 2 + 2 * math.pi * k / n
        p = (c[0] + R * math.cos(a), c[1] + R * math.sin(a))
        pos[k] = (p, a)
        cls = "point" + (" fort" if (cycle and k in cycle) or k in (depart, arrivee) else "")
        x, y = d.px(p)
        d.ajout(f'<circle class="{cls}" cx="{_f(x)}" cy="{_f(y)}" r="{7 if " fort" in cls else 5}"/>')
        lab = etiquettes.get(k, str(k)) if etiquettes else str(k)
        d.texte((c[0] + (R + 0.42) * math.cos(a), c[1] + (R + 0.42) * math.sin(a)), lab, "lbl")
    if cycle:
        for i in range(len(cycle)):
            p, q = pos[cycle[i]][0], pos[cycle[(i + 1) % len(cycle)]][0]
            a = (p[0] + (q[0] - p[0]) * 0.12, p[1] + (q[1] - p[1]) * 0.12)
            b = (p[0] + (q[0] - p[0]) * 0.86, p[1] + (q[1] - p[1]) * 0.86)
            d.ligne(a, b, "vecteur"); d.fleche_tete(b, (b[0] - a[0], b[1] - a[1]), "vecteur-plein", 10)
    return d.svg()


def fleches(gauche, droite, liens, titre="", nom_g="A", nom_d="B"):
    """Diagramme de flèches d'une application : éléments de A à gauche, de B à droite."""
    h = max(len(gauche), len(droite)) * 0.8 + 1.2
    d = Dessin(5.2, h, titre)
    for x0, elems, nom in ((0.1, gauche, nom_g), (3.5, droite, nom_d)):
        (x1, y1), (x2, y2) = d.px((x0, 0.2)), d.px((x0 + 1.6, h - 0.1))
        d.ajout(f'<ellipse class="ensemble" cx="{_f((x1 + x2) / 2)}" cy="{_f((y1 + y2) / 2)}" rx="{_f((x2 - x1) / 2)}" ry="{_f((y2 - y1) / 2)}"/>')
        d.texte((x0 + 0.8, -0.15), nom, "lbl")
    pg = {e: (1.15, 0.9 + i * 0.8) for i, e in enumerate(gauche)}
    pd = {e: (4.05, 0.9 + i * 0.8 + (len(gauche) - len(droite)) * 0.4) for i, e in enumerate(droite)}
    for e, p in pg.items():
        x, y = d.px(p); d.ajout(f'<circle class="point" cx="{_f(x)}" cy="{_f(y)}" r="4"/>'); d.texte((p[0] - 0.3, p[1]), e, "lbl")
    for e, p in pd.items():
        x, y = d.px(p); d.ajout(f'<circle class="point" cx="{_f(x)}" cy="{_f(y)}" r="4"/>'); d.texte((p[0] + 0.3, p[1]), e, "lbl")
    for a, b in liens:
        p, q = pg[a], pd[b]
        s = (p[0] + 0.15, p[1]); e = (q[0] - 0.18, q[1])
        d.ligne(s, e, "vecteur"); d.fleche_tete(e, (e[0] - s[0], e[1] - s[1]), "vecteur-plein", 9)
    return d.svg()


def venn(region, titre=""):
    """Deux ensembles A et B ; region in {'union', 'inter', 'diff'}."""
    d = Dessin(5, 3.2, titre)
    (ax, ay), (bx, by) = d.px((1.7, 1.6)), d.px((3.3, 1.6))
    r = 1.25 * S
    ident = "v" + region
    d.ajout(f'<defs><clipPath id="{ident}A"><circle cx="{_f(ax)}" cy="{_f(ay)}" r="{_f(r)}"/></clipPath></defs>')
    if region == "union":
        d.ajout(f'<circle class="zone" cx="{_f(ax)}" cy="{_f(ay)}" r="{_f(r)}"/><circle class="zone" cx="{_f(bx)}" cy="{_f(by)}" r="{_f(r)}"/>')
    elif region == "inter":
        d.ajout(f'<circle class="zone" clip-path="url(#{ident}A)" cx="{_f(bx)}" cy="{_f(by)}" r="{_f(r)}"/>')
    else:
        d.ajout(f'<mask id="{ident}M"><rect x="0" y="0" width="9999" height="9999" fill="white"/><circle cx="{_f(bx)}" cy="{_f(by)}" r="{_f(r)}" fill="black"/></mask>'
                f'<circle class="zone" mask="url(#{ident}M)" cx="{_f(ax)}" cy="{_f(ay)}" r="{_f(r)}"/>')
    d.ajout(f'<circle class="ensemble" cx="{_f(ax)}" cy="{_f(ay)}" r="{_f(r)}"/><circle class="ensemble" cx="{_f(bx)}" cy="{_f(by)}" r="{_f(r)}"/>')
    d.texte((0.75, 0.35), "A", "lbl"); d.texte((4.25, 0.35), "B", "lbl")
    return d.svg()


# ============================ CATALOGUE ============================

def _circuit_base():
    c = Circuit(5, 3.8, "Un générateur alimente une résistance")
    c.source_tension((0, 3), (0, 0), "", cote=1)
    c.fil((0, 0), (4, 0)); c.resistance((4, 0), (4, 3), "R", cote=1); c.fil((4, 3), (0, 3))
    c.courant((2, 0), (1, 0), "I")
    c.tension((0, 2.4), (0, 0.6), "E", decal=(-0.55, 0), cote_lbl=-1)
    c.tension((4, 2.5), (4, 0.5), "U", decal=(0.6, 0), cote_lbl=1)
    c.courant((4, 1.0), (0, 1), "", -1)
    c.texte((2, 3.65), "générateur (à gauche) → récepteur R (à droite)", "lbl-doux")
    return c.svg()


def _conventions():
    c = Circuit(8, 2.8, "Conventions générateur et récepteur")
    c.fil((0, 1), (0.5, 1)); c.dipole((0.5, 1), (2.5, 1), "dipôle", cote=1); c.fil((2.5, 1), (3, 1))
    c.courant((0.3, 1), (1, 0), "I"); c.tension((0.9, 1), (2.1, 1), "U", decal=(0, -0.65))
    c.texte((1.5, 2.15), "Convention générateur", "lbl"); c.texte((1.5, 2.6), "flèches dans le même sens", "lbl-doux")
    c.fil((5, 1), (5.5, 1)); c.dipole((5.5, 1), (7.5, 1), "dipôle", cote=1); c.fil((7.5, 1), (8, 1))
    c.courant((5.3, 1), (1, 0), "I"); c.tension((7.1, 1), (5.9, 1), "U", decal=(0, -0.65))
    c.texte((6.5, 2.15), "Convention récepteur", "lbl"); c.texte((6.5, 2.6), "flèches en sens contraires", "lbl-doux")
    return c.svg()


def _serie():
    c = Circuit(6, 1.8, "Deux résistances en série")
    c.borne((0, 1), "A"); c.resistance((0, 1), (2.5, 1), "R₁"); c.noeud((2.5, 1))
    c.resistance((2.5, 1), (5, 1), "R₂"); c.borne((5, 1), "B", (0.3, 0))
    c.courant((1.25 - 0.9, 1), (1, 0), "I", cote=1); c.courant((3.75 - 0.9, 1), (1, 0), "I", cote=1)
    c.texte((2.5, 1.95), "même courant I · Réq = R₁ + R₂", "lbl-cle")
    return c.svg()


def _parallele():
    c = Circuit(6, 3.5, "Deux résistances en parallèle")
    c.borne((0, 1.5), "A"); c.fil((0, 1.5), (1, 1.5)); c.noeud((1, 1.5))
    c.fil((1, 0.5), (1, 2.5)); c.fil((4, 0.5), (4, 2.5))
    c.resistance((1, 0.5), (4, 0.5), "R₁"); c.resistance((1, 2.5), (4, 2.5), "R₂", cote=1)
    c.noeud((4, 1.5)); c.fil((4, 1.5), (5, 1.5)); c.borne((5, 1.5), "B", (0.3, 0))
    c.courant((0.5, 1.5), (1, 0), "I", 1)
    c.texte((2.5, 1.5), "même tension U", "lbl-cle")
    c.texte((2.5, 3.6), "1/Réq = 1/R₁ + 1/R₂", "lbl-cle")
    return c.svg()


def _generateur_reel():
    c = Circuit(7, 4.0, "Générateur réel = E en série avec r")
    c.boite((-0.5, -0.4), (2.6, 3.8), "générateur réel")
    c.source_tension((0.4, 3), (0.4, 0), "E", cote=1)
    c.fil((0.4, 0), (0.9, 0)); c.resistance((0.9, 0), (2.4, 0), "r"); c.fil((2.4, 0), (3.6, 0)); c.borne((3.6, 0), "A", (0.35, 0))
    c.fil((0.4, 3), (3.6, 3)); c.borne((3.6, 3), "B", (0.35, 0))
    c.courant((3.0, 0), (1, 0), "I")
    c.tension((3.6, 2.5), (3.6, 0.5), "U", decal=(0.75, 0), cote_lbl=1)
    c.texte((5.0, 1.5), "U = E − r·I", "lbl-cle", "start")
    return c.svg()


def _noeud():
    c = Circuit(4, 3, "Loi des nœuds")
    n = (2, 1.5); c.noeud(n, "N", (0.25, -0.3))
    c.fil((0, 0.3), n); c.fil((0, 2.7), n); c.fil(n, (4, 1.5))
    c.courant((1.0, 0.9), (1, 0.6), "I₁ = 3 A", -1); c.courant((1.0, 2.1), (1, -0.6), "I₂ = 2 A", 1)
    c.courant((3.0, 1.5), (1, 0), "I₃ = ?", -1)
    c.texte((2, 3.25), "ce qui entre = ce qui sort : I₃ = I₁ + I₂ = 5 A", "lbl-cle")
    return c.svg()


def _maille():
    c = Circuit(5.6, 4.0, "Loi des mailles")
    c.source_tension((0, 3), (0, 0), "E = 12 V", cote=-1)
    c.fil((0, 0), (0.6, 0)); c.resistance((0.6, 0), (3.4, 0), "R₁"); c.fil((3.4, 0), (4, 0))
    c.resistance((4, 0), (4, 3), "R₂", cote=1); c.fil((4, 3), (0, 3))
    c.tension((3.0, 0), (1.0, 0), "U₁ = 4 V", decal=(0, 0.6), cote_lbl=0.35)
    c.tension((4, 2.5), (4, 0.5), "U₂ = ?", decal=(0.6, 0), cote_lbl=1)
    c.parcours((2, 2.0), 0.42, "")
    c.texte((2, 2.0), "sens", "lbl-doux")
    c.texte((2.2, 3.85), "tour de la boucle : E − U₁ − U₂ = 0 → U₂ = 8 V", "lbl-cle")
    return c.svg()


def _diviseur_tension():
    c = Circuit(5, 4.2, "Pont diviseur de tension")
    c.source_tension((0, 4), (0, 0), "E", cote=1)
    c.fil((0, 0), (3, 0)); c.resistance((3, 0), (3, 2), "R₁", cote=1); c.noeud((3, 2))
    c.resistance((3, 2), (3, 4), "R₂", cote=1); c.fil((3, 4), (0, 4))
    c.tension((3, 3.6), (3, 2.4), "U₂", decal=(0.65, 0), cote_lbl=1)
    c.courant((1.5, 0), (1, 0), "I")
    c.texte((2.6, 4.75), "U₂ = R₂ / (R₁ + R₂) × E", "lbl-cle")
    return c.svg()


def _diviseur_courant():
    c = Circuit(6, 3.2, "Pont diviseur de courant")
    c.fil((0, 1.5), (1, 1.5)); c.noeud((1, 1.5), "A", (-0.3, -0.3))
    c.fil((1, 0.5), (1, 2.5)); c.fil((4, 0.5), (4, 2.5))
    c.resistance((1, 0.5), (4, 0.5), "R₁"); c.resistance((1, 2.5), (4, 2.5), "R₂", cote=1)
    c.noeud((4, 1.5)); c.fil((4, 1.5), (5, 1.5))
    c.courant((0.4, 1.5), (1, 0), "I", -1)
    c.courant((1.6, 0.5), (1, 0), "I₁", -1); c.courant((1.6, 2.5), (1, 0), "I₂", 1)
    c.texte((2.5, 3.45), "I₁ = R₂ / (R₁ + R₂) × I  (la résistance d'en face)", "lbl-cle")
    return c.svg()


def _millman():
    c = Circuit(8.4, 4.4, "Théorème de Millman")
    c.fil((1.6, 0.5), (6.6, 0.5)); c.noeud((4.1, 0.5), "X", (0, -0.35))
    # gauche : étiquettes à gauche ; milieu et droite : étiquettes à droite
    for x, src, nom, cr, cs in ((1.6, "E₁", "R₁", 1, -1), (4.1, None, "R₃", -1, 1), (6.6, "E₂", "R₂", -1, 1)):
        c.resistance((x, 0.5), (x, 2.2), nom, cote=cr)
        if src:
            c.source_tension((x, 3.7), (x, 2.2), src, cote=cs)
        else:
            c.fil((x, 2.2), (x, 3.7))
        c.masse((x, 3.7))
    c.texte((4.1, 4.85), "Vx = (E₁/R₁ + E₂/R₂ + 0/R₃) / (1/R₁ + 1/R₂ + 1/R₃)", "lbl-cle")
    return c.svg()


def _thevenin():
    c = Circuit(9, 3.7, "Équivalent de Thévenin")
    c.boite((0, 0), (3, 3), "")
    c.texte((1.5, 1.2), "réseau", "lbl-doux"); c.texte((1.5, 1.8), "compliqué", "lbl-doux")
    c.fil((3, 0.5), (4, 0.5)); c.borne((4, 0.5), "A", (0.3, -0.3)); c.fil((3, 2.5), (4, 2.5)); c.borne((4, 2.5), "B", (0.3, 0.3))
    c.texte((5, 1.5), "⇔", "lbl-gros")
    c.source_tension((6, 2.5), (6, 0.5), "Eth", cote=1)
    c.fil((6, 0.5), (6.5, 0.5)); c.resistance((6.5, 0.5), (8, 0.5), "Rth"); c.fil((8, 0.5), (8.5, 0.5)); c.borne((8.5, 0.5), "A", (0.35, 0))
    c.fil((6, 2.5), (8.5, 2.5)); c.borne((8.5, 2.5), "B", (0.35, 0))
    c.texte((4.5, 3.5), "Eth = tension à vide entre A et B · Rth = résistance vue de A et B, générateurs éteints", "lbl-cle")
    return c.svg()


def _superposition():
    c = Circuit(7, 3.6, "Deux générateurs : superposition")
    c.source_tension((0, 3), (0, 0), "E₁", cote=1)
    c.fil((0, 0), (0.6, 0)); c.resistance((0.6, 0), (2.9, 0), "R₁"); c.noeud((3, 0), "A", (0, -0.35))
    c.fil((2.9, 0), (3.1, 0)); c.resistance((3.1, 0), (5.4, 0), "R₂"); c.fil((5.4, 0), (6, 0))
    c.source_tension((6, 3), (6, 0), "E₂", cote=-1)
    c.resistance((3, 0), (3, 3), "R₃", cote=-1)
    c.fil((0, 3), (6, 3))
    c.courant((3, 2.55), (0, 1), "I₃", 1)
    c.texte((3, 3.85), "I₃ = (effet de E₁ seul) + (effet de E₂ seul)", "lbl-cle")
    return c.svg()


def _rc_serie():
    c = Circuit(5, 3.6, "Circuit RC en régime sinusoïdal")
    c.source_tension((0, 3), (0, 0), "e(t)", cote=1, alternatif=True)
    c.fil((0, 0), (0.6, 0)); c.resistance((0.6, 0), (3.4, 0), "R"); c.fil((3.4, 0), (4, 0))
    c.condensateur((4, 0), (4, 3), "C", cote=1); c.fil((4, 3), (0, 3))
    c.tension((4, 2.5), (4, 0.5), sub("u", "C"), decal=(0.65, 0), cote_lbl=1)
    c.courant((2, 3), (-1, 0), "i", 1)
    return c.svg()


def _rlc_serie():
    c = Circuit(6, 3.9, "Circuit RLC série")
    c.source_tension((0, 3), (0, 0), "e(t)", cote=1, alternatif=True)
    c.fil((0, 0), (0.3, 0)); c.resistance((0.3, 0), (1.9, 0), "R"); c.fil((1.9, 0), (2.4, 0))
    c.bobine((2.4, 0), (4.0, 0), "L"); c.fil((4.0, 0), (5, 0))
    c.condensateur((5, 0), (5, 3), "C", cote=-1); c.fil((5, 3), (0, 3))
    c.courant((2.5, 3), (-1, 0), "i", 1)
    c.texte((2.5, 3.75), "Z = R + j(Lω − 1/(Cω))", "lbl-cle")
    return c.svg()


def _impedances():
    c = Circuit(9, 2.2, "Les trois dipôles en sinusoïdal")
    c.resistance((0, 1), (2, 1), "R"); c.texte((1, 1.95), "Z = R", "lbl-cle")
    c.bobine((3.5, 1), (5.5, 1), "L"); c.texte((4.5, 1.95), "Z = jLω", "lbl-cle")
    c.condensateur((7, 1), (9, 1), "C"); c.texte((8, 1.95), "Z = 1/(jCω)", "lbl-cle")
    return c.svg()


def _plan_z():
    p = Plan(-1, 5, -1, 4, "Le complexe z = 3 + 2i")
    p.pointilles((3, 0), (3, 2)); p.pointilles((0, 2), (3, 2))
    p.vecteur((0, 0), (3, 2), "vecteur", "|z| = √13", (-0.55, 0.45))
    p.point((3, 2), "z = 3 + 2i", (0.2, 0.4))
    p.angle(math.atan2(2, 3), 1.0, "θ")
    p.texte((3, -0.4), "3 = Re z", "lbl-doux"); p.texte((-0.15, 2), "2 = Im z", "lbl-doux", "end")
    return p.svg()


def _conjugue():
    p = Plan(-1, 5, -4, 4, "z et son conjugué")
    p.vecteur((0, 0), (2, 3), "vecteur"); p.point((2, 3), "z = 2 + 3i", (0.25, 0.35))
    p.vecteur((0, 0), (2, -3), "vecteur2"); p.point((2, -3), "z̄ = 2 − 3i", (0.25, -0.35), "point2")
    p.pointilles((2, 3), (2, -3))
    p.texte((3.6, 0.45), "miroir", "lbl-doux")
    return p.svg()


def _fois_i():
    p = Plan(-3, 4, -1, 4, "Multiplier par i = tourner de 90°")
    p.vecteur((0, 0), (3, 1), "vecteur"); p.point((3, 1), "z = 3 + i", (0.2, -0.35))
    p.vecteur((0, 0), (-1, 3), "vecteur2"); p.point((-1, 3), "iz = −1 + 3i", (0, 0.4), "point2")
    p.angle(math.atan2(3, -1), 0.9, "90°", math.atan2(1, 3))
    return p.svg()


def _exp_1_i():
    p = Plan(-1, 3, -1, 2.5, "1 + i = √2 · e^(iπ/4)", unite=1.3)
    p.cercle(math.sqrt(2), "cercle")
    p.pointilles((1, 0), (1, 1)); p.vecteur((0, 0), (1, 1), "vecteur", "r = √2", (-0.45, 0.3))
    p.point((1, 1), "1 + i", (0.35, 0.25)); p.angle(math.pi / 4, 0.5, "π/4")
    return p.svg()


def _racines_cubiques_8i():
    p = Plan(-3, 3, -3, 3, "Les 3 racines cubiques de 8i")
    p.cercle(2, "cercle")
    pts = [(2 * math.cos(a), 2 * math.sin(a)) for a in (math.pi / 6, 5 * math.pi / 6, 3 * math.pi / 2)]
    p.polygone(pts, "polygone")
    for z, nom, pos in zip(pts, ("√3 + i", "−√3 + i", "−2i"), ((0.3, 0.35), (-0.3, 0.35), (0.55, -0.15))):
        p.vecteur((0, 0), z, "vecteur"); p.point(z, nom, pos)
    p.texte((2.3, -2.6), "rayon 2", "lbl-doux")
    return p.svg()


def _racines_unite_6():
    p = Plan(-1.8, 1.8, -1.8, 1.8, "Les 6 racines 6-ièmes de 1", unite=1.6)
    p.cercle(1, "cercle")
    pts = [(math.cos(k * math.pi / 3), math.sin(k * math.pi / 3)) for k in range(6)]
    p.polygone(pts, "polygone")
    for k, z in enumerate(pts):
        p.point(z, sup("e", f"i{k}π/3") if k else "1", (0.32 * z[0] + 0.05, 0.3 * z[1] + (0.12 if z[1] >= 0 else -0.12)))
    return p.svg()


def _phaseur_rc():
    p = Plan(-0.5, 4.5, -3.5, 1, "Z = R − j/(Cω) dans le plan")
    p.vecteur((0, 0), (4, 0), "vecteur2", "R", (0, 0.35))
    p.vecteur((4, 0), (4, -3), "vecteur3", "−1/(Cω)", (0.9, 0))
    p.vecteur((0, 0), (4, -3), "vecteur", "Z", (-0.4, -0.4))
    p.angle(-math.atan2(3, 4), 1.1, "φ")
    return p.svg()


SCHEMAS = {
    "circuit_base": _circuit_base, "conventions": _conventions, "serie": _serie, "parallele": _parallele,
    "generateur_reel": _generateur_reel, "noeud": _noeud, "maille": _maille,
    "diviseur_tension": _diviseur_tension, "diviseur_courant": _diviseur_courant, "millman": _millman,
    "thevenin": _thevenin, "superposition": _superposition, "rc_serie": _rc_serie, "rlc_serie": _rlc_serie,
    "impedances": _impedances, "phaseur_rc": _phaseur_rc,
    "plan_z": _plan_z, "conjugue": _conjugue, "fois_i": _fois_i, "exp_1_i": _exp_1_i,
    "racines_cubiques_8i": _racines_cubiques_8i, "racines_unite_6": _racines_unite_6,
    "horloge_12": lambda: horloge(12, depart=None, arrivee=3, titre="15 h = 3 h : 15 ≡ 3 [12]"),
    "cycle_2_mod_7": lambda: horloge(7, cycle=[1, 2, 4], titre="Puissances de 2 modulo 7 : 1 → 2 → 4 → 1"),
    "app_injective": lambda: fleches(["1", "2", "3"], ["a", "b", "c", "d"], [("1", "a"), ("2", "b"), ("3", "d")], "injective, pas surjective"),
    "app_surjective": lambda: fleches(["1", "2", "3", "4"], ["a", "b", "c"], [("1", "a"), ("2", "b"), ("3", "c"), ("4", "c")], "surjective, pas injective"),
    "app_bijective": lambda: fleches(["1", "2", "3"], ["a", "b", "c"], [("1", "b"), ("2", "a"), ("3", "c")], "bijective"),
    "app_aucune": lambda: fleches(["1", "2", "3"], ["a", "b", "c"], [("1", "a"), ("2", "a"), ("3", "b")], "ni l'une ni l'autre"),
    "venn_union": lambda: venn("union", "A ∪ B : dans A ou dans B"),
    "venn_inter": lambda: venn("inter", "A ∩ B : dans A et dans B"),
    "venn_diff": lambda: venn("diff", "A \\ B : dans A mais pas dans B"),
}


def serie_parallele(e, rs, ra, rb, titre, r_int=None):
    """Générateur (éventuellement réel) → résistance série en haut → deux résistances en parallèle."""
    x0 = 2.4 if r_int else 0.5
    xa = x0 + 2.6
    xb = xa + 2.3
    c = Circuit(xb + 1.9, 3.9, titre)
    if r_int:
        c.boite((-0.55, -0.45), (2.05, 3.45), "générateur réel")
        c.source_tension((0, 3), (0, 0), e, cote=1)
        c.fil((0, 0), (0.25, 0)); c.resistance((0.25, 0), (1.75, 0), r_int); c.fil((1.75, 0), (x0, 0))
    else:
        c.source_tension((0, 3), (0, 0), e, cote=-1)
        c.fil((0, 0), (x0, 0))
    c.resistance((x0, 0), (x0 + 2.0, 0), rs); c.fil((x0 + 2.0, 0), (xb, 0))
    c.noeud((xa, 0)); c.noeud((xa, 3))
    c.resistance((xa, 0), (xa, 3), ra, cote=-1); c.resistance((xb, 0), (xb, 3), rb, cote=-1)
    c.fil((xb, 3), (0, 3))
    c.courant((2.2 if r_int else 0.25, 0), (1, 0), "I")
    return c.svg()


def diviseur_ab(e, r1, r2, titre):
    c = Circuit(6, 3.6, titre)
    c.source_tension((0, 3), (0, 0), e, cote=-1)
    c.fil((0, 0), (0.5, 0)); c.resistance((0.5, 0), (2.5, 0), r1); c.fil((2.5, 0), (4.5, 0))
    c.noeud((3.2, 0)); c.noeud((3.2, 3))
    c.resistance((3.2, 0), (3.2, 3), r2, cote=-1)
    c.borne((4.5, 0), "A", (0.35, 0)); c.fil((0, 3), (4.5, 3)); c.borne((4.5, 3), "B", (0.35, 0))
    c.tension((4.5, 2.5), (4.5, 0.5), sub("U", "AB"), decal=(0.6, 0), cote_lbl=1)
    return c.svg()


def millman_valeurs(e1, r1, r3, e2, r2, titre):
    c = Circuit(8.4, 4.4, titre)
    c.fil((1.6, 0.5), (6.6, 0.5)); c.noeud((4.1, 0.5), "X", (0, -0.35))
    # gauche : étiquettes à gauche ; milieu et droite : étiquettes à droite
    for x, src, nom, cr, cs in ((1.6, e1, r1, 1, -1), (4.1, None, r3, -1, 1), (6.6, e2, r2, -1, 1)):
        c.resistance((x, 0.5), (x, 2.2), nom, cote=cr)
        if src:
            c.source_tension((x, 3.7), (x, 2.2), src, cote=cs)
        else:
            c.fil((x, 2.2), (x, 3.7))
        c.masse((x, 3.7))
    return c.svg()


def rc_valeurs(e, r, cap, titre):
    c = Circuit(5.6, 3.6, titre)
    c.source_tension((0, 3), (0, 0), e, cote=-1, alternatif=True)
    c.fil((0, 0), (0.6, 0)); c.resistance((0.6, 0), (3.4, 0), r); c.fil((3.4, 0), (4, 0))
    c.condensateur((4, 0), (4, 3), cap, cote=-1); c.fil((4, 3), (0, 3))
    c.courant((2, 3), (-1, 0), "i", 1)
    return c.svg()


SCHEMAS.update({
    "cycle_i": lambda: horloge(4, cycle=[0, 1, 2, 3], etiquettes={0: "1", 1: "i", 2: "−1", 3: "−i"}, titre="Les puissances de i tournent : i, −1, −i, 1, i, …"),
    "exemple_req": lambda: serie_parallele("E = 11 V", "R₁ = 10 Ω", "R₂ = 20 Ω", "R₃ = 30 Ω", "Exemple : R₁ puis R₂ ∥ R₃"),
    "ex_trois": lambda: serie_parallele("E = 10 V", "R₃ = 5 Ω", "R₁ = 30 Ω", "R₂ = 60 Ω", "Exercice : trois résistances"),
    "ex_thevenin_cours": lambda: diviseur_ab("E = 12 V", "R₁ = 4 Ω", "R₂ = 12 Ω", "Ce circuit vu depuis A et B"),
    "ex_elec_a1": lambda: serie_parallele("E = 12 V", "R₁ = 3 Ω", "R₂ = 6 Ω", "R₃ = 12 Ω", "Exercice 1", r_int="r = 1 Ω"),
    "ex_elec_a2": lambda: millman_valeurs("E₁ = 12 V", "R₁ = 4 Ω", "R₃ = 4 Ω", "E₂ = 6 V", "R₂ = 2 Ω", "Exercice 2"),
    "ex_elec_a3": lambda: diviseur_ab("E = 20 V", "R₁ = 10 Ω", "R₂ = 10 Ω", "Exercice 3"),
    "ex_elec_a4": lambda: rc_valeurs("Um = 10 V", "R = 300 Ω", "C = 2,5 µF", "Exercice 4 : ω = 1000 rad/s"),
    "ex_millman_s3": lambda: millman_valeurs("E₁ = 6 V", "R₁ = 3 Ω", "R₃ = 6 Ω", "E₂ = 12 V", "R₂ = 6 Ω", "Exercice : Millman"),
    "ex_thevenin_s3": lambda: diviseur_ab("E = 24 V", "R₁ = 6 Ω", "R₂ = 12 Ω", "Exercice : Thévenin"),
    "diag_q1": lambda: serie_parallele("E = 12 V", "R₁ = 4 Ω", "R₂ = 12 Ω", "R₃ = 6 Ω", "Question 1"),
    "diag_q5": lambda: millman_valeurs("E₁ = 12 V", "R₁ = 2 Ω", "R₃ = 2 Ω", "E₂ = 6 V", "R₂ = 2 Ω", "Question 5"),
    "diag_q6": lambda: diviseur_ab("E = 10 V", "R₁ = 5 Ω", "R₂ = 20 Ω", "Question 6"),
    "ex_millman_cours": lambda: millman_valeurs("E₁ = 10 V", "R₁ = 2 Ω", "R₃ = 4 Ω", "E₂ = 4 V", "R₂ = 2 Ω", "Exemple de Millman"),
})


def schema(nom):
    return SCHEMAS[nom]()


if __name__ == "__main__":
    import sys
    from pathlib import Path
    sortie = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("/tmp/schemas-apercu.html")
    corps = "".join(f'<figure class="schema"><figcaption>{n}</figcaption>{f()}</figure>' for n, f in SCHEMAS.items())
    sortie.write_text('<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="../assets/cours.css"><link rel="stylesheet" href="prepa.css">'
                      '<body style="padding:20px"><div class="grille-schemas">' + corps + "</div></body>", encoding="utf-8")
    print(f"{len(SCHEMAS)} schémas → {sortie}")
