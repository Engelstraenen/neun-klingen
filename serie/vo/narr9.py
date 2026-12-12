import torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(6)
m=Qwen3TTSModel.from_pretrained("/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/5ecdb67327fd37bb2e042aab12ff7391903235d3",device_map="cpu",dtype=torch.float32)
I="Reife Frauenstimme, sehr langsam, sanft und mütterlich, aber unheimlich und kalt darunter, leise, fast singend, wie eine Dämonenkönigin, die ein Märchen erzählt."
for n,t in [("k1","Neun Klingen hielten das Tor der Toten verschlossen."),("k2","Heute Nacht bricht die erste.")]:
    for v in range(2):
        w,sr=m.generate_voice_design(text=t,language="German",instruct=I);sf.write(f"vo/cast/{n}_{v}_raw.wav",w[0],sr);print(n,v,len(w[0])/sr,flush=True)
for v in range(3):
    w,sr=m.generate_voice_design(text="Neun Klingen.",language="German",instruct="Tiefe, raue, rauchige Männerstimme, eiskalt, geflüstert, gedämpft durch eine Maske.");sf.write(f"vo/cast/k3_{v}_raw.wav",w[0],sr);print("k3",v,len(w[0])/sr,flush=True)
