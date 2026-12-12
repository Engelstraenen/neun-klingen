# NEUN KLINGEN · 九剑

Dark-China-Gothic-Anime. Fünf Animationsstile, komplett im Code gezeichnet (Canvas 2D, keine Bilder, keine Bibliotheken) – echte, laufende Zeichentrick-Szenen, keine Standbilder.

**Ansehen:** https://engelstraenen.github.io/neun-klingen/ · Taste `1`–`5` wechselt den Stil, Leertaste pausiert, `?stil=3` öffnet direkt einen Stil.

| # | Stil | Technik |
|---|---|---|
| 1 | 水墨 Tuschefluss | Tuschmalerei, on twos (12 B/s), Linien-Boil, Pinselstriche |
| 2 | 皮影 Schattenspiel | Gelenkpuppen an Stäben, Lampenflackern, Salto, Zerfall |
| 3 | 血墨 Blutnoir | Cel-Anime, Smear-Frames, Speedlines, Impact-Frames |
| 4 | 符纸 Talisman | Scherenschnitt-Stop-Motion on threes (8 B/s), Papierbrand |
| 5 | 灯火 Geisterlaterne | Painterly, flüssig, Parallaxe, Seil-Physik für 9 Fuchsschwänze |

Lore: [LORE.md](LORE.md) (Recherche der erfolgreichsten chinesischen Geister-/Wuxia-Werke, Welt, Figuren, Pilot).

## Aufbau
- `site/js/core.js` – Figuren-Rig mit Posen-Keyframes, Laufzyklus, Verlet-Seile, Pinsel, Linien-Boil, Kamera
- `site/js/s1…s5-*.js` – je Stil eine Szene (12 s Schleife, mehrere Einstellungen)
- `tools/render.py` – rendert alle Stile headless als MP4: `python3 tools/render.py 1 2 3 --fps 30 --w 1920 --h 1080`

Lore-Quellen sind gemeinfreie Klassiker (Liaozhai Zhiyi, Reise nach Westen, Fengshen Yanyi, Legende der Weißen Schlange, Volksglaube). Figuren, Namen und Code sind eigene Schöpfungen.

## Serie „九剑 NEUN KLINGEN“ im Stil „Blut & Tusche“ (Stand 12.12.2026)
**Serienbibel und Storyboard:** https://engelstraenen.github.io/neun-klingen/serie/
Dort finden sich das Intro (30 s), die Welt, acht Figuren mit Bild und Stimmprobe, der Folgenaufbau und das Storyboard für 3 Staffeln × 10 Folgen mit 62 Schlüsselbildern.

- `serie/` – Quellcode: Tusche-Pinsel-Engine im Canvas 2D (`lib16.js` für 16:9, `lib.js` für 9:16), Figuren nach LORE.md (`clips/_nk_chars.js`), Intro (`clips/_nk_intro.js`), Storyboard (`clips/_sb_*.js`, `clips/_nk_sb.js`).
- Bauen: `serie/build.sh`. Rendern mit Playwright und ffmpeg:
  - Video: `LAND=1 node serie/render.js nkintro mp4 0 720`
  - Standbilder: `LAND=1 node serie/render.js sb stills 0,1,2`
- Stimmen: `serie/vo/*.py` mit Qwen3-TTS VoiceDesign auf der CPU. Die Prüfung läuft mit faster-whisper, der Ton wird mit ffmpeg gemischt (Ducking, −15 LUFS).
- Schriften: siehe `serie/fonts/LIESMICH.md`. Videos liegen nicht im Git, nur das Intro auf der Seite.
