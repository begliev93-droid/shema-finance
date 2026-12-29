#!/usr/bin/env python3
"""tts_vosk.py <ролик> <папка модели> <папка вывода> [номера реплик через запятую, -v — фонемы]: каждая реплика lines.json → L00.wav…
Голос канала НУТРО 3D: vosk-tts 0.9-multi, male_0 (speaker 3), Apache-2.0. Модель: huggingface.co/drakulavich/vosk-tts-ru-0.9-multi (ONNX-копия модели alphacep)
pip install vosk-tts soundfile tokenizers==0.21.4. Ударение вручную: «+» перед гласной в третьем поле реплики."""
import sys, json, os, subprocess
from vosk_tts import Model, Synth
D, M, O = sys.argv[1:4]; ONLY = [int(x) for a in sys.argv[4:] if a != '-v' for x in a.split(',')]; os.makedirs(O, exist_ok=True); m = Model(model_path=M); s = Synth(m)
FX = 'highpass=f=70,equalizer=f=180:t=q:w=1:g=1.5,equalizer=f=3500:t=q:w=1:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120'
for i, l in enumerate(json.load(open(D + '/lines.json'))):
    if ONLY and i not in ONLY: continue
    t = l[2] if len(l) > 2 else l[0]; s.synth(t, O + '/_.wav', speaker_id=3, noise_level=.45, duration_noise_level=.3)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', O + '/_.wav', '-af', FX, f'{O}/L{i:02d}.wav'], check=True)
    if '-v' in sys.argv: print(i, ' '.join(w + '=' + m.dic.get(w.replace('+', ''), '???').strip().replace(' ', '') for w in t.lower().replace(',', '').replace('.', '').replace('!', '').replace('?', '').replace(':', '').split()))
