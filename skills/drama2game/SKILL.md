---
name: drama2game
description: Turn user-provided short dramas, action clips, or fight videos into offline, single-file HTML games. Use when the user wants the original opening and ending around a playable third-person 3D fight, including duels and one-versus-many encounters. Scene and character designs are optional. Extract missing references from the footage.
---

# Drama2Game

Give the viewer control of the protagonist at the start of combat. Return to the original ending only after victory. Deliver `index.html` at the root of the chosen workspace, playable locally without a server or network, strictly under 100,000,000 bytes including assets. Use English for authored text, controls, and comments unless the user requests another language. Preserve the original dialogue.

**Character quality is a delivery requirement.** Every fighter needs a finished 3D model that holds up in motion and under close inspection. Human hands must have shaped palms, thumbs, and individual fingers. Box-shaped substitutes for hands, limbs assembled from visible placeholder shapes, and loose hair or fabric frozen in place fail review. Apply the [character modeling requirements](references/characters.md) before choosing a renderer and again before delivery.

## 1. Choose the workspace

Use the path the user already specified. Otherwise ask, “Which folder should I use for this game? I can create it and its subfolders.” Resolve the answer to an absolute path, `ROOT`. Set `SKILL` to the absolute directory containing this file. Keep project files outside the reusable skill.

```sh
python3 "$SKILL/scripts/media.py" init "$ROOT"
```

This idempotently creates `source/`, `scene/`, `character/`, `enemy/`, `clips/`, and `work/`. Inspect existing files and preserve originals. The helpers use Python 3's standard library. Media processing also needs local FFmpeg with libx264 and ffprobe.

## 2. Collect the material

Prompt only for missing inputs. Give the actual paths, for example, “Place the complete video in source/. If available, put location designs in scene/, the playable character in character/, and opponents in enemy/. You can use separate folders by character. I can extract any missing designs from the video.”

- Accept existing files and explicit paths without asking for uploads or renames. Distinguish a full edit from its individual segments using duration and content. Ask which to use only if the choice is still ambiguous.
- Continue without artwork. Wait for the source if neither a readable complete video nor an equivalent set of segments is available. Set `VIDEO` to the absolute source path.

## 3. Watch, then cut and extract

1. Run `python3 "$SKILL/scripts/media.py" probe "$VIDEO"`. Watch the **entire** video with an available video viewer or video-understanding tool, including the dialogue and timing of impacts. If direct playback is unavailable, inspect ordered timestamped frame sequences covering the whole video, listen to the audio, and sample densely around transitions and fast movement. Disclose this fallback. Duration and shot detection alone cannot locate the narrative boundaries.
2. Identify a continuous confrontation with a lead-in, combat, and a resolution. Choose `A`, the first combat instant to hand to the player, and `B`, the first aftermath instant following the last exchange. Keep the setup, decisive reactions, and sound intelligible. Do not hard-code times or split into equal thirds. For multiple fights, prefer the one whose player victory leads naturally into the ending. If the footage lacks a usable setup, fight, or resolution, identify the missing beat and ask how to handle it.
3. Write a short `work/brief.md` with timecodes and rationale, who the player controls, the opponent roster, signature movements, walkable space, entry and exit poses, and missing views. Use footage for staging, light, and movement. Use supplied designs for appearance and details obscured by motion.
4. Cut three contiguous intervals on the original playback clock. Pass seconds or `HH:MM:SS.sss`. When all segments already exist, verify the boundaries and reuse matching files.

```sh
python3 "$SKILL/scripts/media.py" cut "$ROOT" "$VIDEO" "$A" "$B"
```

Inspect `clips/before.mp4`, `clips/fight.mp4`, `clips/after.mp4`, and `clips/cuts.json`. Check frames and audio on both sides of each cut, orientation, display aspect, durations, and sync. Adjust timestamps and recut if necessary. Use `--replace` only for known generated outputs that can be replaced.

5. Check coverage **per location and per character**. For each missing design, choose sharp, unobstructed frames anywhere in the full video. Prefer wide views and floor perspective for the set, full-body views, front, side, back, and distinctive poses for each actor. Use complementary frames when no single view is clean. Run only applicable commands with the selected original timestamps.

```sh
python3 "$SKILL/scripts/media.py" frames "$ROOT" "$VIDEO" scene "$WIDE" "$GROUND"
python3 "$SKILL/scripts/media.py" frames "$ROOT" "$VIDEO" character "$FRONT" "$BACK"
python3 "$SKILL/scripts/media.py" frames "$ROOT" "$VIDEO" enemy "$POSE" --id "$ACTOR_ID"
```

Inspect the actual PNGs in each category's `frames/` folder, nested under the optional ID. Names encode source time in microseconds. In group shots identify the intended person in the brief, crop a separate copy if useful, and distinguish inferred details from observed ones.

## 4. Model and inspect the fighters

Read [Character modeling and visual review](references/characters.md). For each distinct fighter, add the defining proportions, face or headgear, hands, costume layers, materials, and flexible parts to the brief. Look for extra views in the footage where the designs leave gaps, especially the player's back and the hands in motion.

Build and pose the actual game models early. Compare them with the references from several angles, including a close view of both hands. Fix missing anatomy, poor likeness, and broken deformation before polishing effects. Keep review renders in `work/`.

## 5. Build and verify the game

- Read [Gameplay and acceptance criteria](references/gameplay.md). Design the 3D scene, actors, motions, skill icons, effects, and audio for this particular footage. The middle clip guides animation and sound design. Replace its playback with live simulation where player input can change the outcome.
- Read [Runtime and packaging](references/runtime.md). Use the optional [combat simulation](assets/combat.js) and [offline packer](scripts/pack.py) where suitable. Build the renderer, choreography, controls, sound, and video flow in `work/`. For an existing project preserve its structure and integrate the same behavior.
- Verify the actual deliverable against the gameplay and character checks. Fix failures and inspect the result again. Return a link to the HTML, its measured size, controls, important assumptions, and the scope of testing. Identify any visual, browser, or device checks that were unavailable.
