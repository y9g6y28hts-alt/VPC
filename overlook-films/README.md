# OVERLOOK — films

Three vertical brand films for OVERLOOK, built as code: every frame is rendered
deterministically from React, Three.js and GLSL, and every sound is synthesised
from the same timeline the picture uses. No music, no stock footage, no templates.

| Film | Composition | Length | Scenes |
|---|---|---|---|
| 01 · THE CREATIVE UNIVERSE | `CreativeUniverse` / `CreativeUniverseReels` | 22.0 s · 660 f | 15 |
| 02 · BEYOND DIGITAL | `BeyondDigital` / `BeyondDigitalReels` | 21.3 s · 640 f | 7 |
| 03 · WE ELEVATE BRANDS | `WeElevateBrands` / `WeElevateBrandsReels` | 22.4 s · 672 f | 7 |

All films are 1080 × 1920, 30 fps, H.264 (yuv420p, BT.709) with 48 kHz AAC sound
mastered to −14 LUFS integrated / −1 dBTP.

## Delivered files

```
delivery/
  01_overlook_the-creative-universe.mp4         master
  01_overlook_the-creative-universe_reels.mp4   Instagram Reels
  02_overlook_beyond-digital.mp4
  02_overlook_beyond-digital_reels.mp4
  03_overlook_we-elevate-brands.mp4
  03_overlook_we-elevate-brands_reels.mp4
```

- **Master**: rendered by Remotion with x264 (preset slow, CRF 16).
- **Reels**: the `*Reels` composition, with the HUD and the CONCEPT labels moved inside
  Instagram's safe area (clear of the top bar, the caption and the side buttons). It is
  re-encoded with FFmpeg: H.264 High@4.2, 16 Mbps VBV-capped, AAC 48 kHz 256 kb/s, `+faststart`.

## Architecture

```
src/
  Root.tsx              compositions (master + Reels variant of each film)
  lib/
    ease.ts             frame-pure easing, keyframes, seeded RNG (replaces GSAP: see below)
    ThreeLayer.tsx      imperative Three.js scene rendered synchronously per frame
    GLLayer.tsx         full-screen WebGL2 fragment-shader layer
    glsl.ts             shared GLSL (noise, fbm, rotation, sat)
    type.tsx            kinetic type primitives (Rise, Decode)
    masks.tsx           slit / iris / clip-path transitions
    Hud.tsx, Finish.tsx editorial HUD, film grain, vignette, directional blur
    fonts.ts            local variable fonts (no network at render time)
  films/<film>/
    timeline.json       the single source of timing: marks (frame numbers) and scene list
    Film.tsx            sequences with overlaps: every cut is a designed transition
    scenes/*.tsx        one component per scene
  plates/Plates.tsx     procedural photographic plates (sea, dunes, plaster, stone)
sound/
  engine.py             numpy DSP: impacts, sub hits, metal partials, glass, whooshes,
                        granular, risers, reverse swells, paper, clicks, drones, reverb, limiter
  films/<film>.py       the sound design of each film, placed on the picture's marks
  render.py             renders a film's WAV and normalises it with FFmpeg loudnorm (EBU R128)
scripts/
  stills.mjs            contact sheets of chosen frames for review
  plates.mjs            renders the plates in public/plates
qc/                     quality-control log, v1 contact sheets
public/                 fonts (+ OFL licences), plates, rendered WAVs
```

**Sync.** Picture and sound read the same `timeline.json`. A change to a mark
moves the animation and its sound together. `python3 sound/render.py <cu|bd|web>`
rebuilds the WAV after a timing change.

**Determinism.** Nothing runs on wall-clock time. Each layer computes its state from
the frame number, so any frame can be rendered in any order on any machine.
- Three.js scenes are rendered synchronously inside the frame, and WebGL runs on
  SwiftShader/ANGLE, so no GPU is needed.
- GSAP was evaluated but not used: its timeline is driven by a clock, while Remotion
  needs pure functions of the frame. The eases it would have given (power, expo,
  back, sine) are reimplemented in `lib/ease.ts` as frame-pure functions.

## Techniques by film

**01 · THE CREATIVE UNIVERSE**
- One continuous shader for the first five seconds: the horizon opens like an
  aperture onto liquid silver silk, with height-field typography and a light sweep.
- The image is re-screened as halftone dots that swell into white paper.
- A liquid chrome blob resolves into a sphere, which becomes an ink iris.
- A compass construction drawing.
- Five brushed-aluminium slabs rise into a monolith, then the altimeter climb with a
  topographic GLSL map.
- A slit-scan transition into a glass sphere that refracts the type.
- A 64,000-particle galaxy with depth of field, then a kinetic-type velocity montage.
- The galaxy collapses into the horizon line of the logo.

**02 · BEYOND DIGITAL**
- Flight through a corridor of interface panes with a light streak.
- A concept website as a 3D object: scroll, sections, and a push into its button.
- The button morphs into an enterprise operations platform built module by module,
  with live links, packets and layers.
- An identity system constructed in front of the camera (compass → hexagon →
  isometric mark → guidelines board).
- A machined 4×4×4 cube with dolly zoom, strata split and a data field.
- Four micro-productions joined by liquid, tile, morph and halftone transitions.
- The scan-written wordmark.

**03 · WE ELEVATE BRANDS**
- A word on an empty page gains weight as the point lifts.
- A cloud of identity elements snaps to a 12-column grid, with golden-ratio construction.
- The ring becomes a breathing torus that dissolves from ceramic to brushed aluminium
  to optical glass (noise-field dissolve shader with lit edges), while ink spills
  through the frame.
- The camera dives through the glass into a carousel of touchpoints for one concept brand.
- 20,000 particles morph through seven states, ending on "more."
- A paper relief model is built in 14 sheets under raking light, and the point lands
  on the summit.
- The relief compresses into the horizon of the mark: OVERLOOK — WE ELEVATE BRANDS.

## Honesty rules applied

- **No invented clients.** Every website, platform, brand and app in the films is
  labelled on screen as a concept, for example "CONCEPT · DEMONSTRATIVE WEBSITE — NOT A
  CLIENT PROJECT", "CONCEPT BRAND N°04 — TOUCHPOINTS FOR ILLUSTRATION" or "ILLUSTRATIVE DATA".
- **No samples, no music.** Every sound is synthesised in `sound/engine.py`; there are
  no third-party audio files, melodies or tonal beds.
- **Reference video.** The attached reference was analysed for rhythm, transition
  grammar and typographic behaviour. Its scenes were not copied: the films use
  OVERLOOK's own system (horizon line + signal-orange point, everything rises).

## Assets and licences

- **Fonts:** Instrument Sans (variable), Instrument Serif, Geist Mono. All are under the
  SIL Open Font License; the licences are in `public/fonts/licenses/`.
- **Plates:** `public/plates/*.jpg` are procedural renders made by this project
  (`node scripts/plates.mjs`).
- **Sound:** `public/audio/*.wav` are generated by `sound/render.py`.
- **Remotion licence:** Remotion is free for individuals and companies of up to 3
  people; larger companies need a company licence (see remotion.dev/license).

## Reproduce

```bash
npm install
python3 -m pip install numpy           # sound engine (numpy only)
python3 sound/render.py cu             # or bd / web
npx remotion render CreativeUniverse out/cu.mp4 --crf=16
npx remotion studio                    # interactive preview
node scripts/stills.mjs WeElevateBrands 0,120,240 0.5 sheet   # review contact sheet
```

The renderer uses the Chromium headless shell configured in `remotion.config.ts`. To use
another browser, set `REMOTION_BROWSER`.
