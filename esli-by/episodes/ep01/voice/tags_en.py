# Русская эмоция -> аудио-тег (ElevenLabs v3 / HeyGen / VEED стиль: [tag] перед текстом)
T = {'без злости':'calm','без насмешки':'sincere','без сил':'exhausted','безразлично':'indifferent','буднично':'casual',
'быстрым шёпотом':'fast whisper','в отчаянии':'desperate','в ужасе':'horrified','вежливо':'polite','весело':'cheerful',
'взволнованно':'excited','взволнованным шёпотом':'excited whisper','виновато':'guilty','внимательно':'attentive',
'возмущённо':'indignant','возмущённо-весело':'playfully outraged','ворчливо':'grumpy','ворчливо-ласково':'grumbling affectionately',
'восторженно':'thrilled','восхищённо':'amazed','встревоженно':'worried','всхлипывая':'sobbing','выкручиваясь':'evasive',
'глухо':'hollow','гордо':'proud','горько':'bitter','горячо':'passionate','громко':'loud','грустно':'sad','давясь':'choking',
'добродушно':'good-natured','доверчиво':'trusting','догадываясь':'realizing','досадливо':'annoyed','дрожащим голосом':'trembling voice',
'жадно':'greedy','жуя':'chewing','задумчиво':'thoughtful','заикаясь':'stuttering','запыхавшись':'out of breath',
'затаив дыхание':'holding breath','затем заступаясь':'then protective','зло':'angry','иронично':'sarcastic','искренне':'sincere',
'испуганно':'scared','кашляя':'coughing','кокетливо':'flirty','кричит':'shouting','ласково':'tender','легкомысленно':'careless',
'лениво':'lazy','любопытно':'curious','механически':'robotic','мягко':'soft','на грани':'on the verge of breaking',
'на грани срыва':'on the verge of breaking','на камеру':'vlogger voice','нагло':'cheeky','напористо':'pushy',
'насмешливо':'mocking','не веря':'disbelieving','небрежно':'nonchalant','невинно':'innocent','недоверчиво':'skeptical',
'неловко':'awkward','нервно':'nervous','нервно смеясь':'nervous laugh','неспешно':'slow','неуверенно':'hesitant',
'обжёгшись':'burned mouth','обиженно':'resentful','озорно':'mischievous','опустошённо':'devastated','осекаясь':'stops short',
'осторожно':'cautious','от боли':'in pain','отмахиваясь':'dismissive','отчаянно':'desperate','очень тихо':'very quiet',
'ошеломлённо':'stunned','плача':'crying','по-деловому':'businesslike','по-дружески':'friendly','подозрительно':'suspicious',
'полушутя':'half-joking','потом тепло':'then warm','потрясённо':'shocked','почти с улыбкой':'slight smile','приглушённо':'muffled',
'просто':'simple','равнодушно':'indifferent','радостно':'happy','раздражённо':'irritated','разочарованно':'disappointed',
'рассеянно':'distracted','растерянно':'confused','резко':'sharp','решительно':'determined','робко':'shy','рыдая':'sobbing',
'с болью':'pained','с виной':'guilty','с восхищением':'admiring','с вызовом':'defiant','с горечью':'bitter','с жалостью':'pitying',
'с интересом':'interested','с надеждой':'hopeful','с нажимом':'insistent','с натугой':'straining','с облегчением':'relieved',
'с огромным облегчением':'hugely relieved','с подозрением':'suspicious','с последней надеждой':'last hope','с тревогой':'anxious',
'с трудом':'struggling','с улыбкой':'smiling','с упрямством':'stubborn','с ухмылкой':'smirking','с хитрецой':'sly',
'с юмором':'humorous','свысока':'condescending','сдавленно':'strained','сдерживая слёзы':'holding back tears','серьёзно':'serious',
'сквозь слёзы':'through tears','скучающе':'bored','слишком быстро':'too fast','смеясь':'laughing','смущённо':'embarrassed',
'со слезами':'tearful','со стыдом':'ashamed','спокойно':'calm','срываясь':'breaking down','строго':'stern','счастливо':'happy',
'считая':'counting','твёрдо':'firm','тепло':'warm','тихо':'quiet','тихо плача':'quietly crying','торжественно':'solemn',
'торопливо':'hurried','тревожно':'anxious','тяжело':'heavy','убеждая':'persuasive','уверенно':'confident','удивлённо':'surprised',
'умоляюще':'pleading','устало':'tired','устало-заботливо':'tired but caring','уступая':'giving in','фыркая':'scoffs',
'хрипло':'hoarse','шмыгая носом':'sniffling','шутливо':'playful','шёпотом':'whispers'}
# звук -> основной тег действия (ElevenLabs v3 non-verbal)
ACT = {'glotok':'gulps','ahk_v_ladon':'gasps','kryahtit':'grunts','ai_bryzgi':'gasps','ahh_koshelek':'gasps','shopot_schet':'whispers',
'serdce_vdoh':'inhales deeply','smeh_veter':'laughs','svist':'whistles','poperhnulsya':'coughs','kryahtit_spina':'groans',
'smeh_dobryj':'chuckles','nochnoj_vzdrog':'gasps','tolpa_ogo':'excited','smeh_edet':'laughs','vzdoh_tyazh':'sighs',
'vzdoh_odin':'exhales','vydoh_spasen':'exhales','smeh_slezy':'laughs and cries','personal_shum':'excited','morshitsya':'tsk',
'muka_kashel':'coughs','vzdoh_ustal':'sighs','rydaet':'sobs','plachet_tiho':'crying','guby_drozhat':'sniffs','zapyhalsya':'panting',
'sadis_vzdoh':'sighs','nervnyj_smeh':'nervous laugh','smeh_muka':'laughs','goryacho':'laughs','vorchit':'grumbles','shmygaet':'sniffs',
'vydoh_utra':'exhales','plachet_rukav':'sobs','hlopok_lob':'happy','ulybka_smeh':'chuckles','edet_dyhanie':'breathing','hmm_golub':'hmm'}
def tags(ru):
    out = []
    for x in ru.split(','):
        t = T[x.strip()]
        if t not in out: out.append(t)
    return ' '.join(f'[{t}]' for t in out)
