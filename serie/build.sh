#!/bin/sh
# Baut die Clip-Bündel aus den Quellteilen (Reihenfolge ist wichtig: spätere Teile überschreiben frühere).
cd "$(dirname "$0")/clips"
B="_tools.js _mix_main.js _mix_fx.js _enemy.js _sb_story.js _sb_main.js"
cat $B _sb_frames.js _nk_chars.js _nk_intro.js > nkintro.js
cat $B _nk_chars.js _nk_intro.js _sb_frames.js _nk_sb.js _nk_sb2.js _nk_sb3.js > sb.js
cat $B _sb_frames.js _nk_chars.js _nk_test.js > nktest.js
cat _tools.js _mix_main.js _mix_fx.js _enemy.js > mix.js   # Clip „Blut & Tusche“ (9:16)
