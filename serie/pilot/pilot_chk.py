import json,re
from faster_whisper import WhisperModel
import subprocess,numpy as np
def ld(f): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f,"-ar","16000","-ac","1","-f","f32le","-"],capture_output=True).stdout,np.float32)
m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
L=json.load(open("vo/pilot_lines.json"));n=lambda s:re.sub(r'[^a-zäöüß ]','',s.lower().replace('-',' ')).split()
bad=[]
for s in L:
  for j,(v,t) in enumerate(s["say"]):
    seg,_=m.transcribe(ld(f"vo/pilot/L{s['i']:03d}_{j}.wav"),language="de");h=" ".join(x.text for x in seg)
    a,b=n(t),n(h);common=len(set(a)&set(b))/max(1,len(set(a)))
    if common<.75: bad.append((s['i'],j,round(common,2),t,h))
for x in bad: print(x)
print("BAD",len(bad))
