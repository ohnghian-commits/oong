# Zuri & the Wiggle Pals

An original 82-second, 1080p/24fps 3D cartoon: four wordless gags and a dance finale.
It borrows the *idea* of a "funny baby and animal moments" compilation; the characters, outfits, sets, gags, music and sound effects are all new.

The laughter is a real recording: ["Toddler laughing (2 Years old)"](https://freesound.org/s/660407/) by datari on Freesound, released as CC0 (public domain), so no credit is required.

| File | What it is |
|---|---|
| `dist/wiggle-pals.mp4` | The finished video |
| `dist/thumbnail.jpg` | YouTube thumbnail |
| `dist/youtube.md` | Title, description, chapters, tags, upload settings |

## Change it

Needs Node, Python 3 with numpy, ffmpeg and Playwright's Chromium.

```
npm install
npm run build && node src/render.cjs still 13.8 43.5   # preview moments -> build/still-*.jpg
npm run render                                         # full video -> dist/
node src/render.cjs thumb 48.1                         # thumbnail
```

- `src/cast.js`: characters, colours and clothes
- `src/scenes.js`: gags, timing and cameras
- `src/sets.js`: rooms and props
- `src/audio.py`: music, giggles and effects

The render reuses frames already in `build/frames`, so delete that folder after changing any visuals.
