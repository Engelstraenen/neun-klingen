#!/bin/bash
# rendert den Piloten in 4 parallelen Teilen + Intro, mischt Ton dazu
cd $(dirname $0); sh mkpilot.sh
read IS IE FT <<<$(python3 -c "
import json;t=json.load(open('../vo/pilot_times.json'));T=t['T0'];i=t['intro']
print(round(T[i]*24),round(T[i+1]*24),round(T[-1]*24))")
Q=$(( (FT-IE)/3 ))
P=("0 $IS" "$IE $((IE+Q))" "$((IE+Q)) $((IE+2*Q))" "$((IE+2*Q)) $FT")
for p in "${P[@]}"; do LAND=1 node render.js pilot mp4 $p > out/log_$(echo $p|tr ' ' _).txt 2>&1 & done; wait
cd out; rm -f plist.txt
echo "file 'pilot_0_$IS.mp4'" >> plist.txt; echo "file 'intro_v.mp4'" >> plist.txt
for p in "${P[@]:1}"; do echo "file 'pilot_$(echo $p|tr ' ' _).mp4'" >> plist.txt; done
ffmpeg -v error -y -f concat -safe 0 -i plist.txt -an -c copy pilot_video.mp4
ffmpeg -v error -y -i pilot_video.mp4 -i ../../vo/pilot_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart NeunKlingen-S1E1-Pilot.mp4
ls -la NeunKlingen-S1E1-Pilot.mp4; grep -h "err" log_*.txt | sort | uniq -c | head
