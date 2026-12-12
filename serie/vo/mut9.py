import torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(2)
m=Qwen3TTSModel.from_pretrained("/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/5ecdb67327fd37bb2e042aab12ff7391903235d3",device_map="cpu",dtype=torch.float32)
for i in range(3):
    w,sr=m.generate_voice_design(text="Mutter …?",language="German",instruct="Tiefe, raue Männerstimme um die dreißig, plötzlich ganz leise und gebrochen, fast ein Flüstern, verzweifelt und traurig, als würde er gerade etwas Wertvolles für immer verlieren, Stimme zittert.");sf.write(f"vo/cast/mut_{i}_raw.wav",w[0],sr);print(i,len(w[0])/sr,flush=True)
