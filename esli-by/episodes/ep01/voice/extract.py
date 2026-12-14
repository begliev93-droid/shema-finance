import re, json, sys
SP={'АРТЁМ':'artyom','ДЭН':'den','ИГОРЬ':'igor','НАТАША':'natasha','СОНЯ':'sonya','НИКОЛАЙ':'nikolai','КАТЯ':'katya','БАБА ВАЛЯ':'valya','ТИМУР':'timur','ВАДИК':'vadik','АБРАМОВА':'abramova','СЕМЁНОВ':'semenov','ЛИЗА':'liza','МАЛЬЧИШКА':'boy','ГОЛОС ОПЕРАТОРА':'operator','ДИКТОР':'narrator'}
out=[];scene='';n=0
for ln in open('script.md'):
    m=re.match(r'^##+ (СЦЕНА[^\n]*|ЭПИЛОГ|СЦЕНА ПОСЛЕ ТИТРОВ[^\n]*)',ln)
    if m: scene=m.group(1).strip(); continue
    m=re.match(r'^\*\*([А-ЯЁ ]+):?\*\*\s*(\*\(([^)]*)\)\*)?\s*:?\s*(.*)$',ln.strip())
    if not m or m.group(1) not in SP: continue
    who=m.group(1); d=m.group(3) or ''; t=m.group(4)
    notes=re.findall(r'\*\(([^)]*)\)\*',t)
    t=re.sub(r'\s*\*\([^)]*\)\*\s*',' ',t).strip()
    t=re.sub(r'…\s+…','… ',t)
    t=re.sub(r'\s+:\s+',' ',t)
    n+=1
    key=SP[who]+('_vo' if who=='АРТЁМ' and 'голос за кадром' in d else '')
    out.append(dict(id=f'{n:03d}',scene=scene,who=who,key=key,dir=d,inline=notes,text=t))
json.dump(out,open('voice/lines.json','w'),ensure_ascii=False,indent=1)
print(n); from collections import Counter; print(Counter(o['who'] for o in out))
print(sum(len(o['text'].split()) for o in out),'words')
