# Lantern Island restart, step 1: the pupil character (Gemini picture → Tripo 3D)

Goal: one beautiful, animated pupil character. When it's ready, Claude builds the 2-minute "walk on the beach" test around it, and you judge only the feel.

---

## Part A: the style picture (Gemini, image generation)

Make this first. Every later model copies this look.

**Prompt 1: style sheet** (paste into Gemini):

> A game concept art style sheet for a cosy children's adventure game called "Lantern Island". Painterly low-poly 3D style, soft and warm like the game Sky: Children of the Light, with simple rounded shapes, no detailed textures, and the beauty coming from light and colour. Golden hour: a low sun, warm peach and gold sky, a teal sea, cream sand, sage-green grass, and soft violet-blue shadows. Show on one sheet: a small round island with a giant old tree with wide branches and glowing amber paper lanterns hanging in it, a wooden pier, a campfire, a few palm trees and rounded rocks. Calm, magical, safe, inviting. No text, no logos.

Make 4–6 versions. Keep the **one you love most**, and save it as `style-sheet.png`.

**Prompt 2: the kid, for Tripo** (paste into Gemini together with your chosen style sheet):

> Using exactly the art style of the attached picture, draw one 8-year-old child character for the same game, full body, standing straight in an A-pose (arms slightly down and away from the body, legs slightly apart, feet flat), facing the camera. Friendly, cute, slightly big head (about 1/4 of the height), big kind eyes, simple rounded low-poly shapes, soft warm lighting. Simple clothes: a plain T-shirt, shorts, sneakers, and a short scarf around the neck. Empty hands, nothing held. Plain light-grey background, no shadow on the ground, no text. The whole body visible, nothing cut off.

Then ask Gemini, in the same chat: **"Now the same character from the side, and from the back, same pose, same background."** That gives you 3 pictures: front, side and back.

Rules for a good picture:
- **A-pose, empty hands, plain background.** Tripo then makes clean arms and a good skeleton.
- **No big hair blowing around** and **no long scarf ends.** They break when the character moves.
- One child only. Make a girl later, from the same style sheet.

---

## Part B: Tripo settings

1. **Create → Image to 3D → Multi-view.** Upload front, side and back. If multi-view isn't available, use the front picture only.
2. Settings:
   - **Model:** the newest Tripo version (3.x or P1).
   - **Smart Low Poly: ON**, and aim for about 10,000–20,000 faces.
   - **Texture: ON** (HD), **PBR: OFF**. We want soft painted colour, not shiny metal.
3. **Check the model before going on:** hands (5 blobs are fine, no melted fingers), face (eyes clear), feet flat, no holes. If it looks wrong, **generate again**. Don't fix a bad one.
4. **Rig → Auto Rig → Biped (humanoid).**
5. **Animate:** pick these presets, one at a time: **Idle, Walk, Run, Jump, Wave, Cheer** (or the closest names Tripo offers).
6. **Export each animation as GLB** with **"Include Rigged Model"** ON. Name the files:
   - `kid_idle.glb`
   - `kid_walk.glb`
   - `kid_run.glb`
   - `kid_jump.glb`
   - `kid_wave.glb`
   - `kid_cheer.glb`
7. Size check: each file should be **under about 3 MB**. If it's bigger, lower the face count and export again.

## Part C: where to put the files

Put all 6 GLB files, plus `style-sheet.png` and the 3 kid pictures, in this folder:

`C:\Users\maysa\Desktop\DV\island\lantern\models\kid\`

Then tell Claude "kid is ready". Claude will:
- check the model and animations,
- build a small test beach with the camera, smooth movement, footsteps and sand dust,
- send you a link to play on your phone.

Gemini does **not** touch this test.
