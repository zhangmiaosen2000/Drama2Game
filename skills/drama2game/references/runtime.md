# Shared runtime and packaging

## What to reuse

[combat.js](../assets/combat.js) is plain JavaScript with no dependencies. It exposes `globalThis.DramaCombat`. It handles timing, actions, movement, spacing, damage, AI, victory, defeat, and revival. It has no models, renderer, camera, styles, input listeners, audio, or video flow. Build those for the actual production. For different terrain, proportions, or mechanics, adapt a copy under `work/`. Keep the skill itself independent of the current project.

### Simulation contract

```js
const fight = new DramaCombat({
  level: 1,                    // 0 easy, 1 normal, 2 hard
  leader: roster.hasLeader,    // boolean
  minions: roster.extraCount,  // excludes the leader
  onEvent: handleEvent
});
```

Omit the options for a normal duel. For a group without a leader, set `leader: false` and specify at least one minion. Use `random` to inject a seeded random function for tests. The default arena is a circle of radius 8.45, with standing height about 2 units. For other footprints supply `constrain(x,z,actor)` returning a valid `{x,z}` on the walkable surface. It also clamps predicted aim points. Use `fight.place(actor,x,z)` to match the film's opening positions. Apply ground elevation in the renderer.

- World up is +Y. At zero yaw forward is -Z. Each frame pass normalized world-space motion through `fight.input.x` and `fight.input.z`. If the camera yaw is `a` and stick right/up are `r,u`, use `x = r*cos(a) + u*sin(a)`, `z = r*sin(a) - u*cos(a)`. Update before pressing K.
- On a new press call `fight.press('j'|'k'|'l'|'i')` with one lowercase key. Set `fight.input.hold` while L is down. Do not fire another press on each frame. Rapid taps queue the next stages. On input reset zero the axes, clear hold and `fight.hero.queue`, and release pointer captures.
- During battle call `fight.advance(deltaSeconds)` once per visible frame. It divides elapsed time into simulation steps of at most 1/120 s. On pause or tab hide stop advancing and reset the timestamp before resuming. `clock` tracks unpaused seconds, `time` incorporates slow motion. `setLevel(0|1|2)` changes difficulty.
- Render `fight.actors`. Roles are `player`, `leader`, and `minion`. Access `hero`, nullable `leader`, `enemies`, and nullable `target` for focus. Each actor exposes `id, role, x, y, z, yaw, vx, vz, hp, maxHp, cd, guard, down, lean, action`. Use `lean` from 0 to about 1 for the fall. `guard` is remaining protection in seconds. Finish the fall of a zero-HP actor before hiding or settling the body.
- A non-null action exposes `key, stage, time, hitAt, duration, target, aim, dir, hit`. Basic stages run from **1 to 4**. Use `time / hitAt` before contact and `(time - hitAt) / (duration - hitAt)` for recovery. Chain matching poses on the next beat. Preserve the actor's actual `y` for the jump. `hit` means the release frame passed, even on a miss.
- `onEvent({type, actor, target, action, damage, clock})` is synchronous. Use `start` for preparation, `release` for attack effects, and `hit` for confirmed damage and impact audio. On hit the actor is the attacker and the target is the victim. Cancel the victim's pending cues. Other events are `ko`, `rise`, `lost`, `won`, and `revive`. Only use fields relevant to the event. Multiple hits may result from one area release. A single KO need not end the fight.
- When `fight.result` becomes `'won'` or `'lost'`, clear input. Keep advancing briefly for the fall and recovery of the attacker. `fight.endTime` is real time since the decision. At roughly 1.3 s leave the simulation loop. On defeat freeze the last frame and show the two local choices. `fight.revive()` resumes the same instance. Rebind input if it cached the old input object. For Retry instantiate a fresh encounter at the selected level and clear stale timers, listeners, and effects. Only victory advances to the second load and ending.

### Offline bundle

Write `work/page.html` with inline CSS, the actual video, canvas and HUD elements, and one literal `<!--D2G-->` marker after the UI, before `</body>`. Write the integration in `work/game.js`. The packer inserts the asset map, optional combat script, and listed classic scripts at the marker in order. Use this command for a page with procedural assets and the shared simulation.

```sh
python3 "$SKILL/scripts/pack.py" "$ROOT" --combat --script work/game.js
```

All input paths to the packer are relative to `ROOT`. Repeat `--asset name=work/path` for the actual optimized textures, models, sound files, and other selected resources. Repeat `--script` for local dependencies in load order. Use `--page` for a different template. If adapting the combat code, use `--script work/combat.js` before the integration script and omit `--combat`. Bundle module imports into a classic script before packaging. Keep any required dependency notices.

The packer provides `globalThis.D2G_ASSETS.before` and `.after` as data URLs for the two videos. Other entries use the specified name. Set sources at runtime, for example `video.src = D2G_ASSETS.before`. Do not set a local file path in the template. Use self-contained models without separate texture paths. Keep libraries, decoders, fonts, images and audio local and embedded. Do not fetch from a CDN. Only explicitly listed project sources and the two story clips belong in the output.

The packer reports raw and base64 sizes and writes `ROOT/index.html` only below the byte limit. It checks common static dependencies but cannot prove that arbitrary JavaScript makes no external requests. Recheck offline. If oversized, inspect the largest contributions, remove unused assets, compress maps and audio, or recut at a sensible `--crf` and `--max-edge` without altering the boundaries. Base64 adds about one third. Use `--replace` for known generated outputs on subsequent builds. Never overwrite an unrelated page or original upload.
