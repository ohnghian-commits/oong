# The Baabalan: The Head That Flew in the Night

An 8:54 folklore documentary with Malay narration and English subtitles, based on the work of Emmanuel Francis Tendahal.

| File | What it is |
|---|---|
| `The_Baabalan_1080p.mp4` | The film. English subtitles are burned in; a Malay track can be switched on |
| `PRODUCTION_BOOK.md` | Every scene: narration, timestamps, AI video prompt, camera, sound, on-screen text |
| `baabalan.en.srt`, `baabalan.ms.srt` | Subtitle files for YouTube |
| `src/` | The pipeline. Edit `script.py`, then rebuild |

## Rebuild

`WORK` is a scratch folder holding `img/`, `vo/`, `stills/` and `seg/`. Put the three supplied stills in `WORK/img` as `user1.jpg` (flying fox), `user2.jpg` (paddy hut) and `user3.jpg` (water village). `FONTDIR` points at `node_modules/@fontsource` with the woff2 fonts converted to TTF, next to the `world-atlas` npm package.

`make_vo.py WORK/vo` → `timeline.py WORK .` → `sound.py WORK` → `gen_images.py WORK/img` → `depth.py WORK` → `render.py WORK segment <ids>` → `assemble.sh WORK .` → `book.py WORK PRODUCTION_BOOK.md`

## Credits and licences

- Narration voice: Microsoft `ms-MY-OsmanNeural`, through the unofficial `edge-tts` client. Check the terms before commercial use.
- Scene images: RealVisXL V5.0 Lightning (OpenRAIL++). Depth: Depth Anything V2 Small (Apache 2.0).
- Map: Natural Earth (public domain). Fonts: Cinzel, Cormorant Garamond, Source Sans 3 (OFL).
- Music and sound effects: synthesized in `src/sound.py`, no samples.
