Drop UE5 compressed studio clips here (via tools/ue5-lantern-studio/compress_for_web.ps1):
  - ue5_lantern_bay_loop.mp4      (10s seamless 16:9 looping backdrop for Lantern Floor)
  - ue5_vs_clash.mp4              (2.5s 1v1 duel clash stinger)
  - ue5_victory_lanterns.mp4      (3.0s duel/champion victory lantern burst)
season2/floor.html auto-detects and plays these at 60fps whenever present, and falls back smoothly to its live canvas floating lanterns when absent.
