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
