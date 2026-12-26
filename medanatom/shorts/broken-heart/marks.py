# тексеру кадрларының уақыты: marks.py 1|2
import json,os,sys
L={l['id']:l for l in json.load(open(os.path.dirname(os.path.abspath(__file__))+'/timing.json'))['lines']}
w=lambda i,s,o=0:next(x['s'] for x in L[i]['words'] if x['w'].lower().startswith(s))+o
A=[0.1,L['p1']['end']-.2,w('p2','beat'),w('p2','squeezes',.4),w('p3','rings',.2),w('p3','gone',.3),w('p4','alarm',.2),w('p4','adrenaline',.2),w('p5','blood',.1),w('p5','heart',.2)]
B=[w('p6','beats'),w('p7','strange'),w('p8','top',.4),w('p8','outward',.4),w('p9','chest'),w('p10','blockage',.3),w('p11','clay',.3),w('p11','octopus',.4),w('p12','takotsubo',.5),w('p12','heart',.2)]
C=[w('p13','women',.3),L['p13']['end']-.2,w('p14','wedding',.3),w('p15','help',.1),w('p16','weeks',.6),w('p16','shape',.2),L['p17']['end']]
print(','.join(f'{x:.2f}' for x in {'1':A,'2':B,'3':C}[sys.argv[1]]))
