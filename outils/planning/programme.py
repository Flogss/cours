import json
from datetime import date, timedelta
J = {j['date']: j for j in json.load(open('/tmp/planning/jours.json'))}

L = {
 'A1': 'matieres/algebre/01-nombres-complexes.html', 'A2': 'matieres/algebre/02-polynomes.html',
 'A3': 'matieres/algebre/03-arithmetique.html', 'A4': 'matieres/algebre/04-logique-ensembles.html',
 'N1': 'matieres/analyse/01-fonctions-reelles.html', 'N2': 'matieres/analyse/02-suites-limites.html',
 'N3': 'matieres/analyse/03-suites-recurrentes-adjacentes.html', 'N4': 'matieres/analyse/04-limites-continuite.html',
 'N5': 'matieres/analyse/05-derivees-developpements-limites.html', 'N6': 'matieres/analyse/06-primitives-integrales.html',
 'E1': 'matieres/electricite/01-dipoles-et-associations.html', 'E2': 'matieres/electricite/02-lois-et-theoremes.html',
 'E3': 'matieres/electricite/03-regime-sinusoidal.html', 'E4': 'matieres/electricite/04-puissance-electrique.html',
 'E5': 'matieres/electricite/05-fiche-de-revision-sp106.html',
 'P1': 'matieres/physique/01-reperes-cinematique.html', 'P2': 'matieres/physique/02-forces-lois-de-newton.html',
 'P3': 'matieres/physique/03-energie-travail-puissance.html', 'P4': 'matieres/physique/04-structure-de-la-matiere.html',
 'P5': 'matieres/physique/05-ondes-mecaniques.html',
 'FA': 'prepa/formules.html', 'XA': 'prepa/examen-algebre-a.html', 'XE': 'prepa/examen-elec-a.html',
 'Y2': 'prepa-python/seance-2.html', 'Y3': 'prepa-python/seance-3.html', 'Y4': 'prepa-python/seance-4.html',
 'YF': 'prepa-python/formules.html', 'YX': 'prepa-python/examen-python-a.html', 'YI': 'prepa-python/index.html',
 'MOODLE_AN': 'https://moodle.myefrei.fr/course/view.php?id=22683', 'MOODLE_AL': 'https://moodle.myefrei.fr/course/view.php?id=22689',
 'ZY': 'https://moodle.myefrei.fr/mod/lti/view.php?id=136997',
}
def it(m, mn, t, l=None): return {'m': m, 'min': mn, 't': t, 'lien': L.get(l, l) if l else None}
def c(quand, *items): return {'quand': quand, 'items': list(items)}

P = {}
def jour(d, *creneaux, note=None, evts=None, off=False):
    P[d] = {'creneaux': list(creneaux), 'note': note, 'evts': evts or [], 'off': off}

QA = 'mini-contrôle'
# ---------- Semaine du 24/11 : CE Python ----------
jour('2026-11-24', c('Après-midi (cours finis à 12h20)', it('python', 80, 'Séance 2 de Python : conditions, boucles, listes + exercices du TD', 'Y2')),
     c('Soir (salle)', it('analyse', 20, 'Mini-contrôle de demain : CM7 et CM8 (primitives, intégrale de Riemann)', 'N6')),
     note='Soir de salle : l\'essentiel du travail se fait l\'après-midi.')
jour('2026-11-25', c('Matin (cours à 13h50)', it('python', 95, 'Séance 3 de Python : chaînes, listes 2D, format, modules + QCM blanc (35 min)', 'Y3')),
     c('Soir (salle)', it('algebre', 20, 'Mini-contrôle de demain : CM6 et CM7 (PGCD et Euclide, congruences)', 'A3')),
     evts=['TD d\'analyse 17h20 : mini-contrôle possible'])
jour('2026-11-26', c('Matin (contrôle à 10h20)', it('python', 15, 'Jour J : 10 questions éclair et les pièges du QCM', 'Y4')),
     c('Soir (fin des cours 19h20)', it('electricite', 20, 'Dipôles et associations : L\'essentiel + 2 exercices ♦', 'E1'), it('physique', 20, 'Ondes : célérité, retard, c = λf', 'P5')),
     evts=['CE de Python 10h20', 'TD d\'algèbre 13h50 : mini-contrôle possible'])
jour('2026-11-27', c('Soir (salle)', it('algebre', 20, 'Complexes : L\'essentiel + 2 exercices ♦', 'A1')))
jour('2026-11-28', c('Journée libre', it('analyse', 30, 'Fonctions réelles : L\'essentiel + exercices ♦', 'N1'), it('algebre', 30, 'Complexes : forme exponentielle, racines, exercices ♦', 'A1'), it('electricite', 30, 'Lois et théorèmes : Kirchhoff, diviseurs, Millman, Thévenin', 'E2')),
     note='Le soir, salle : rien de prévu.')
jour('2026-11-29', c('Journée libre', it('analyse', 30, 'Suites et limites : L\'essentiel + exercices ♦', 'N2'), it('algebre', 30, 'Polynômes : division, racines, factorisation', 'A2')),
     c('Soir', it('physique', 20, 'Ondes : l\'onde sinusoïdale et le déphasage', 'P5')))
# ---------- Semaine du 30/11 ----------
jour('2026-11-30', c('Soir', it('algebre', 20, 'CM8 d\'aujourd\'hui : refaire les exemples à tête reposée', 'MOODLE_AL'), it('analyse', 20, 'Suites récurrentes et adjacentes : L\'essentiel + 2 exercices ♦', 'N3'), it('electricite', 20, 'Régime sinusoïdal : impédances, loi d\'Ohm complexe', 'E3')),
     evts=['CM d\'algèbre 10h20'])
jour('2026-12-01', c('Après-midi (cours finis à 12h20)', it('analyse', 20, 'Mini-contrôle de demain : CM7 et CM8 (primitives, Riemann)', 'N6'), it('algebre', 30, 'Polynômes : racine double, éléments simples', 'A2')),
     c('Soir', it('physique', 20, 'Ondes stationnaires : nœuds, ventres, modes d\'une corde', 'P5'), it('python', 20, 'zyBooks TP1 Intermédiaire : 2 exercices', 'ZY')))
jour('2026-12-02', c('Soir (salle)', it('algebre', 20, 'Mini-contrôle de demain : CM7 (congruences) et CM8 (30/11)', 'A3')),
     evts=['TD d\'analyse 17h20 : mini-contrôle possible'])
jour('2026-12-03', c('Matin (cours à 10h)', it('algebre', 30, 'Refaire 2 exercices ♦ du dernier TD', 'A3')),
     c('Soir', it('analyse', 20, 'Limites et continuité : L\'essentiel + exercices ♦', 'N4'), it('algebre', 20, 'Arithmétique : PGCD, Bézout, congruences', 'A3'), it('electricite', 20, 'Puissance électrique : L\'essentiel + 2 exercices', 'E4')),
     evts=['TD d\'algèbre 13h50 : mini-contrôle possible'])
jour('2026-12-04', c('Après-midi (cours finis à 13h20)', it('analyse', 30, 'Dérivées et DL : tangente, grands théorèmes', 'N5'), it('algebre', 30, 'Logique et ensembles : L\'essentiel + exercices ♦', 'A4')),
     note='Le soir, salle : rien de prévu.')
jour('2026-12-05', c('Journée libre', it('algebre', 60, 'Examen blanc d\'algèbre (45 min) + correction', 'XA'), it('analyse', 30, 'Dérivées et DL : développements limités', 'N5')),
     note='Le soir, salle : rien de prévu.')
jour('2026-12-06', c('Journée libre', it('analyse', 60, 'Refaire le CE du 24 octobre (sujet et corrigé sur Moodle)', 'MOODLE_AN')),
     c('Soir', it('electricite', 20, 'Dipôles et lois : exercices ♦ ratés', 'E2'), it('physique', 20, 'Mécanique : L\'essentiel de la cinématique et de Newton', 'P2')))
# ---------- Semaine du 07/12 : DE algèbre et analyse ----------
jour('2026-12-07', c('Après-midi (cours finis à 12h20)', it('algebre', 30, 'Logique et ensembles : exercices ♦', 'A4'), it('algebre', 30, 'Complexes et polynômes : exercices ♦ ratés', 'A2')),
     c('Soir', it('analyse', 20, 'Primitives : les 4 techniques', 'N6'), it('electricite', 20, 'Régime sinusoïdal : exercices ♦', 'E3')))
jour('2026-12-08', c('Après-midi (cours finis à 13h30)', it('analyse', 30, 'Intégrales et sommes de Riemann : exercices ♦', 'N6'), it('algebre', 30, 'Arithmétique : exercices ♦', 'A3')),
     c('Soir (salle)', it('algebre', 15, 'Formules flash d\'algèbre', 'FA')))
jour('2026-12-09', c('Journée libre', it('algebre', 60, 'Refaire le CE du 7 novembre (sujet et corrigé sur Moodle)', 'MOODLE_AL'), it('analyse', 30, 'Fonctions et suites : exercices ♦ ratés', 'N2'), it('algebre', 15, 'Formules flash d\'algèbre', 'FA')),
     note='Le soir, salle : rien de prévu.')
jour('2026-12-10', c('Matin (cours à 13h50)', it('algebre', 40, 'Mes points faibles : le chapitre le plus fragile', 'A1'), it('analyse', 20, 'Suites récurrentes et continuité : exercices ♦', 'N4')),
     c('Soir', it('analyse', 20, 'Développements limités : les DL usuels', 'N5'), it('electricite', 20, 'Puissance électrique : exercices', 'E4')))
jour('2026-12-11', c('Après-midi (cours finis à 13h20)', it('algebre', 45, 'Révision finale : formules flash + L\'essentiel des 4 chapitres', 'FA')),
     c('Soir', it('algebre', 20, 'Relecture calme des pièges, puis coucher tôt', 'FA')),
     note='Veille du DE d\'algèbre : pas de nouvelle notion.')
jour('2026-12-12', c('Soir (salle)', it('analyse', 20, 'L\'essentiel : fonctions, suites, suites récurrentes', 'N3')),
     evts=['DE d\'algèbre 8h00'])
jour('2026-12-13', c('Journée libre', it('analyse', 60, 'L\'essentiel : limites, dérivées et DL, primitives et intégrales + exercices ♦ ratés', 'N5'), it('analyse', 30, 'Méthodes clés : étude de fonction, DL, IPP', 'N6')),
     c('Soir', it('analyse', 20, 'Relecture calme des pièges, puis coucher tôt', 'N6')),
     note='Veille du DE d\'analyse : pas de nouvelle notion.')
# ---------- Semaine du 14/12 : DE analyse puis électricité ----------
jour('2026-12-14', c('Après-midi (DE fini à 9h50)', it('electricite', 60, 'Dipôles, lois et théorèmes : L\'essentiel + exercices ♦', 'E2')),
     c('Soir', it('electricite', 20, 'Régime sinusoïdal : L\'essentiel', 'E3'), it('physique', 20, 'Énergie, travail, puissance : L\'essentiel', 'P3')),
     evts=['DE d\'analyse 8h00'])
jour('2026-12-15', c('Après-midi (cours finis à 12h20)', it('electricite', 60, 'Régime sinusoïdal et puissance : exercices ♦', 'E4')),
     note='Le soir, salle : rien de prévu.')
jour('2026-12-16', c('Journée libre', it('electricite', 60, 'Examen blanc d\'électronique (45 min) + correction', 'XE'), it('electricite', 30, 'Fiche de révision SP106 : résumé et auto-test', 'E5')),
     note='Le soir, salle : rien de prévu.')
jour('2026-12-17', c('Matin (cours à 13h50)', it('electricite', 60, 'Mes points faibles + formules d\'électronique', 'FA')),
     c('Soir (salle)', it('electricite', 20, 'Formules flash d\'électronique', 'FA')))
jour('2026-12-18', c('Matin (DE à 16h)', it('electricite', 45, 'Relecture finale : fiche SP106 et pièges', 'E5')),
     evts=['DE d\'électricité 16h00'], note='Après le DE : vacances !')
# ---------- Vacances : DE physique et Python le 09/01 ----------
for d in ('2026-12-19', '2026-12-20', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-31', '2027-01-01'):
    jour(d, off=True, note='Repos.')
jour('2026-12-21', c('Dans la journée', it('physique', 45, 'Repères et cinématique : L\'essentiel + exercices ♦', 'P1')))
jour('2026-12-22', c('Dans la journée', it('python', 45, 'Fiche Python (CM1 à CM3) + zyBooks TP1 Intermédiaire', 'YF')))
jour('2026-12-23', c('Dans la journée', it('physique', 45, 'Forces et lois de Newton : L\'essentiel + exercices ♦', 'P2')))
jour('2026-12-28', c('Dans la journée', it('physique', 45, 'Énergie, travail, puissance : exercices ♦', 'P3'), it('python', 30, 'zyBooks TP2 Intermédiaire : listes et chaînes', 'ZY')))
jour('2026-12-29', c('Dans la journée', it('physique', 45, 'Structure de la matière : atome, configurations, cristaux, bandes', 'P4')))
jour('2026-12-30', c('Dans la journée', it('python', 45, 'Fonctions (CM4) et fichiers : zyBooks TP3 et TP4', 'ZY')))
jour('2027-01-02', c('Dans la journée', it('physique', 45, 'Ondes mécaniques : L\'essentiel + exercices du TD', 'P5')))
jour('2027-01-03', c('Dans la journée', it('python', 50, 'Examen blanc de Python (35 min) + correction', 'YX')))
jour('2027-01-04', c('Dans la journée', it('physique', 45, 'Exercices ♦ : structure de la matière et ondes', 'P4'), it('python', 20, 'Fiche Python : relecture', 'YF')))
# ---------- Semaine du 05/01 : DE physique et Python ----------
jour('2027-01-05', c('Après-midi (cours finis à 12h20)', it('physique', 30, 'Mécanique : exercices ♦ ratés', 'P3'), it('python', 30, 'zyBooks TP4 : modules (random, time)', 'ZY')),
     note='Le soir, salle : rien de prévu.')
jour('2027-01-06', c('Matin (cours à 13h50)', it('python', 30, 'Fichiers et turtle : refaire les exemples du CM3', 'ZY'), it('physique', 30, 'Structure de la matière : exercices', 'P4')),
     c('Soir (salle)', it('physique', 20, 'Formules de physique : relecture', 'P5')))
jour('2027-01-07', c('Matin (cours à 13h50)', it('physique', 30, 'Ondes : exercices ♦', 'P5'), it('python', 30, 'Fonctions (CM4) : écrire et appeler une fonction', 'ZY')),
     c('Soir (salle)', it('python', 20, 'Fiche Python : relecture', 'YF')))
jour('2027-01-08', c('Matin (cours à 11h30)', it('physique', 45, 'Relecture : L\'essentiel des 5 chapitres', 'P1')),
     c('Soir', it('python', 20, 'Les pièges de Python', 'Y4'), it('physique', 20, 'Les pièges de physique, puis coucher tôt', 'P5')),
     note='Veille des DE : pas de nouvelle notion.')
jour('2027-01-09', evts=['DE de Python 8h00', 'DE de physique 10h20'], note='Bon courage !')

jours = []
d = date(2026, 11, 24)
while d <= date(2027, 1, 9):
    k = d.isoformat(); base = J[k]; p = P.get(k, {'creneaux': [], 'note': None, 'evts': [], 'off': False})
    total = sum(i['min'] for cr in p['creneaux'] for i in cr['items'])
    jours.append({'date': k, 'leger': base['leger'], 'cours': [base['debut'], base['fin']], 'total': total, **p})
    d += timedelta(1)
examens = [
 {'date': '2026-11-26', 'h': '10:20', 'm': 'python', 't': 'CE de Python'},
 {'date': '2026-12-12', 'h': '08:00', 'm': 'algebre', 't': 'DE d\'algèbre'},
 {'date': '2026-12-14', 'h': '08:00', 'm': 'analyse', 't': 'DE d\'analyse'},
 {'date': '2026-12-18', 'h': '16:00', 'm': 'electricite', 't': 'DE d\'électricité'},
 {'date': '2027-01-09', 'h': '08:00', 'm': 'python', 't': 'DE de Python'},
 {'date': '2027-01-09', 'h': '10:20', 'm': 'physique', 't': 'DE de physique'},
]
data = {'maj': '2026-11-24', 'examens': examens, 'jours': jours}
js = '/* Planning de révision du soir (généré depuis le planning Efrei du 24/11/2026). */\nwindow.PLANNING = ' + json.dumps(data, ensure_ascii=False, indent=1) + ';\n'
import os; os.makedirs('/Users/flogas/Documents/cours/planning', exist_ok=True)
open('/Users/flogas/Documents/cours/planning/planning-data.js', 'w').write(js)
print(len(jours), 'jours ;', sum(1 for j in jours if j['creneaux']), 'avec du travail ;', sum(j['total'] for j in jours) // 60, 'h au total')
for j in jours[:8]: print(j['date'], j['total'], 'min', '(salle)' if j['leger'] else '')
