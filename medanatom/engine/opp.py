#!/usr/bin/env python3
"""Бас бармақ қалыптары (hand.js poseP): OP — шынашақпен ұш-ұшына түйісу (бас бармақ үстінде, тырнағы көрінеді), TF — тұтқаны қысқан жұдырықта бас бармақ саусақтардың СЫРТЫНАН жабады"""
import json,numpy as np,os
from scipy.optimize import minimize
from scipy.spatial.transform import Rotation as Ro
R=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/../models/palm.json'))['rig'];A=np.array
AX=[A(r['axis']) for r in R]
def fk(i,rv,b,c):
    r=R[i];ax=AX[i];J=[A(p) for p in r['j']];tip=A(r['tip']);dd=tip-J[2];dd/=np.linalg.norm(dd);up=np.cross(dd,ax);up/=np.linalg.norm(up)
    if up[1]<0:up=-up
    P=[J[0].copy(),J[1].copy(),J[2].copy(),tip.copy(),tip-dd*.004-up*.0075];N=-up;T=dd.copy()
    for k,q in((2,Ro.from_rotvec(ax*c)),(1,Ro.from_rotvec(ax*b)),(0,Ro.from_rotvec(rv))):
        for m in range(k+1,5):P[m]=J[k]+q.apply(P[m]-J[k])
        N=q.apply(N);T=q.apply(T)
    return A(P),N,T
def seg(a,b,c,d):   # екі кесіндінің ара қашықтығы (сынама)
    s=np.linspace(0,1,7)[:,None];p=a+(b-a)*s;q=c+(d-c)*s;return np.sqrt(((p[:,None]-q[None])**2).sum(-1)).min()
def clash(P,Q,lim=.0155,skip=0):
    return sum(max(0,lim-seg(P[i],P[i+1],Q[j],Q[j+1]))**2 for i in(1,2) for j in(0,1,2))*3e5
VW=A([0,-1.,0])   # көрермен жағы (алақан)
lim=lambda b,c,B,C:4*(max(0,-b)**2+max(0,-c)**2+max(0,b-B)**2+max(0,c-C)**2)
rest=[fk(i,AX[i]*.25*(1+.12*(i-2))*.55,.25*(1+.12*(i-2))*.9,.25*(1+.12*(i-2))*.5)[0] for i in range(1,4)]
def f(x,d=0):
    P,N,_=fk(0,x[:3],x[3],x[4]);p,n,_=fk(4,x[5:8],x[8],x[9]);rl=x[5:8];off=rl-AX[4]*(rl@AX[4])
    e=((P[4]-p[4])**2).sum()*6e4+(1+N@n)*1.2+6*max(0,.70+N@VW)**2+.10*(x[:3]@x[:3])+6*max(0,np.linalg.norm(x[:3])-1.25)**2+3*max(0,.6-n@VW)**2+.8*(x[8]-.45)**2+1.5*(off@off)+lim(x[3],x[4],.9,.8)+lim(x[8],x[9],1.1,.8)+.1*(x[9]-x[8]*.6)**2+.15*(x[4]-.3)**2+.2*(x[3]-.3)**2+4*max(0,rl@AX[4]-1.0)**2+4*max(0,-(rl@AX[4]))**2
    for q in rest:e+=clash(P,q)
    e+=clash(P,p,.0155)*2   # шынашақ бас бармақтың ішінен өтпесін
    return(e,P,N,p,n)if d else e
def best(f,n,c=0):return min((minimize(f,c+np.random.default_rng(s).normal(0,.3,n),method='L-BFGS-B') for s in range(8)),key=lambda r:r.fun).x
x=best(f,10,A([-.2,.3,1.4,.3,.1,-.7,.0,-.4,.45,.25]));e,P,N,p,n=f(x,1);print('OP',np.round(x,3).tolist(),'қате',round(e,3),'мм',round(1000*np.linalg.norm(P[4]-p[4]),2),'өзек арасы мм',round(1000*min(seg(P[i],P[i+1],p[j],p[j+1]) for i in(1,2) for j in range(3)),1),'N·n',round(N@n,2),'бұрылу',round(np.linalg.norm(x[:3]),2),'шынашақ',round(np.linalg.norm(x[5:8]),2),'тырнақ көрерменге',round(-N@VW,2))
F8=[];mx=lambda a,b,k:a+(b-a)*k;fi=.85
for i in range(1,5):
    k=.25*(1+.12*(i-2));F8.append(fk(i,AX[i]*mx(k*.55,1.22,fi),mx(k*.9,1.45,fi),mx(k*.5,.75,fi))[0])
tgt=(F8[1][1]*.5+F8[1][2]*.5)
def h(x,d=0):
    P,N,_=fk(0,x[:3],x[3],x[4]);e=((P[4]-(tgt+VW*.009))[[0,2]]**2).sum()*8e3+((P[4]-(tgt+VW*.009))[1])**2*3e4+1.0*max(0,.35+N@VW)+.08*(x[:3]@x[:3])+6*max(0,np.linalg.norm(x[:3])-1.45)**2+lim(x[3],x[4],1.,1.1)
    for q in F8:e+=clash(P,q,.017)
    return(e,P,N)if d else e
y=best(h,5,A([.1,.4,1.2,.3,.5]));e,P,N=h(y,1);print('TF',np.round(y,3).tolist(),'қате',round(e,3),'тырнақ',round(-N@VW,2),'ара мм',[round(1000*min(seg(P[i],P[i+1],q[j],q[j+1]) for i in(1,2) for j in range(3)),1) for q in F8])
