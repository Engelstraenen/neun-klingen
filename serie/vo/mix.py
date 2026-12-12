import subprocess
S='sfx/'
# (datei, start, lautstärke dB, offset_in_datei, dauer)
ev=[(S+'2396.mp3',0,-20,2,20),(S+'2405.mp3',6.2,-24,0,2.3),(S+'2405.mp3',9.5,-24,0,6),
 (S+'2299.mp3',.3,-15,0,1.1),(S+'1298.mp3',.5,-15,0,6),(S+'1491.mp3',3.05,-16,0,1.1),(S+'2569.mp3',3.55,-12,0,1.3),
 (S+'2789.mp3',4.45,-12,0,1.1),(S+'2918.mp3',5.1,-18,0,3),(S+'2596.mp3',6.3,-14,0,2.2),(S+'1714.mp3',6.5,-17,0,1.5),
 (S+'2160.mp3',7.25,-17,0,1.3),(S+'2299.mp3',7.6,-12,0,1.1),(S+'2299.mp3',8.0,-11,0,1.1),
 (S+'2160.mp3',8.3,-12,0,1.3),(S+'2795.mp3',8.4,-14,0,1.5),(S+'2299.mp3',8.85,-14,0,1.1),
 (S+'2788.mp3',9.4,-10,0,2),(S+'2776.mp3',9.42,-13,0,1.1),(S+'2761.mp3',9.5,-14,0,1.1),(S+'1506.mp3',9.55,-15,0,1.6),(S+'3093.mp3',9.38,-11,0,6),(S+'565.mp3',9.4,-10,0,4),
 (S+'2794.mp3',11.6,-15,0,1.2),(S+'1291.mp3',13.4,-17,0,2),(S+'2762.mp3',13.45,-18,0,1.1),
 (S+'1280.mp3',15.3,-16,0,4.7),(S+'1153.mp3',15.3,-24,10,4.7),(S+'565.mp3',18.3,-13,0,3.5),
 ('vo/l1_1.wav',4.0,0,0,4),('vo/l2.wav',14.2,0,0,6.3)]
inp=[];fc=[]
for i,(f,st,db,off,du) in enumerate(ev):
    inp+=['-ss',str(off),'-t',str(du),'-i',f]
    isv=f.startswith('vo/')
    chain=f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
    if not isv: chain+="lowpass=f=9000,"
    else: chain+="highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,"
    chain+=f"afade=t=out:st={max(0,du-.25):.2f}:d=0.25,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}"
    fc.append(chain+(f"[v{i}]" if isv else f"[s{i}]"))
# Drohne (prozedural)
inp+=['-f','lavfi','-t','20','-i',"aevalsrc='0.25*sin(2*PI*55*t)*(0.6+0.4*sin(2*PI*0.13*t))+0.15*sin(2*PI*82.6*t)+0.08*sin(2*PI*110.4*t)*(0.5+0.5*sin(2*PI*0.21*t))':s=48000:c=stereo"]
d=len(ev);fc.append(f"[{d}:a]lowpass=f=400,volume=-17dB,afade=t=in:d=2,afade=t=out:st=17.5:d=2.5[dr]")
sx=[f"[s{i}]" for i,e in enumerate(ev) if not e[0].startswith('vo/')]+['[dr]'];vx=[f"[v{i}]" for i,e in enumerate(ev) if e[0].startswith('vo/')]
fc.append(''.join(sx)+f"amix=inputs={len(sx)}:normalize=0:duration=longest[sfx]")
fc.append(''.join(vx)+f"amix=inputs={len(vx)}:normalize=0,volume=0dB,asplit[vo][vk]")
fc.append("[sfx][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[duck]")
# Freeze 8.45-9.38: Stille im Regen
fc.append("[duck][vo]amix=inputs=2:normalize=0,atrim=0:20,loudnorm=I=-15:TP=-1.5:LRA=11,alimiter=limit=0.85[out]")
cmd=['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(fc),'-map','[out]','-ar','48000','-c:a','pcm_s16le','vo/mix.wav']
subprocess.run(cmd,check=True);print('ok')
