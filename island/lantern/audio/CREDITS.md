# Lantern Island Audio Credits

- **Calm Dusk Music (`../game-maker/audio/music_garden.mp3`)**: Reused local platform background loop from English Adventure Academy (`game-maker/audio/music_garden.mp3`), routed through a Web Audio low-pass filter and gain envelope so it warms progressively every 2 lit lanterns and ducks under spoken lines.
- **Sound Effects (`../audio/sfx/*.mp3`, `hop.wav`)**: Reused local platform foley and UI audio assets (`sea_waves.mp3`, `correct.mp3`, `try_again.mp3`, `win.mp3`, `cheer.mp3`, `chest.mp3`, `whoosh.mp3`, `hop.wav`, `step.mp3`, `tap.mp3`; see `island/planet/sfx/CREDITS.md`).
- **Voice Lines (`voices/v_*.mp3`, indexed in `manifest.json`)**: Temporary placeholder neural voice files only. Final shipping character voices will be replaced drop-in via `manifest.json` (keyed by normalized line text with `"speaker"` metadata) using Gemini or ElevenLabs with one fixed voice per character (`keeper`, `benbow`, `cook`, `captain`, `flint`, `narrator`).
