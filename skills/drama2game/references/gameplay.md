# From footage to gameplay

## Match this production

Use the brief and frames to identify relative height, silhouette, costume layers, distinguishing colors, landmarks, ground material, light direction, camera height, and how each actor moves. Stage the first playable frame around the last readable setup shot. End the victory animation in a composition that cuts naturally to the aftermath.

- **Space.** Build a navigable 3D set with depth, perspective, contact shadows, and occlusion. Derive scale, obstacles, spawn points, and walkable limits from the footage. A distant backdrop can use a panorama. Nearby features visible from several angles need volume. Adapt boundaries to narrow, irregular, or multi-level spaces.
- **Characters.** Follow the [character modeling requirements](characters.md) for every fighter. Preserve each actor's identity through the handoff from film to gameplay. Check the player's back and the opponent's front at the closest encounter distance. Keep the intended camera framing while fixing model defects.
- **Style.** For each important actor map visible anticipation, direction, travel, contact, recovery, and environmental response to the four action slots. Infer missing moves from that actor's abilities, body mechanics, and surroundings. Share timing and collision logic where useful, but author each side's poses and sound signature. A grounded production may convey force through weight, terrain, and debris. Extraordinary abilities should inherit the source's visual and acoustic rules. Avoid default costumes, architecture, props, effects, and music from unrelated examples.
- **Camera.** Use a damped third-person follow camera, slightly over the shoulder at close range. Start with the standing player about one third of the visible height in normal exchanges. Match relative sizes from the film and keep model scale fixed. Project feet, heads, and action extremes into a safe rectangle clear of the HUD. Anticipate dashes and leaps, limit angular and dolly speeds, avoid flips at crossings, look up for high attacks, and fade intervening scenery. For groups prioritize the active target, leader, and immediate threats. Indicate off-screen threats without zooming out to accommodate every distant extra.

## Video flow

1. Start with the original opening and its audio. Use inline video and real `ended` events. If audible autoplay fails, provide a visible sound control and unlock audio on a gesture. If muted playback also fails, show a play button. Allow skipping the opening and pausing or muting video and gameplay.
2. Preload and warm up during the opening. Show a source-matched loading screen for two visible seconds, then fade into play. Keep controls inactive until ready. If preparation takes longer, show progress or an actionable error. Preserve the source display aspect across video and gameplay, accounting for rotation and portrait footage.
3. On victory, briefly finish the action, fade to dark, show the second two-second loading screen, then play the original ending. Offer replay and a fresh battle.
4. On defeat, show the player's fall, freeze play, and offer **Watch an ad to revive** and **Retry**. The first is a local demo button. Immediately restore full player HP in place and grant 1.5 seconds of protection. Retain difficulty, enemy HP, defeated minions, and remaining cooldowns. Never load an ad, redirect, or issue a network request. Retry starts a fresh encounter at the same difficulty. Defeat must never play the victory clip.

## Input and action timing

Use a translucent lower-left analog stick relative to the camera's ground axes, plus WASD. Place four translucent, separately illustrated buttons in a diamond on the right. Show direction, presses, lockout, radial cooldown masks, and remaining seconds for keyboard, mouse, and touch alike.

| Position | Key | Behavior | Cooldown |
| --- | --- | --- | --- |
| Left | J | Close-range special with nearby area damage | 10 s |
| Bottom | K | Directional evasive dash, backstep without input, about 2.2 body heights with brief protection | 2 s |
| Right | L | Tap repeatedly or hold to chain four distinct basic attacks | None |
| Top | I | Ranged or large-area special with visible anticipation and target area | 30 s |

- Invert the viewport transform for pointer coordinates. Handle safe areas, resize, portrait and landscape. Capture pointers individually for simultaneous movement and attack. Ignore keyboard repeat and duplicate synthesized clicks. Clear held keys, touches, and queued input on cancellation, blur, pause, revival, and restart.
- All moves start ready. Distinguish the four basic beats through the whole body, changing footwork, center of gravity, attack planes, direction, and trails. A possible rhythm is an opening diagonal, a reverse sweep, a full pivot into a strike, then a crouch, airborne rotation, and descending finish. Adapt the actual choreography to the footage. Connect the last pose to the next anticipation. Show the active stage on the basic button.
- Give the player and leader at least one clear high aerial move each. Animate real elevation, takeoff, air contact rules, camera response, and landing. In grounded settings use plausible jumps or a change of terrain. Track moving joints in 3D to generate trails, including across low frame rates.
- Aim for about 1.85 seconds of uninterrupted basic animation across the four stages. Other moves run about 16% faster than their baseline choreography. Normalize animation separately before and after the contact frame, synchronizing movement, effects, and cues. Brief hit stops and slow motion around a major contact are optional. Cooldowns count real, unpaused gameplay seconds. The shared simulation already includes the speed increases.

## Damage and opponents

- Both sides lose HP. Show bars and numbers for the player and the leader only. Distinguish damage received from damage dealt. Interrupt the victim's action and pending inputs on contact. Show recoil, knockdown, recovery, and 0.5 seconds of protection after getting up. Consecutive hits can chain stagger into a single fall. Disable attacks while hurt. Misses and protected targets generate no damage or hit cue.
- Place a compact Easy, Normal, Hard selector at the top center, default Normal. Player HP is 100. Default leader HP is 80, 100, 130. The player receives about 55%, 80%, 95% of the same attack's base damage respectively, rounded per hit. Preserve health fractions and cooldowns on difficulty changes. Do not resurrect enemies.
- In a duel the opponent is the leader. Give the leader the same four skill categories and cooldowns as the player, including the full basic sequence. Vary approach, wandering, reaction delay, and dodges. Harder AI predicts motion from velocity but commits to an aim point before release so attacks can be evaded.
- **One versus many.** Identify at most one leader by commanding behavior, screen emphasis, or unique abilities. Use zero leaders if none stands out. Every other opponent is a minion with movement and basic attacks only. No dash, special, aerial finisher, or health bar anywhere, including target indicators. Show reactions and removal on defeat. A fresh minion survives two ordinary hits and falls on about the third. Spread enemies, separate bodies, and stagger their attacks to prevent continuous lockout. Retarget living opponents. By default clear all enemies before victory, even if the leader falls first.

## Audio

Preserve the opening and ending's own sound. Build a seamless background layer of setting-specific ambience and suitable music. Distinguish movement, dash, four attack swishes, misses, light and heavy contact, charging, release, falling, revival, and victory. Avoid repeating dialogue in extracted cues. Synthesize missing sounds as needed. Lower the background briefly under impacts and limit peaks. Cancel pending sounds and effects on interruption. Avoid stacked loops across pauses, replays, and video transitions.

## Acceptance checks

- Perform the [visual review](characters.md#visual-review) on the models used by the final HTML. Include a turn, a sudden stop, contact, and recovery. Verify that the hands, joints, hair, and clothing still read correctly with effects off and in the finished scene.
- Open the final HTML offline using `file://`. Check decoding, console errors, network dependencies, both videos and sound, two loading intervals, transitions, and final byte count. A development server can conceal external dependencies.
- Exercise mouse, keyboard, multi-touch, rotation, focus loss, pauses, difficulty changes, taps, holds, boundaries, aerial crossings, whiffs, interrupts, recovery protection, and all cooldowns. Inspect rendered key poses and listen to actual mixes. Verify at lower frame rates too.
- Let the player lose, revive twice, retry from scratch, win after revival, and replay. Check for stuck invulnerability, leaking inputs, and premature endings. In group encounters also verify no-leader setups, leader-first defeat, three-hit minions, skill restrictions, hidden minion bars, and the last enemy's defeat.
- If a browser or device is unavailable, separately test simulation, input events, rendering, media decoding, and packaging. State the limitations accurately.
