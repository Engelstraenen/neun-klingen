import json,subprocess,os,numpy as np,soundfile as sf
SR=48000;L=json.load(open('vo/pilot_lines.json'))
def load(f,cache={}):
    if f in cache: return cache[f]
    o=f'vo/_cache/{os.path.basename(f)}.wav';os.makedirs('vo/_cache',exist_ok=True)
    if not os.path.exists(o): subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ar',str(SR),'-ac','2',o],check=True)
    a,_=sf.read(o,dtype='float32');cache[f]=a;return a
VFX={'h':"highpass=f=90,lowpass=f=7500,acompressor=threshold=-22dB:ratio=4,aecho=0.7:0.5:35:0.15",
 'w':"highpass=f=70,acompressor=threshold=-20dB:ratio=3,aecho=0.8:0.6:90|180:0.3|0.18,asetrate=48000*0.96,aresample=48000",
 'n':"highpass=f=70,acompressor=threshold=-20dB:ratio=3,aecho=0.8:0.6:70|140:0.18|0.1",
 'x':"highpass=f=120,acompressor=threshold=-22dB:ratio=3,aecho=0.8:0.7:110|220:0.3|0.2",
 'z':"highpass=f=90,acompressor=threshold=-22dB:ratio=3,aecho=0.7:0.5:40:0.2",
 'a':"highpass=f=60,acompressor=threshold=-22dB:ratio=3,aecho=0.8:0.7:140|280:0.35|0.22",
 'u':"highpass=f=100,lowpass=f=6500,aecho=0.8:0.7:120:0.3"}
DEF="highpass=f=80,acompressor=threshold=-20dB:ratio=3,aecho=0.6:0.4:25:0.1"
def voice(i,j,v):
    o=f'vo/pilot/P{i:03d}_{j}.wav'
    if not os.path.exists(o):
        subprocess.run(['ffmpeg','-v','error','-y','-i',f'vo/pilot/L{i:03d}_{j}.wav','-af',"silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"+VFX.get(v,DEF)+",loudnorm=I=-16:TP=-2,aresample=48000",'-ac','2',o],check=True)
    a,_=sf.read(o,dtype='float32');return a
LEAD,GAP,TAIL=.35,.3,.7
# Längen
dur=[];plan=[]
for s in L:
    t=LEAD;pl=[]
    for j,(v,txt) in enumerate(s['say']):
        a=voice(s['i'],j,v);pl.append((t,a));t+=len(a)/SR+GAP
    d=s['d'] if s['intro'] else max(s['d'],t-GAP+TAIL if s['say'] else s['d'])
    dur.append(round(d,3));plan.append(pl)
open('kf/clips/_nk_pdur.js','w').write('window.PDUR='+json.dumps(dur)+';')
T0=np.concatenate([[0],np.cumsum(dur)]);TOT=T0[-1];N=int(TOT*SR)+SR
print('Gesamt',round(TOT,1),'s')
V=np.zeros((N,2),np.float32);B=np.zeros((N,2),np.float32);Mu=np.zeros((N,2),np.float32)
def put(buf,a,t,g=1.,fi=.02,fo=.05,maxd=None):
    s0=int(t*SR);a=a if maxd is None else a[:int(maxd*SR)];a=a.copy()*g;n=len(a)
    if n<=0 or s0>=N: return
    fi=min(int(fi*SR),n//2);fo=min(int(fo*SR),n//2)
    if fi: a[:fi]*=np.linspace(0,1,fi)[:,None]
    if fo: a[-fo:]*=np.linspace(1,0,fo)[:,None]
    e=min(N,s0+n);buf[s0:e]+=a[:e-s0]
def loopseg(a,off,d):
    n=int(d*SR);idx=(np.arange(n)+int(off*SR))%len(a);return a[idx]
db=lambda x:10**(x/20)
S='sfx/'
BED={'rain':('1225',-24),'wind':('1157',-25),'windsoft':('2427',-27),'village':('375',-27),'inn':('444',-29),'night':('1789',-28),
 'steam':('2504',-30),'gears':('2504',-30),'fire':('1330',-27),'drone':('1177',-24),'rumble':('1296',-22),'heart':('494',-22),'run':('1232',-24),'steps':('1230',-26),'alarm':('603',-26)}
ONE={'whoosh':('1492',-17,[.05]),'clash':('2160',-15,[.25]),'hit':('2155',-16,[.4]),'grunt':('2174',-20,[.45]),'slashbig':('2918',-14,[.12]),
 'body':('2788',-16,[.1]),'crash':('2155',-15,[.3]),'thunder':('1278',-18,[.15]),'bell':('3109',-24,[.05,.55]),'hop':('2148',-24,[.1,.35,.6,.85]),
 'horse':('85',-20,[.2]),'dog':('1',-21,[.3,.65]),'chicken':('1772',-24,[.4]),'paper':('2653',-22,[0]),'gong':('603',-22,[0]),'chime':('2352',-24,[.2]),
 'shimmer':('2350',-22,[.05]),'stitch':('2799',-22,[.2,.4,.6,.8]),'dig':('1222',-24,[0]),'scream':('2484',-18,[0]),'boom':('565',-15,[.1]),
 'hammer':('2765',-27,[.1,.28,.46,.64,.82]),'rustle':('2430',-22,[.2]),'crow':('2427',-60,[0]),'creak':('2430',-30,[.3]),'shimmer2':('2350',-22,[0])}
for k,s in enumerate(L):
    t0,d=T0[k],dur[k]
    if s['intro']: continue
    for key in s['sfx']:
        if key in BED:
            f,g=BED[key];a=load(S+f+'.mp3');put(B,loopseg(a,t0%(len(a)/SR),d+.4),t0,db(g),.35,.4)
        elif key in ONE:
            f,g,ts=ONE[key];a=load(S+f+'.mp3')
            for u in ts: put(B,a,t0+u*d,db(g),.005,.2,maxd=min(len(a)/SR,max(.3,d*(1-u))))
    for (t,a) in plan[k]: put(V,a,t0+t,1.0,.01,.03)
# Musik
def music(f,a0,a1,off,g):
    t0,t1=T0[a0],T0[a1+1];a=load(S+f+'.mp3');put(Mu,loopseg(a,off,t1-t0),t0,db(g),2.,2.5)
music('mus677',0,7,0,-27);music('mus680',8,19,0,-23);music('mus614',21,33,0,-27);music('mus677',34,57,40,-30)
music('mus614',58,72,60,-29);music('mus680',73,90,30,-23);music('mus677',91,98,70,-27);music('mus680',99,103,60,-27)
# Intro
ii=[s['i'] for s in L if s['intro']][0];ia=load('vo/intro9.wav');put(Mu,ia,T0[ii],1.,.01,.3)
# Ducking
env=np.abs(V).max(1);w=int(.25*SR);env=np.convolve(env,np.ones(w)/w,'same');act=np.clip(env*12,0,1)
duck=1-.55*act
out=V+(B+Mu)*duck[:,None]
out=out[:int(TOT*SR)]
sf.write('vo/pilot_raw.wav',out,SR)
subprocess.run(['ffmpeg','-v','error','-y','-i','vo/pilot_raw.wav','-af','loudnorm=I=-15:TP=-1.5:LRA=12,alimiter=limit=0.89','-ar','48000','vo/pilot_mix.wav'],check=True)
json.dump({'T0':list(map(float,T0)),'intro':ii},open('vo/pilot_times.json','w'));print('ok')
