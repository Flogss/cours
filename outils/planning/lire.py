import re, json
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
PARIS = ZoneInfo('Europe/Paris')
txt = open('/Users/flogas/Downloads/planning.ics', encoding='utf-8').read().replace('\r\n', '\n')
txt = re.sub(r'\n[ \t]', '', txt)  # dépliage des lignes
evs = []
for bloc in txt.split('BEGIN:VEVENT')[1:]:
    d = {}
    for l in bloc.split('\n'):
        if ':' in l:
            k, v = l.split(':', 1); d[k.split(';')[0]] = v
    def t(s): return datetime.strptime(s, '%Y%m%dT%H%M%SZ').replace(tzinfo=timezone.utc).astimezone(PARIS)
    desc = d.get('DESCRIPTION', '').replace('\\n', '\n')
    act = re.search(r'Activité: (.*)', desc); code = re.search(r'Code module: (\S+)', desc)
    evs.append({'debut': t(d['DTSTART']), 'fin': t(d['DTEND']), 'titre': d.get('SUMMARY', ''), 'act': act.group(1).strip() if act else '', 'code': code.group(1) if code else '', 'lieu': d.get('LOCATION', '')})
evs.sort(key=lambda e: e['debut'])
json.dump([{**e, 'debut': e['debut'].isoformat(), 'fin': e['fin'].isoformat()} for e in evs], open('/tmp/planning-evs.json', 'w'), ensure_ascii=False, indent=0)
print(len(evs), 'événements du', evs[0]['debut'].date(), 'au', evs[-1]['debut'].date())
from collections import Counter
print(Counter(e['act'] for e in evs).most_common())
print(Counter(e['titre'] for e in evs).most_common())
