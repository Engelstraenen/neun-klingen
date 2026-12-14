import torch,soundfile as sf,json,os,time
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
NEW=[("k","Halt! Wer da? Niemand betritt mein Dorf nach Einbruch der Dunkelheit.","Kräftiger Mann um die vierzig, laute, strenge, bellende Kommandostimme eines Milizhauptmanns, misstrauisch und barsch."),
("s","Schönes Stück Arbeit. So etwas macht heute keiner mehr.","Kräftiger älterer Handwerker um die fünfzig, tiefe, warme, brummige Stimme, langsam und bedächtig, ein Schmied mit rauem Hals."),
("i","Noch einen Krug, Meister? Der Wein geht aufs Haus, die Zimmer nicht.","Rundlicher Mann um die fünfzig, freundliche, schmierige, etwas hohe Stimme eines geschäftstüchtigen Wirts, lacht leicht."),
("a","Jeder Zug macht ihn leichter. Wenn er leer ist, gehört die Klinge uns.","Alter Mann um die siebzig, sehr ruhig, tief und hallend, kalt und feierlich, flüsternd wie ein unheimlicher Abt in einem Tempel aus Messing."),
("u","Komm herein, mein Junge, es regnet. Das Essen wird kalt.","Junge Mutter um die dreißig, warme, liebevolle, helle Stimme, lächelnd und zärtlich, ruft ihr Kind ins Haus.")]
B="/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-"
if not all(os.path.exists(f"vo/cast/p_{n}_raw.wav") for n,_,_ in NEW):
    m=Qwen3TTSModel.from_pretrained(B+"VoiceDesign/snapshots/5ecdb67327fd37bb2e042aab12ff7391903235d3",device_map="cpu",dtype=torch.float32)
    for n,t,i in NEW:
        w,sr=m.generate_voice_design(text=t,language="German",instruct=i);sf.write(f"vo/cast/p_{n}_raw.wav",w[0],sr);print("design",n,flush=True)
    del m
REF={"h":("c9_hero","Neun Leben. Neun Klingen. Und jeder Zug nimmt mir ein Gesicht."),
"x":("c9_ghost","Verbrenn meine Knochen, Shen Ye. Ich will endlich vergessen dürfen."),
"m":("c9_yan","Halt die Glocke ruhig, Junge! Wenn die Toten aus dem Takt kommen, hüpfen sie dir an die Kehle."),
"w":("c9_mother","Komm unter meine Zweige, mein Kind. Ich trage das Gesicht, das du vergessen hast."),
"n":("c9_mother","Komm unter meine Zweige, mein Kind. Ich trage das Gesicht, das du vergessen hast."),
"z":("c9_bai","Der Faden ist gerissen, Bruder. Jetzt hörst du endlich deine eigene Stimme.")}
for n,t,_ in NEW: REF[n]=("p_"+n,t)
m=Qwen3TTSModel.from_pretrained(B+"Base/snapshots/fd4b254389122332181a7c3db7f27e918eec64e3",device_map="cpu",dtype=torch.float32)
P={}
L=json.load(open("vo/pilot_lines.json"))
for s in L:
    for j,(v,t) in enumerate(s["say"]):
        f=f"vo/pilot/L{s['i']:03d}_{j}.wav"
        if os.path.exists(f): continue
        if v not in P: P[v]=m.create_voice_clone_prompt(ref_audio=f"vo/cast/{REF[v][0]}_raw.wav",ref_text=REF[v][1])
        t0=time.time();w,sr=m.generate_voice_clone(text=t,language="German",voice_clone_prompt=P[v]);sf.write(f,w[0],sr);print(f,v,round(len(w[0])/sr,1),round(time.time()-t0),flush=True)
print("ALLDONE")
