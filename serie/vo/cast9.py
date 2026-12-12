import torch,soundfile as sf
from qwen_tts import Qwen3TTSModel
torch.set_num_threads(4)
m=Qwen3TTSModel.from_pretrained("/root/.cache/huggingface/hub/models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign/snapshots/5ecdb67327fd37bb2e042aab12ff7391903235d3",device_map="cpu",dtype=torch.float32)
L=[("hero","Neun Leben. Neun Klingen. Und jeder Zug nimmt mir ein Gesicht.","Tiefe, raue, rauchige Männerstimme, um die dreißig, eiskalt und ruhig, spricht leise und knapp wie ein Schwertkämpfer, gefährliche Ruhe, leicht gedämpft durch eine Maske."),
("ghost","Verbrenn meine Knochen, Shen Ye. Ich will endlich vergessen dürfen.","Junge Frauenstimme, hell, zart und schwebend, traurig und flehend, flüsternd wie ein Geist aus einem chinesischen Märchen, weich gehaucht."),
("yan","Halt die Glocke ruhig, Junge! Wenn die Toten aus dem Takt kommen, hüpfen sie dir an die Kehle.","Älterer Mann um die sechzig, brummige, heisere, warme Stimme, leicht angetrunken, raues Lachen, polternd wie ein alter Kung-Fu-Meister."),
("ning","Eine Erinnerung für eine Laterne, Liebling. Das Gesicht deiner Mutter? Oh, das kaufe ich gern.","Frauenstimme um die dreißig, samtig, spöttisch und verführerisch, schnell und verspielt, mit einem kurzen hellen Lachen, wie eine listige Fuchsdämonin."),
("mother","Komm unter meine Zweige, mein Kind. Ich trage das Gesicht, das du vergessen hast.","Reife Frauenstimme, sehr langsam, sanft und mütterlich, aber unheimlich und kalt darunter, leise, fast singend, wie eine uralte Baumdämonin."),
("bai","Der Faden ist gerissen, Bruder. Jetzt hörst du endlich deine eigene Stimme.","Männerstimme um die dreißig, glatt, kühl und höflich, elegant und gefährlich leise, leicht spöttisch, wie ein Rivale im Anime.")]
for n,t,i in L:
    w,sr=m.generate_voice_design(text=t,language="German",instruct=i);sf.write(f"vo/cast/c9_{n}_raw.wav",w[0],sr);print(n,len(w[0])/sr,flush=True)
