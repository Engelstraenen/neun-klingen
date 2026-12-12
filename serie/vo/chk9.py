from faster_whisper import WhisperModel
import glob,subprocess,numpy as np
m=WhisperModel("small",device="cpu",compute_type="int8")
for f in sorted(glob.glob("vo/cast/k*_raw.wav")):
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    seg,_=m.transcribe(a,language="de");print(f," ".join(s.text for s in seg),flush=True)
