# Lantern Motion Arena 2 — Credits & Licences

## Local Vision AI Models & Runtime
- **MediaPipe Tasks Vision (`@mediapipe/tasks-vision` 0.10.18)** — Google LLC
  - Files: `vendor/mediapipe/vision_bundle.mjs`, `vendor/mediapipe/wasm/*`, `vendor/mediapipe/models/hand_landmarker.task`, `vendor/mediapipe/models/pose_landmarker_lite.task`, `vendor/mediapipe/models/selfie_segmenter_landscape.tflite`
  - Licence: **Apache License 2.0** (full text included in `vendor/mediapipe/LICENSE.txt`)
  - Loaded strictly locally from this game folder; zero video frames or audio are saved, logged, or uploaded.

## Audio
- All sound effects, musical fanfares, and harmonic chimes are synthesized in-browser via the Web Audio API (`js/audio.js`).

## Artwork
- Vocabulary and story artwork reuses verified platform Pixar-3D `.webp` / `.png` assets from `assets/`, `island/art/`, `unit2-g3-lessons/art/`, `unit2-forest-lessons/art/`, `unit3-g3-lessons/art/`, `unit3-g4-lessons/art/`, `unit4-g3-lessons/art/`, `unit4-g4-lessons/art/`, `foley-studio/art/`, and `unit5-work/`.
- Layered 5-place worlds, Grumble character rig, lanterns, clouds, and word stones are painted procedurally in `js/world-art.js` matching `docs/ART_STYLE.md`.
