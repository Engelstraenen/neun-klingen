cd $(dirname $0)/clips && cat _tools.js _mix_main.js _mix_fx.js _enemy.js _sb_story.js _sb_main.js _nk_chars.js _nk_intro.js _sb_frames.js _nk_sb.js _nk_sb2.js _nk_sb3.js _nk_world.js _nk_pilot.js _nk_pscenes.js _nk_pdur.js _nk_pshots.js > pilot.js
echo 'console.log("TOTAL "+shotTimes()+" N "+PS.length);console.log("MIDS "+SHT.map(s=>(s.t0+s.d*.6).toFixed(1)).join(","))' >> pilot.js
