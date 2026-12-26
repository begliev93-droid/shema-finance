#!/usr/bin/env python3
"""Жүрек соғу кестесі (сурет пен дыбысқа ортақ) -> timing.json beats"""
import json,os
D=os.path.dirname(os.path.abspath(__file__));T=json.load(open(D+'/timing.json'));L={l['id']:l for l in T['lines']};s=lambda i:L[i]['start']
K=[(0,58),(s('p2'),58),(s('p3'),62),(s('p4'),74),(s('p5'),96),(s('p6'),118),(L['p6']['end'],126),(s('p7')+1,84),(s('p8'),100),(s('p10'),92),(s('p11'),76),(s('p13'),70),(s('p16'),66),(s('p17'),56),(200,56)]
def bpm(t):
    for (a,x),(b,y) in zip(K,K[1:]):
        if a<=t<b:return x+(y-x)*(t-a)/(b-a)
B=[];t=.15;gone=L['p3']['words'][-1]['s']
while t<T['duration']:
    if not(gone-.1<t<gone+1.0):B.append(round(t,3))
    t+=60/bpm(t)
T['beats']=B;json.dump(T,open(D+'/timing.json','w'),indent=1);print(len(B),'соғыс');[print(l['id'],l['start'],l['end']) for l in T['lines']]
