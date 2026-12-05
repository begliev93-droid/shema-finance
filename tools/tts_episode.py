#!/usr/bin/env python3
"""Қазақша ИИ-озвучка (Piper, ISSAI KazakhTTS): әр реплика жеке синтезделеді, үзілістермен біріктіріледі.
Уақыт нақты белгілі болғандықтан, sentences.ts пен env.json тікелей жазылады (align керек емес).
usage: tts_episode.py <episode_dir> <video_src_dir> <video_public_dir> --piper BIN --model ONNX [--speaker 0] [--speed 1.12]
"""
import sys, os, re, json, wave, argparse, subprocess, tempfile
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('ep'); ap.add_argument('vsrc'); ap.add_argument('vpub')
ap.add_argument('--piper', required=True); ap.add_argument('--model', required=True)
ap.add_argument('--speaker', type=int, default=0); ap.add_argument('--speed', type=float, default=1.12)
ap.add_argument('--gap', type=float, default=0.55); ap.add_argument('--chgap', type=float, default=1.4)
a = ap.parse_args(); FPS = 30

t = open(f'{a.ep}/script.md', encoding='utf-8').read().split('\n')
i0 = next(k for k, l in enumerate(t) if l.startswith('## '))
lines, cur = [], None
for l in t[i0:]:
    s = l.strip()
    if s.startswith('## '): cur = s[3:].strip(); continue
    if not s or s.startswith('>'): continue
    lines.append({'text': s, 'chapter': cur}); cur = None

tmp = tempfile.mkdtemp(); SR = None; chunks = []; out = []; pos = 0.0
lead = np.zeros(int(22050 * 0.4), np.int16)
for k, x in enumerate(lines):
    # дыбыстау үшін: «» және — белгілері пауза ретінде қалады, [?] сияқты белгілер алынады
    say = re.sub(r'\[[^\]]*\]', '', x['text']).strip()
    wf = f'{tmp}/{k:03d}.wav'
    subprocess.run([a.piper, '-m', a.model, '-s', str(a.speaker), '--length-scale', str(a.speed), '--sentence-silence', '0.35', '-f', wf], input=say.encode(), check=True, capture_output=True)
    w = wave.open(wf); SR = w.getframerate(); d = np.frombuffer(w.readframes(w.getnframes()), np.int16)
    # басы/соңындағы тыныштықты кесу
    nz = np.where(np.abs(d) > 300)[0]; d = d[max(0, nz[0] - 200):nz[-1] + 400] if len(nz) else d
    if k == 0: chunks.append(np.zeros(int(SR * 0.4), np.int16)); pos = 0.4
    if k > 0:
        g = a.gap + (a.chgap if x['chapter'] else 0); chunks.append(np.zeros(int(SR * g), np.int16)); pos += g
    st = pos; chunks.append(d); pos += len(d) / SR
    out.append({'id': f'{k+1:03d}', 'voice': 'narrator', 'start': round(st, 3), 'end': round(pos, 3), 'chapter': x['chapter'], 'text': x['text']})
    print(f'\r{k+1}/{len(lines)}', end='', flush=True)
chunks.append(np.zeros(int(SR * 1.0), np.int16)); pos += 1.0
audio = np.concatenate(chunks)
os.makedirs(f'{a.ep}/audio', exist_ok=True)
raw = f'{a.ep}/audio/voice_raw.wav'
w = wave.open(raw, 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(audio.tobytes()); w.close()
# громкость: loudnorm I=-16, TP=-1.5 (библия стиля); ұзындық өзгермейді
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-ac', '1', f'{a.ep}/audio/voice.wav'], check=True)
os.remove(raw)
os.makedirs(a.vpub, exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{a.ep}/audio/voice.wav', '-b:a', '192k', f'{a.vpub}/voice.mp3'], check=True)

TOTAL = pos
body = '// автогенерация tools/tts_episode.py (Piper ИИ-дауыс) — не править руками\n'
body += f'export const FPS = {FPS};\nexport const TOTAL_SEC = {TOTAL:.3f};\nexport const TOTAL_FRAMES = {int(np.ceil(TOTAL * FPS))};\n'
body += "export type Sentence = {id: string; voice: string; start: number; end: number; chapter?: string | null; text: string};\n"
body += 'export const sentences: Sentence[] = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n'
os.makedirs(f'{a.ep}/src', exist_ok=True)
for p in (f'{a.ep}/src/sentences.ts', f'{a.vsrc}/sentences.ts'): open(p, 'w', encoding='utf-8').write(body)
json.dump(out, open(f'{a.ep}/audio/segments.json', 'w'), ensure_ascii=False, indent=1)
# огибающая для губ / дакинга музыки (как sync_video.sh)
w = wave.open(f'{a.ep}/audio/voice.wav'); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
h = sr // FPS; n = len(x) // h; r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)); r = r / np.percentile(r[r > 0.01], 95)
json.dump([round(float(min(1, v)), 2) for v in r], open(f'{a.vsrc}/env.json', 'w'))
print(f'\nреплик {len(out)}, длительность {TOTAL/60:.2f} мин, голос speaker={a.speaker}, speed={a.speed}')
