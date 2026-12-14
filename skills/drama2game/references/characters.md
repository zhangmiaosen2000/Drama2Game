# Character modeling and visual review

Match the source's anatomy, proportions, and degree of stylization. The player, leader, and nearby minions must look like finished characters from the same production. Apply each requirement to the features the design actually has. Preserve distinctive nonhuman anatomy, mechanical articulation, masks, and intentional stylization.

## Build the forms in 3D

Use skinned meshes, sculpted procedural surfaces, or articulated parts with shaped joints. Boxes, capsules, and simple cylinders are useful for blocking poses and collisions. Replace visible stand-ins before delivery. A portrait, a detailed texture on a flat cutout, or extra subdivisions on an unchanged block cannot supply missing volume.

- **Body and joints.** Match head size, shoulder span, torso length, stance, and limb proportions. Shape the shoulder into the upper arm, vary the forearm and calf cross-sections, and taper into wrists and ankles. Preserve volume through deep elbow and knee bends, raised shoulders, and torso twists. Keep rigid plates separate where they need to slide or pivot. Reject gaps, collapsing joints, stretching limbs, or visibly disconnected parts.
- **Head and likeness.** Match the profile and the front view. Form the cranium, cheek planes, jaw, nose, eye sockets, and hairline where visible. Use brow shape, eye spacing, mouth placement, and facial hair to retain identity. Give helmets and masks real depth at openings and edges. Reconstruct the back of the head and collar with the same care as the face.
- **Feet and contact.** Shape the heel, instep, forefoot, and toe contour, including sole thickness on footwear. Anchor the supporting foot during weight transfer. Check heel lift, toe push-off, and landing compression for sliding or penetration.
- **Clothes and surfaces.** Give silhouette-changing layers actual thickness, overlap, and separation at collars, cuffs, hems, and fastenings. Place folds where fabric hangs, stretches, or compresses. Use surface maps for fine seams and grain. Under the scene lighting, distinguish skin, hair, fabric, leather, and metal by how they scatter or reflect light. Preserve characteristic details on the back and sides.

## Hands must hold up in close view

For a human hand, model the wrist transition, arched palm, thumb pad, opposable thumb, and four individually shaped fingers. Stagger the knuckles, vary finger lengths, taper the tips, and articulate the bends. Mirror the thumb placement correctly. Preserve these forms under fitted gloves. A rectangular palm with painted lines, a ball for a fist, or a forearm extended past the wrist fails this check.

Pose both hands for the action. Show relaxed finger curvature at rest, visible knuckle contours and a thumb outside the curled fingers in a fist, and convincing finger contact around held objects. Align wrist rotation with the forearm. Keep the free hand expressive during turns and recovery. Joint animation or blended hand poses are both suitable. Check for floating fingers, intersections, and a frozen pose across unrelated moves.

## Hair, fabric, and air resistance

Shape hair in overlapping, tapered locks that follow the parting and growth direction. Give loose hair, ribbons, scarves, coat tails, and other flexible elements anchored roots and independently moving lengths. Keep rigid accessories attached to their parent joints.

Drive secondary motion from the actor's translation and rotation, gravity, and airflow relative to each moving part. A short chain of constrained points or bones with drag, bending stiffness, and damping is sufficient. Tune by material and length. Keep length stable and use collision constraints to prevent strands and cloth from passing through the head, shoulders, torso, or legs.

Test a dash followed by a sudden reversal and stop. The roots must follow the body immediately while the tips keep moving briefly in the previous direction. They should then swing back and settle as the motion dissipates. A light ribbon and a heavy coat should respond at different rates. A repeating sine wave alone fails this test.

## Visual review

1. Render each distinct model from the front, side, back, and three-quarter view beside its references. Inspect both hands, face or headgear, feet, and bent joints up close with effects disabled. Use the same geometry, materials, and rig that ship in the HTML.
2. Watch a sequence at normal speed and step through the strongest poses. Include a sharp reversal, sudden stop, crouch, contact, fall, recovery, and any aerial landing. Check attachment points, finger poses, weight transfer, delayed movement, and settling. Repeat at a lower frame rate to catch jitter and unstable motion.
3. Check the packaged game at its normal mobile framing and nearest gameplay distance with the final lighting and effects. Verify that each fighter remains recognizable from silhouette, posture, and costume without HUD labels. Fix defects in the model or rig and repeat the affected checks. Never conceal them with camera distance, darkness, blur, or particles.

For performance, share rigs and materials, batch repeated parts, and simplify distant detail first. Restore full shapes as characters approach. Keep close-range anatomy and motion intact. If rendering is unavailable, report the specific unverified views or motions. Code inspection alone cannot establish visual quality.
