# Medanatom — 3D Shorts (EN, 1080×1920, 30 fps)

`@medanatom` арнасы. «Схема» арнасынан бөлек жоба, тек осы репода тұр.

## Талдау (2026-12-26, ашық деректер; ұстап қалу % тек Studio-да)
| Кезең | Видео | Медиана қаралым | Лайк/қаралым |
|---|---|---|---|
| 4–20 қараша | 19 | 54 | 1,7% |
| 23 қараша – 2 желтоқсан | 15 | 246 | 3,7% |
| 4–7 желтоқсан | 6 | 175 | 6,0% |
| 11–17 желтоқсан | 7 | 1307 | 0,95% |
| 20–24 желтоқсан | 5 | 29 | 2,4% |

- Барлығы қозғалмайтын ИИ сурет + субтитр, 140–180 с; қаралған видеолардың көбінде алғашқы 5–10 с бір кадр тұрады.
- `_GbcdxS8J54` (саусақ) басы ~5 с қара дерлік экран.
- Құлдырау себебі дәлелденбеген. Болжам: 11–17 желтоқсанда кең аудиторияға көрсетілген, лайк үлесі түскен.

## Жаңа формат ережесі
1. 1-секундта қозғалыс + көрерменге тапсырма (қатысу). 2. Ұзақтығы КЕМІНДЕ 1:30 (иесінің талабы, 2026-12-30), бос сөзсіз — жаңа фактімен толтыру; ең көбі 3 мин. 3. 3–5 с сайын жаңа ракурс. 4. Соңы басына жалғасады. 5. Денсаулыққа қатысты ескерту экранда.

## Жасау
```
npm i && python3 engine/build_models.py
python3 engine/voice.py shorts/<slug> <kokoro_dir>     # script.json -> voice.wav, timing.json (Kokoro-82M ONNX, Apache-2.0)
engine/sheet.sh <slug> 0,5,10                          # кадр тексеру
python3 shorts/<slug>/sound.py                         # дыбыс (синтез, Content ID жоқ)
node engine/render.mjs <slug> --workers 4              # video.mp4
../tools/master.sh raw.mov final.mp4                   # -14 LUFS
```
Модель: BodyParts3D (CC BY 4.0). Сипаттамада атрибуция МІНДЕТТІ (youtube.txt-те бар). Өкпенің сыртқы пішіні бронх ағашынан есептелген.

## Келесі идеялар (бәрі адам денесінде көрінеді, арнада жоқ)
1. What happens inside your body when you skip sleep for 24 hours?
2. What happens inside your body when you eat a ghost pepper?
3. What happens inside your chest when you panic?
4. What happens inside your body when you stand up too fast?
5. Why does your heart skip a beat?
