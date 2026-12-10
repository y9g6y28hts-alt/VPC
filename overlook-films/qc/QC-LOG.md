# OVERLOOK films — quality control log

Each film is rendered in full (1080×1920, 30 fps, with sound), then audited from
the actual MP4: contact sheets every 8 frames, `blackdetect` for black frames,
scene-change scores for accidental jumps, spectrogram + EBU R128 loudness for sound.

## 01 · THE CREATIVE UNIVERSE — v1 audit

| # | Area | Finding in v1 | Action for v2 |
|---|---|---|---|
| 1 | First 3 s | 0–0.83 s is 98 % black (point + line only). Elegant but slow for a feed. | Aperture opens at 0.6 s; the line arrives as a light streak with a stronger sound transient. |
| 2 | Continuity | 6.13–6.37 s: seven near-black frames between CREATE's iris and DESIGN (`blackdetect`). | DESIGN starts with the compass circle already drawn at the sphere's exact position; grid starts during the iris. |
| 3 | Typography | "DESIGN." outline draw shows broken partial glyphs on its first frames. | Outline draws faster and the fill follows sooner. |
| 4 | Composition | ELEVATE: the contour map is too faint to register on a phone. | Map ~1.6× brighter, index contours heavier. |
| 5 | Render | UNIVERSE fly-through too close: frames read as random static, the spiral is lost. | Camera stays farther and higher; arms visible; bokeh only in foreground. |
| 6 | Closing | Logo lockup small; last 2.3 s are static. | Larger wordmark, light bloom on impact, residual particles rising from the horizon. |
| 7 | Sound | Logo metal ring sustained like a bell (tonal). | Shortened ring (τ 2.2 → 1.2 s), lower level. |

---

## 02 · BEYOND DIGITAL — v1 audit

Render: `out/v1/bd_v1.mp4` · 21.33 s · 1080×1920 · 30 fps · H.264 + AAC · integrated −14.7 LUFS, LRA 3.2 LU.
`blackdetect` (d ≥ 0.1 s, pix_th 0.06): **no black segments** (the opening point/line keeps the frame alive).
Contact sheet: `qc/02_beyond-digital_v1_sheet.jpg` (every 8th frame).

| # | Criterion | Finding v1 | Action for v2 |
|---|---|---|---|
| 1 | First 3 s | Point → line → corridor flight works, but the corridor panels are dim and read as wireframes; the title lands at 2.1 s. | Brighten the panes, add depth-of-field streaks; land the title 4 frames earlier. |
| 2 | Websites | 3D page reads as a real product; the camera holds ~14 frames on the reservation block before the press (slightly static). | Shorten the hold; add a cursor-less hover state on the button before the press. |
| 3 | Systems | Bento of 8 modules on an isometric plane reads as enterprise software; packets and layer separation are legible after relighting. | — (keep) |
| 4 | Branding | Construction → hexagon → cube → guidelines board is clear and editorial; the board falls away cleanly into the cube match. | — (keep) |
| 5 | Technology | Mark → machined 4×4×4 cube match is seamless; strata split and data-wave field strong; rack focus hands off to type. | — (keep) |
| 6 | Experience | Four micro-productions read as different productions. The halftone bloom whites out the frame for ~6 frames (flash). | Cap the halftone dot radius below full coverage so it stays a pattern. |
| 7 | Close | Scan-written wordmark + landing point is precise; the tagline is fully legible for only ~0.5 s before the fade. | Move tagline earlier (done in timeline: 612). |
| 8 | Sound | Every cut and landing has a designed event; no music, no tonal melody; ratchet under the dolly-zoom and flap cascade on the tiles sync to picture. | Check the logo impact level against −14 LUFS master after v2. |

---

## 03 · WE ELEVATE BRANDS — v1 audit

Render: `out/v1/web_v1.mp4` · 22.40 s · 1080×1920 · 30 fps · H.264 + AAC · integrated −14.1 LUFS, LRA 4.0 LU.
`blackdetect` (d ≥ 0.1 s, pix_th 0.06) flags 13.07 s, 15.20 s and 19.57–20.23 s: all three are deliberate
minimal frames (the orange point alone, the particle horizon line, the logo line + point), checked frame by frame.
Contact sheet: `qc/03_we-elevate-brands_v1_sheet.jpg` (every 8th frame).

| # | Criterion | Finding v1 | Action for v2 |
|---|---|---|---|
| 1 | First 3 s | Paper, a grey word written letter by letter, the orange full stop, then the point lifts and the word gains weight. Minimal by brief; reads. | — (keep) |
| 2 | Identity | Cloud → 12-column grid snap is precise, but 128–168 is a 1.3 s static hold. | Camera keeps pushing through the hold; golden-ratio construction circles and a measured orange diameter draw over the settled system. |
| 3 | Perception — transition | Ceramic → aluminium: the background cross-fades paper → ink through a flat mid-grey plate (~8 frames). Looks like an edit, not a transformation. | Replaced by an ink-spill shader: ink floods out from behind the object with an organic moving edge and a thin lit rim (same language as the material dissolve). |
| 4 | Perception → Presence | ~10 near-black frames (9.8–10.1 s): Presence's opaque background cut in before the dive finished. | Presence background fades in only after the dive; the carousel arrives through the torus hole while the camera is still diving. |
| 5 | Evolution — first frames | The burst filled the frame with uniform points: read as TV static. | Burst redesigned as a compact radiant halo around the point (dense centre, thinning edge). |
| 6 | Overlook effect | Relief started as a flat grey slab filling the frame with shadow-acne streaks. | (fixed before v1 export) Cut-out island on black with a smooth organic footprint; camera dollies in from 21 → 9 units as the 14 sheets rise. |
| 7 | Close | Relief flattens into the horizon, point rises, wordmark climbs out, tagline set; 1.7 s hold on the full lockup. | — (keep) |
| 8 | Sound | Paper breaths, material sizzles (granular), metal and glass partials, ratcheted sheet clunks per layer, logo impact on the point. No music, no melody. | Re-render after v2 picture changes (marks unchanged). |

## v2 changes — 01 · THE CREATIVE UNIVERSE

1. Aperture at 0.47 s (was 0.80 s); BEYOND at 1.47 s, THE ORDINARY by 2.07 s.
2. CREATE → DESIGN: DESIGN opens on the complete compass circle exactly where the ink sphere was, grid already half drawn — the 7 black frames at 6.13–6.37 s are gone.
3. "DESIGN." outline draws in 8 frames and fills at +6 (was 16/+14): no broken partial glyphs.
4. ELEVATE contour map ×1.65 brighter, index contours heavier.
5. UNIVERSE camera kept farther/higher (z 7.0 → 8.8): the spiral arms stay legible behind the type.
6. Close: wordmark already spans 89 % of the frame width, so it is not enlarged; instead an orange impact ring and a horizon flare on the landing, and fine particles rising off the horizon through the hold (no static last 2 s).

## v2 changes — 02 · BEYOND DIGITAL

1. Corridor UI panes 1.7× brighter (they read as interfaces, not wireframes); title lands 4 frames earlier.
2. The camera keeps pushing in on the reservation block before the press (no hold).
3. Halftone dot radius capped at half the pitch (no white flash) and tagline moved earlier — both in the v2 build.
