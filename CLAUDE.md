# shema-finance — канал «Схема» (RU): финансовая грамотность, мошенничество, психология денег, документальные истории афер
- Библия стиля: docs/style-bible.md (копия скилла .claude/skills/fin-doc/SKILL.md — обновлять оба).
- Движок: video/ (Remotion 4, 1920×1080, 30 fps). lib/: Camera, Cards, Episode (ShotDef), Puppet, fx, i18n (tr), soundtrack, theme, util. Перенесён из канала «Ертөстік», сказочные персонажи/декорации не взяты — делаем свои (офисы, банки, города).
- tools/: align.py / align_episode.py (паузы RMS −38 дБ, DP → sentences.ts), build_timeline.py, sync_video.sh, stills.sh, master.sh (−14 LUFS).
- Музыка: docs/music-safe-list.md (только Pixabay без Content ID).
- Длина: 20 мин (~3000 слов), язык RU, один голос-диктор (ИИ).
- Пайплайн: 1 анализ ✅ (без статистики конкурента — ссылки не было) → 2 идеи (ep01 тема от автора) → 3 сценарий ✅ ep01 (episodes/ep01-piramidy: script.md, voice/narrator.txt — генерится из script.md, строки без «>»/«##») → 4 озвучка ✅ ep01 (21:15, выравнивание tools/align_narrator.py → src/sentences.ts) → 5 Remotion ✅ (v2: персонажи, 13 локаций sets2, наезды scr) → 6 рендер ✅ video/out/ep01_v2.mp4 (не в git) → 7 превью ✅ → 8 упаковка ✅ (youtube.txt) → 9 второй язык. | ep02 «Служба безопасности банка»: сценарий ✅, озвучка ✅ (17:37, 130 реплик, src/ep02/sentences.ts), далее анимация.
