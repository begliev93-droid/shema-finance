#!/usr/bin/env python3
"""lines.json -> voice/lines.tsv, voice/clean/NN_<голос>.txt, архив ep01_ozvuchka.zip (как в «Ертөстік»)."""
import json, os, re, shutil, zipfile, collections, sys
sys.path.insert(0, 'voice'); from emotions import E
L = json.load(open('voice/lines.json'))
SPOKEN = {'«Шторм-7»': '«Шторм-семь»', '«Продукты 24»': '«Продукты двадцать четыре»'}
def sp(t):
    for a, b in SPOKEN.items(): t = t.replace(a, b)
    return t
ORDER = ['narrator', 'artyom_vo', 'artyom', 'den', 'nikolai', 'igor', 'natasha', 'sonya', 'valya', 'katya', 'timur',
         'vadik', 'abramova', 'semenov', 'liza', 'boy', 'operator']
NAME = {'narrator': 'ДИКТОР', 'artyom_vo': 'АРТЁМ — за кадром (рассказчик)', 'artyom': 'АРТЁМ', 'den': 'ДЭН', 'nikolai': 'НИКОЛАЙ ЗУЕВ',
        'igor': 'ИГОРЬ (папа)', 'natasha': 'НАТАША (мама)', 'sonya': 'СОНЯ', 'valya': 'БАБА ВАЛЯ', 'katya': 'КАТЯ ЗУЕВА', 'timur': 'ТИМУР',
        'vadik': 'ВАДИК', 'abramova': 'КАПИТАН АБРАМОВА', 'semenov': 'УЧАСТКОВЫЙ СЕМЁНОВ', 'liza': 'ЛИЗА', 'boy': 'МАЛЬЧИШКА', 'operator': 'ГОЛОС ОПЕРАТОРА'}
assert set(ORDER) == {o['key'] for o in L}
by = collections.OrderedDict((k, [o for o in L if o['key'] == k]) for k in ORDER)
NUM = {k: f'{i + 1:02d}' for i, k in enumerate(ORDER)}
# lines.tsv (формат tools/align_episode.py)
with open('voice/lines.tsv', 'w') as f:
    f.write('id\tvoice\tfile\ttext\n')
    for o in L: f.write(f"{o['id']}\t{o['who']}\t{o['id']}_{o['key']}.mp3\t{sp(o['text'])}\n")
shutil.rmtree('voice/clean', ignore_errors=True); os.makedirs('voice/clean')
for k, rs in by.items():
    open(f'voice/clean/{NUM[k]}_{k}.txt', 'w').write('\n\n'.join(sp(o['text']) for o in rs) + '\n')

LID = {o['id']: o for o in L}
EM = sorted(E, key=lambda e: (e[0], ORDER.index(e[1])))
EM = [dict(id=f'E{i+1:02d}', after=a, key=k, slug=sl, what=w, how=h, dur=d) for i, (a, k, sl, w, h, d) in enumerate(EM)]
efile = lambda e: f"{e['id']}_{e['key']}_{e['slug']}.mp3"
with open('voice/emotions.tsv', 'w') as f:
    f.write('id\tvoice\tfile\tafter_line\twhat\thow\tdur_s\n')
    for e in EM: f.write(f"{e['id']}\t{NAME[e['key']]}\t{efile(e)}\t{e['after']}\t{e['what']}\t{e['how']}\t{e['dur']}\n")
R = 'ep01_ozvuchka'
words = lambda rs: sum(len(o['text'].split()) for o in rs)
readme = f"""ЕСЛИ БЫ ТЫ ПОСТУПИЛ ИНАЧЕ · 1-серия «КОШЕЛЁК С МИЛЛИОНОМ» — ОЗВУЧКА
Барлығы: {len(L)} реплика, {words(L)} сөз, {len(ORDER)} дауыс.

ҚАЛТАЛАР
  1_дауыс_бойынша/   — әр дауысқа бір таза мәтін (NN_дауыс.txt). Репликалар арасы бос жол.
                       ИИ-озвучкаға (ElevenLabs т.б.) толық қойып, бір файл етіп жазуға болады:
                       NN_дауыс.mp3 (мысалы 04_den.mp3). Мен оны кідірістер бойынша өзім бөлемін.
                       Сондықтан репликалар арасында 0.7–1 сек кідіріс болсын, реттілікті өзгертпеңіз.
  2_нөмірленген/     — сол дауыстар, бірақ әр реплика нөмірімен, сахнасымен және интонациясымен.
                       Оқу/репетицияға арналған (нөмірді, жақшаны ОҚЫМАЙСЫЗ).
  3_реплика_бойынша/ — әр реплика жеке файлда: 001_abramova.txt, 002_nikolai.txt ...
                       Бөлек жазсаңыз, аудио атауы дәл осындай болсын: 001_abramova.mp3.
  4_эмоция_дыбыстары/ — сөзсіз дыбыстар ({len(EM)} дана): күрсіну, күлу, жылау, жұтыну, ентігу, жөтелу, вскрик...
                       Әр дыбыс жеке файл: E01_artyom_glotok.txt → аудио E01_artyom_glotok.mp3.
                       Ішінде: кім, не болып жатыр, қалай айту керек, ұзақтығы, қай репликадан кейін.
                       Әр дыбысты 2–3 нұсқада жазсаңыз жақсы (E01_..._1.mp3, E01_..._2.mp3) — ең жақсысын таңдаймын.
  эмоциялар.tsv      — эмоция дыбыстарының толық тізімі.
  lines.tsv          — толық тізім: нөмір · кейіпкер · аудио файл атауы · мәтін.
  сценарий_озвучки.md — барлық реплика сахна ретімен, интонациясымен (кесте).
  ударения.txt       — екпіндер (Зу́евы, бороди́нский, Лихосла́вль ...).

ЕКІ ЖОЛДЫҢ БІРІН ТАҢДАҢЫЗ
  А) Дауыс бойынша бір файл: 1_дауыс_бойынша/ → 17 аудио (01_narrator.mp3 ... 17_operator.mp3).
  Б) Әр реплика бөлек: 3_реплика_бойынша/ → {len(L)} аудио (001_abramova.mp3 ... ).
  + Эмоциялар: 4_эмоция_дыбыстары/ → {len(EM)} аудио (E01_... .mp3).

МАҢЫЗДЫ
  • 01 ДИКТОР — тек заставка мен соңғы титр (3 реплика).
  • 02 АРТЁМ за кадром — сол Артёмның дауысы, бірақ тыныш, жақын, сәл ересектеу (әңгімелеуші).
  • 001 мен 002 — «Где остальные деньги, Артём?» — Абрамова мен Николай БІРДЕЙ ырғақпен (экран екіге бөлінген).
  • «…» — 0.5–1 сек кідіріс. «По-те-рял» — буындап.
  • Формат: mp3/wav, 44.1–48 кГц, моно, басы-соңында 0.3–0.5 сек тыныштық.

ДАУЫСТАР
""" + '\n'.join(f"  {NUM[k]}  {NAME[k]:<34} {len(rs):>3} реплика  {words(rs):>4} сөз  {sum(e['key']==k for e in EM):>2} эмоция" for k, rs in by.items()) + '\n'

shutil.rmtree(f'voice/{R}', ignore_errors=True); B = f'voice/{R}'
for d in ['1_дауыс_бойынша', '2_нөмірленген', '3_реплика_бойынша', '4_эмоция_дыбыстары']: os.makedirs(f'{B}/{d}')
open(f'{B}/00_НҰСҚАУ.txt', 'w').write(readme)
shutil.copy('voice/lines.tsv', f'{B}/lines.tsv'); shutil.copy('voice/voice_script.md', f'{B}/сценарий_озвучки.md')
shutil.copy('voice/ударения.txt', f'{B}/ударения.txt')
for k, rs in by.items():
    shutil.copy(f'voice/clean/{NUM[k]}_{k}.txt', f'{B}/1_дауыс_бойынша/{NUM[k]}_{k}.txt')
    out = [f'{NUM[k]} · {NAME[k]} · {len(rs)} реплика', '=' * 60, '']
    for o in rs:
        d = ' · '.join(x for x in [o['dir'], '; '.join(o['inline'])] if x)
        out += [f"{o['id']}  [{o['scene']}]" + (f"  ({d})" if d else ''), sp(o['text']), '']
    open(f'{B}/2_нөмірленген/{NUM[k]}_{k}.txt', 'w').write('\n'.join(out))
for o in L:
    open(f"{B}/3_реплика_бойынша/{o['id']}_{o['key']}.txt", 'w').write(sp(o['text']) + '\n')
shutil.copy('voice/emotions.tsv', f'{B}/эмоциялар.tsv')
for e in EM:
    o = LID[e['after']]
    open(f"{B}/4_эмоция_дыбыстары/{efile(e)[:-4]}.txt", 'w').write(
        f"{e['id']} · {NAME[e['key']]}\n"
        f"Аудио: {efile(e)}\n"
        f"Не болып жатыр: {e['what']}\n"
        f"Қалай айту: {e['how']}\n"
        f"Ұзақтығы: ~{e['dur']} сек\n"
        f"Қай жерде: {o['id']} репликадан кейін ({o['who']}: «{sp(o['text'])[:70]}») · {o['scene']}\n")
# per-voice emotions also appended to 2_нөмірленген
for k in ORDER:
    es = [e for e in EM if e['key'] == k]
    if es:
        with open(f'{B}/2_нөмірленген/{NUM[k]}_{k}.txt', 'a') as f:
            f.write('\n' + '=' * 60 + '\nЭМОЦИЯ ДЫБЫСТАРЫ\n\n' + '\n'.join(f"{e['id']}  (после {e['after']}) {e['what']} — {e['how']} [~{e['dur']} с] → {efile(e)}" for e in es) + '\n')
z = f'voice/{R}.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, _, fs in os.walk(B):
        for fn in sorted(fs): p = os.path.join(root, fn); zf.write(p, os.path.relpath(p, 'voice'))
shutil.rmtree(B)
print(readme); print(z, os.path.getsize(z))
