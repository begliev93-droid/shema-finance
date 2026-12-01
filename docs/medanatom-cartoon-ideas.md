# medanatom — 3D-мультсериал «Body Control» (рабочее): 10 идей

Аудитория: взрослые, студенты-медики, врачи и любопытные. Рассказчик — **Мозг-оператор** в центре управления (src/toon/Brain.tsx: BrainPoster, BrainSheet).
Герой серии — орган по теме (src/toon/Organs.tsx). Руки и ноги у органов — по ситуации.
Правило фактов: механизм, патогенез и клиника по учебникам и первоисточникам. Если доказательства неоднозначны, говорим об этом в кадре («hypothesis», «evidence is mixed»).
Формула названия канала: «What happens inside your … when …?» + «| Body Control».
Каждая серия даёт 3–5 вертикальных Shorts в формате канала «The secret … #shorts».

| # | Название | Крючок | Механизм (что показываем) | Доказательная база |
|---|---|---|---|---|
| 1 ⭐ | What happens inside your body when you eat a whole cake? | Сахар в крови растёт, а клетки голодают, пока не придёт хранитель ключей | β-клетка: GLUT2 → глюкокиназа → ↑ATP → закрытие K_ATP → Ca²⁺ → экзоцитоз инсулина (2 фазы); инсулин → GLUT4 в мышцах и жире; гликоген в печени; избыток → липогенез | Guyton & Hall; Ashcroft & Rorsman (K_ATP) |
| 2 ⭐ | What happens inside your liver when you drink alcohol? | Печень ставит всё на паузу ради одной молекулы | ADH → ацетальдегид → ALDH2 → ацетат; ↑NADH/NAD⁺ → ↓β-окисление → стеатоз уже после нескольких дней запоя; индукция CYP2E1; «покраснение» при ALDH2*2 | Cederbaum 2012 Clin Liver Dis; Edenberg 2007 Alcohol Res Health |
| 3 ⭐ | What happens inside your heart when an artery closes? | Обратный отсчёт: 20 минут до первых погибших клеток | Разрыв бляшки → тромбоциты → тромб; ишемия → ↓ATP → анаэробный гликолиз → лактат; необратимость с ~20–40 мин, волна некроза от эндокарда к эпикарду за 3–6 ч; тропонин; «time is muscle» | Reimer & Jennings 1977 Circulation; 4th Universal Definition of MI (2018) |
| 4 | What happens inside your face when you get Botox? (ваш топ-Short) | Мозг отправляет приказ, а посыльные застряли у двери | BoNT-A расщепляет SNAP-25 → ацетилхолин не выходит → мышца не сокращается; эффект ~3–4 мес. за счёт прорастания новых терминалей | Blasi et al. 1993 Nature; de Paiva et al. 1999 PNAS |
| 5 | What happens inside your body when you get a fever? | Мозг сам поднимает температуру — нарочно | PAMPs → IL-1β/IL-6/TNF → COX-2 в OVLT/гипоталамусе → PGE₂ → EP3 → ↑ установочная точка → озноб, вазоконстрикция; почему работают НПВП и парацетамол | Dinarello 2004 J Endotoxin Res; Guyton & Hall |
| 6 | What happens inside your body when a bee stings you? | Одна капля яда — и вся охрана тела поднимается против самого тела | Сенсибилизация IgE → сшивка FcεRI → дегрануляция тучных клеток (гистамин, триптаза, лейкотриены) → вазодилатация, проницаемость, бронхоспазм; адреналин: α1/β1/β2 | WAO Anaphylaxis Guidance 2020 (Cardona et al.) |
| 7 | What happens inside your stomach when you take ibuprofen every day? | Таблетка от боли отключает щит желудка | Блок COX-1 → ↓PGE₂/PGI₂ → ↓слизь и бикарбонаты, ↓кровоток слизистой → эрозии и язвы; роль H. pylori и ИПП | Wallace 2008 Physiol Rev |
| 8 | The «useless» organ that reboots your gut (Appendix) | Его вырезают миллионами, а он прятал запасной набор бактерий | GALT; гипотеза «убежища биоплёнок» для восстановления флоры после диареи | Bollinger et al. 2007 J Theor Biol — **гипотеза, данные неоднозначны** (так и говорим) |
| 9 | What really happens inside your eyes when you cut an onion? | Лук ведёт химическую войну — и у него есть специальный фермент | Аллииназа → сульфеновые кислоты → фермент LFS → syn-пропантиал-S-оксид → рецепторы роговицы (TRPA1) → слёзы | Imai et al. 2002 Nature |
| 10 | What happens inside your brain when you stay awake for 24 hours? (сценарий med02 уже есть) | Мозг перестаёт себя мыть | Аденозин; локальный сон; миндалина +60%; глимфатический клиренс; +~5% β-амилоида после одной ночи | Xie 2013 Science; Shokri-Kojori 2018 PNAS; Yoo 2007 Curr Biol |

## Почему ⭐
1. Сахар — второй по просмотрам Short канала (954); у поджелудочной есть готовый образ «хранитель ключей»; тема массовая.
2. Алкоголь — огромный поисковый спрос; механизм чёткий и доказанный; сильная драма для Печени.
3. Инфаркт — максимальное напряжение (таймер), «time is muscle» важно медикам; длинное видео на эту тему уже есть, но у него 2 просмотра — мультик даст второй шанс.
