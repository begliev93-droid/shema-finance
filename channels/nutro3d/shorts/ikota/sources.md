# Почему мы икаем — источники
Русская версия ролика medanatom/shorts/hiccup (сценарий автора, 27 реплик).
- Механизм, диафрагма и голосовые связки, ~35 мс; версия про отрыжку у младенцев: Howes 2012 https://pmc.ncbi.nlm.nih.gov/articles/PMC3504071
- Гипотеза про головастика (не доказана): Straus et al. 2003, BioEssays 25:182 https://dc2.philarchive.org/rec/STRAPH
- Икота до рождения: Whitehead et al. 2019 https://pmc.ncbi.nlm.nih.gov/articles/PMC6907098
- Домашние способы, CO2, 2 суток — к врачу: MSD Manual https://www.msdmanuals.com/professional/gastrointestinal-disorders/symptoms-of-gastrointestinal-disorders/hiccups
- Чарльз Осборн, 68 лет (1922–1990): https://www.guinnessworldrecords.com/news/2023/7/extreme-measures-person-with-68-year-attack-of-hiccups-took-to-try-and-stop-them-754877
- Голос: vosk-tts 0.9-multi, male_0 (Apache 2.0), engine/tts_vosk.py.
- Модели: BodyParts3D CC BY 4.0; головастик, предок, младенец — свои (engine/build_hiccup.py).
- Сборка моделей: mkdir -p models out/swallow; python3 engine/build_{models,throat,ear,hiccup}.py
Смягчено против исходного текста: головастик — «одна из научных версий»; «кнопка сброса» → «может разорвать круг».
