# Почему от удара локтем бьёт током — источники
Своя тема канала (в medanatom её нет), 21 реплика.
- Нерв за медиальным надмыщелком, мизинец и половина безымянного: https://my.clevelandclinic.org/health/diseases/21997-cubital-tunnel-syndrome , https://assh.org/handcare/blog/what-is-the-funny-bone
- Сгибание натягивает нерв, телефон и сон с согнутой рукой: https://orthoinfo.aaos.org/en/diseases--conditions/ulnar-nerve-entrapment-at-the-elbow-cubital-tunnel-syndrome/
- Когда к врачу: https://www.hss.edu/health-library/conditions-and-treatments/cubital-tunnel-syndrome
- «Мозг решает, что это пальцы» — общее знание о проекции ощущений, отдельный источник не искали.
- Голос: vosk-tts 0.9-multi, male_0 (Apache 2.0), engine/tts_vosk.py.
- Модели: BodyParts3D CC BY 4.0; локтевого нерва в атласе нет, он построен по ориентирам (engine/build_elbow.py). Кожа у локтя подтянута к костям, плечо и рукав достроены.
- Сборка моделей: pip install rtree; python3 engine/build_{models,elbow}.py
