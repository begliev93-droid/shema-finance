#!/usr/bin/env python3
"""Один документ на персонажа: все реплики + эмоции по порядку, для записи одним аудио с паузами."""
import json, sys, os, zipfile
sys.path.insert(0, 'voice')
from emo_lines import EMO, SND
from tags_en import tags, ACT
from pack import ORDER, NAME, NUM, sp, EM, efile
AGE = {'natasha': '38', 'sonya': '6', 'valya': '67', 'katya': '26', 'timur': '30', 'vadik': '20', 'semenov': '50',
       'liza': '12', 'boy': '10–11', 'operator': 'ересек'}
KEYS = list(AGE)
L = json.load(open('voice/lines.json'))
out_dir = 'voice/one_take'; os.makedirs(out_dir, exist_ok=True)
z = zipfile.ZipFile('voice/ep01_10_keyipker.zip', 'w', zipfile.ZIP_DEFLATED)
for k in KEYS:
    items = [((o['id'], 0), o['id'], f"{tags(EMO[o['id']])} {sp(o['text'])}", f"{o['id']}_{k}.mp3") for o in L if o['key'] == k]
    items += [((e['after'], 1), e['id'], f"[{ACT[e['slug']]}] {tags(SND[e['slug']][0])} {SND[e['slug']][1]}", efile(e)) for e in EM if e['key'] == k]
    items.sort()
    head = [f"{NUM[k]} · {NAME[k]} · жасы {AGE[k]} · {len(items)} бөлік (реплика + эмоция)", '',
            'ЖАЗУ ТӘРТІБІ: төмендегі «ОЗВУЧКАҒА» бөлімін толық бір аудио етіп жазыңыз.',
            'Әр бөліктің арасында кемінде 1,5 сек ПАУЗА болсын — мен аудионы осы паузалар бойынша кесемін.',
            'Ретін өзгертпеңіз, бөлікті өткізіп жібермеңіз. Аудио атауы: ' + f"{NUM[k]}_{k}.mp3", '',
            '=== КАРТА (нөмір → не айтылады; бұл бөлімді ОҚЫМАЙСЫЗ) ===', '']
    head += [f"{n+1:>2}. {i:<4} {t}" for n, (_, i, t, _f) in enumerate(items)]
    body = ['', '', '=== ОЗВУЧКАҒА (осыны көшіріп қойыңыз) ===', ''] + [t + '\n' for _, _, t, _f in items]
    txt = '\n'.join(head + body).rstrip() + '\n'
    fn = f"{NUM[k]}_{k}.txt"
    open(f'{out_dir}/{fn}', 'w').write(txt); z.writestr(f'ep01_10_keyipker/{fn}', txt)
    # карта для нарезки
    json.dump([dict(n=n + 1, id=i, file=f) for n, (_, i, _t, f) in enumerate(items)], open(f'{out_dir}/{NUM[k]}_{k}.map.json', 'w'), ensure_ascii=False, indent=0)
    print(fn, len(items))
z.close()
