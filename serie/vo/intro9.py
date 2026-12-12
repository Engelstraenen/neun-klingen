import subprocess
S='sfx/';C='vo/cast/'
MV="highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=10:release=200,aecho=0.8:0.6:70|140:0.22|0.12,volume=2dB"
HV="highpass=f=90,lowpass=f=7000,acompressor=threshold=-22dB:ratio=4,aecho=0.7:0.5:35:0.18,volume=3dB"
ev=[(S+'mus676.mp3',0,-9,0,26.8,'m',''),(S+'mus676.mp3',26.2,-9,93.6,4.6,'m',''),
 (S+'2396.mp3',0,-27,0,30,'s',''),(S+'1298.mp3',1.13,-17,0,5,'s',''),(S+'2918.mp3',3.0,-21,0,2.2,'s',''),(S+'1491.mp3',4.2,-22,0,1.1,'s',''),
 (S+'2569.mp3',5.38,-20,0,1.2,'s',''),(S+'2160.mp3',6.55,-21,0,1.3,'s',''),(S+'2761.mp3',8.53,-16,0,1.1,'s',''),(S+'1506.mp3',8.62,-22,0,1.6,'s',''),
 (S+'2918.mp3',9.2,-23,0,2.0,'s',''),(S+'1491.mp3',11.1,-22,0,1.1,'s',''),(S+'2160.mp3',14.85,-20,0,1.3,'s',''),(S+'2788.mp3',15.29,-16,0,1.9,'s',''),(S+'2789.mp3',15.6,-22,0,1.1,'s',''),
 (S+'2788.mp3',17.26,-16,0,1.9,'s',''),(S+'3093.mp3',17.76,-16,0,5,'s',''),(S+'2596.mp3',22.6,-17,0,3,'s',''),(S+'565.mp3',23.62,-15,0,4,'s',''),(S+'2795.mp3',24.72,-17,0,1.5,'s','')]
for b in [20.28,20.62,20.96,21.3,21.51,21.92,22.33,22.74,23.0]: ev.append((S+'2762.mp3',b-.02,-23,0,1.1,'s',''))
ev+= [(C+'k1_1_raw.wav',0.1,0,0,4,'v',MV),(C+'k2_1_raw.wav',19.85,0,0,3.1,'v',MV),(C+'k3_0_raw.wav',25.45,0,0,2,'v',HV),(C+'mut_1_raw.wav',24.22,-1,0,1.3,'v',HV.replace('volume=3dB','volume=2dB')+',aecho=0.8:0.7:120:0.25')]
inp=[];fc=[];lab={'m':[],'s':[],'v':[]}
for i,(f,st,db,off,du,k,fx) in enumerate(ev):
    inp+=['-ss',str(off),'-t',str(du),'-i',f]
    ch=f"[{i}:a]aformat=sample_rates=48000:channel_layouts=stereo,"+("lowpass=f=9000," if k=='s' else "")+(fx+"," if fx else "")+f"afade=t=in:d=0.03,afade=t=out:st={max(0,du-.4):.2f}:d=0.4,volume={db}dB,adelay={int(st*1000)}|{int(st*1000)}[{k}{i}]"
    fc.append(ch);lab[k].append(f"[{k}{i}]")
fc.append(''.join(lab['m'])+f"amix=inputs={len(lab['m'])}:normalize=0[mu]")
fc.append(''.join(lab['s'])+f"amix=inputs={len(lab['s'])}:normalize=0[sx]")
fc.append(''.join(lab['v'])+f"amix=inputs={len(lab['v'])}:normalize=0,apad=whole_dur=30,asplit[vo][vk]")
fc.append("[mu][sx]amix=inputs=2:normalize=0[bed];[bed][vk]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=350[duck];[duck][vo]amix=inputs=2:normalize=0,atrim=0:30,afade=t=out:st=28.4:d=1.6,loudnorm=I=-15:TP=-1.5:LRA=11,alimiter=limit=0.85[out]")
subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(fc),'-map','[out]','-ar','48000','vo/intro9.wav'],check=True);print('ok')
