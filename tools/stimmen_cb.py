"""Rohstimmen mit Chatterbox Multilingual (lokal, MIT-Lizenz, Deutsch, Gefühlsregler).
Wird von tools/stimmen.py aufgerufen und läuft im venv ~/Library/Caches/chatterbox.
Aufruf: stimmen_cb.py <jobs.json>  — jobs: [{id, text, ref, exaggeration, cfg, out}]
"""
import json, sys, os
os.environ.setdefault('PYTORCH_ENABLE_MPS_FALLBACK', '1')
import torch, torchaudio
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

jobs = json.load(open(sys.argv[1]))
dev = 'mps' if torch.backends.mps.is_available() else 'cpu'
try:
    model = ChatterboxMultilingualTTS.from_pretrained(device=dev)
except Exception as e:  # manche Modellteile laufen nicht auf MPS
    print('MPS geht nicht, nehme CPU:', e); dev = 'cpu'; model = ChatterboxMultilingualTTS.from_pretrained(device=dev)
for j in jobs:
    torch.manual_seed(j.get('seed', 7))
    wav = model.generate(j['text'], language_id='de', audio_prompt_path=j['ref'], exaggeration=j['exaggeration'], cfg_weight=j['cfg'])
    torchaudio.save(j['out'], wav.cpu(), model.sr)
    print(j['id'], f"{wav.shape[-1] / model.sr:.2f} s", flush=True)
