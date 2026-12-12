# PROJEKT-MASTERFILE – ANIME · NEUN KLINGEN
Gilt zusätzlich zur globalen Masterfile (~/.claude/CLAUDE.md).

## 1. Ziel und Endprodukt
Dark-China-Gothic-Anime (Genre-Vorbild: Phantom Blade Zero, Lore aus chinesischen Geister-/Wuxia-Klassikern). Stufe 1: fünf animierte Stilproben im Code (Canvas 2D) zur Stilwahl.

## 2. Regeln
- Eigenständiges Projekt: Ordner `~/Documents/ANIME - NEUN KLINGEN`, Code auf GitHub (Engelstraenen/neun-klingen, Pages aus `site/`). Nichts aus Dropbox (Eugen 07.12.2026). Die alte Dropbox-Serienbibel „NEUN KLINGEN“ (01.11.) wird NICHT verwendet.
- Keine Nachbildung von Phantom Blade Zero (Figuren, Namen, Look), nur Genre. Lore nur aus gemeinfreien Quellen.
- Animationen bewegen sich immer (keine Standbilder), jede Szene 12 s Schleife mit mehreren Einstellungen.

## 4. Werkzeuge (installiert 07.12.2026)
| Name | wofür |
|---|---|
| Blender 5.2 (/Applications) | 3D, Grease Pencil 2D-Animation, Toon-Shading |
| Krita 5.3 | Frame-by-Frame-Zeichentrick, Hintergründe |
| Pencil2D 0.7 | einfacher 2D-Zeichentrick |
| HyperFrames CLI | Motion-Graphics/Titel |
| Skills (Library, nur hier an) | blender-* (animation, cameras, lighting, materials, modeling, rendering, export, pro-workflow, web-pipeline, text-to-blender), motion-foundations/patterns/advanced, remotion-video-creation, manim-video, shader-gradient, webgpu-threejs-tsl, threejs-textures |
| OpenToonz, Synfig | von Homebrew gesperrt (Gatekeeper), nicht installiert |

## 7. Befehle
- Ansehen lokal: `open site/index.html` bzw. Server `python3 -m http.server 4471 -d site`
- Vorschau-MP4: `python3 tools/render.py [1-5] --fps 30 --w 1280 --h 720` → `vorschau/`
- Pages: gh-pages als ein Commit aus `main:site` (commit-tree, siehe globale Masterfile)

## 9. Entschieden
- 12.12.2026 (Eugen): Serienstil = Clip „Blut & Tusche“ (Kungfupunk: Sumi-e-Tusche, Schwarz/Papierweiß/Blutrot, Canvas-2D-Pinsel-Engine in `serie/`). Name „9 Klingen“ / 九剑 NEUN KLINGEN. Geschichte strikt nach LORE.md. Alles sehr detailliert und hochwertig, jede Figur. Seite `site/serie/`.
- 08.12.2026 abends (Eugen: „sieht um einiges geiler aus“): Farben = echte Panelfarben (k-Means 26 Farben in Lab, Sättigung ×1,3, Laternenlicht-Ebenen) per `tools/vektor.py --tw 1600`, ersetzt die reine Paletten-Abbildung (zu grau). Shader: Tiefenschärfe, Mondlicht kühl in Schatten, warme Spitzen, Leuchten (Bloom). Panels laden schrittweise. Musik im Code komponiert (`tools/musik.py`, Noten in Python) und mit Soundfont GeneralUser GS gespielt (Koto, Shakuhachi, Taiko, Streicher, Chor, Hörner, Pauken, Aufnahmen von Regen/Wind/Donner), venv `~/Library/Caches/anime-audio`. `tools/ton.py` mischt Musik + Atmo + Synthese-SFX + Stimmen.
- 08.12.2026 (Eugen): Alles selbst im Code machen: Bild, Bewegung, Effekte, Ton, Musik, Stimmen. Farben NUR aus den Paletten der Figurenblätter in `referenz/` (Ryu #0D0D10 #1F2328 #3A3F44 #6B6F74 #A89B8B #B24A4A, Maskenkrieger/Mei #161616 #2A2A2E #6B6D72 #DBD2C8 #7A1F24 #7B7F86), in `tools/vektor.py` fest eingebaut, keine erfundenen Farbwelten. Ton mit dem vorhandenen Ton-Tool `~/.claude/skills/onetake/scripts/sfx_palette.py` (ein Raum) + eigene Materialien in `tools/ton.py` (Zeiten aus `window.__events()` im Film) → `site/pilot/ton.m4a`, −16 LUFS. Stimmen lokal mit Piper (deutsche Stimmen, `~/Library/Caches/piper`), Figur im Code geformt: `tools/stimmen.py`. Einzelteile bewegen sich über Teile-Masken `svg/pXX-t.svg` (Figur atmet, Saum/Haar weht, Banner flattern; Figurenzonen `FIG` in vektor.py).
- 08.12.2026 (Eugen): Vektor-Weg. Gemalte Panels werden per `tools/vektor.py` (OpenCV, Tonstufen + Rot als geglättete SVG-Pfade) zu reiner Vektor-Tusche; Seite `site/pilot-vektor/` (keine Pixelbilder, Bewegung aus `site/pilot/pilot.js`). Ersetzt das reine Canvas-Malen (sah „total scheiße“ aus).
- 08.12.2026 (Eugen, nach Vergleich Bild- vs. Code-Fassung): „Nur Code“. Pilot wird ohne KI-Bilder weitergebaut: `site/pilot-code/` (painter.js malt alle Panels im Canvas, Farbe + Tiefenkarte; Bewegung/Effekte aus `site/pilot/pilot.js`). Stil: Tusche-Silhouetten mit Streiflicht (Mond oben rechts), Gesichter im Hutschatten, Haar/Stoff als wehende Bänder, ferne Berge weich. Bild-Fassung `site/pilot/` bleibt nur als Vergleich.
- 07.12.2026 (Eugen): Format = Motion Comic / Hybrid wie Storyboard `referenz/hybrid-pilot.png`: Panels als erzeugte Standbilder (Look der Figurenblätter in `referenz/`), im Code bewegt sich alles. Held heißt Ryu. Seite `site/pilot/`.
- 07.12.2026 (Eugen, ersetzt den Punkt zu erzeugten Bildern): Alles im Code, keine KI-Bilder. Anime-Look per three.js: Toon-Shading + Konturen + VRM-Figuren (VRoid Studio), mit Regen, Licht, Nebel, Funken. Look-Test `site/anime3d/`.
- 07.12.2026 (Eugen): Hauptstil = semi-realistischer Donghua-Look wie Phantom Blade Zero (stilisierter Realismus, entsättigt, filmisch). Action-Höhepunkte kippen in den Tusche-Modus (Tuschmalerei, Rot nur Blut). Code-Silhouetten reichen dafür nicht: Realismus kommt aus erzeugten Bildern/Videos, der Tusche-Modus als Shader im Code darüber.
- 07.12.2026: Projekt angelegt, Arbeitstitel NEUN KLINGEN (Ordnername), Held Shen Ye, 5 Stile: Tusche, Schattenspiel, Blutnoir, Talisman, Geisterlaterne.

## 10. Ablage
Code: dieser Ordner + GitHub. Vorschau-Videos: `vorschau/` (nicht in Git).
