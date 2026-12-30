# TURF ICE — limited promo handoff (DRAFT, NO DEPLOY)

A standalone promo, not Set 004. Keep the collection label ICE and sort it below regular numbered sets. All cards use original TURF characters, a clean T mark, blue holographic cracked-ice foil, and consistent card dimensions (720 x 1040).

## Contents and editable attributes
- 10 PNG fronts and 10 PNG backs, plus underlying artwork and the transparent T logo, in the review ZIP.
- `manifest.json` is the proposal for names, rarity, eight stats, overall and relative assets. IDs are stable: ice-001 through ice-010.
- To revise stats, edit the manifest, then run `node make_ice.cjs` from this directory with Node, Inkscape and Bebas Neue, Barlow Condensed and Z003 fonts installed. It recalculates draft TR (rounded mean of eight attributes) and renders the art without regenerating characters.
- The GitHub review branch contains web-optimized 720 x 1040 WebP mirrors with matching IDs; the archive contains the full PNGs and editable source.
- Rarity: 3 Rare, 3 Epic, 2 Legendary, 1 Obsidian, 1 Signature. 84–97 TR. Stats are intentionally boosted but **draft only**; preserve the role of current Signature cards and check competitive balance, schema and TR calculation before approving.

## Cinematic: Frozen Awakening
Caleb selected option B: a pure cracked-ice concealed card with no T or other text (the TURF logo stays in the top-left header). Public-facing rating is TR (Trials Rating), replacing OVR; retain the existing internal overall numeric property for compatibility. The frozen ice slab appears in a frozen stadium; wind, spreading cracks, charge, shattering crystal, card turn and presentation. Signature gets a longer 9.2-second scene with aurora/energy burst and an autograph sweep. Rare through Obsidian get progressively longer scenes. Original non-musical ice/impact/wind effects are in ice-sfx.mp3. The 9.2-second MP4 is the rendered Signature reference; demo.html is a visual preview only.

## Muse / implementation instructions
1. **Do not deploy or merge without Caleb's approval.** No edits were made to production assets, live pack odds, ownership, inventory or economy.
2. Review the existing card registry and the current pack-reveal pipeline; the previous signature animation assets are under the footballhq-assets repository at v88-36/js (05-fhq-packrevealassets-inline.js, the final rarity cinematics family, and the V88.48 visible-skip hook). Adapt to the CURRENT live implementation rather than replacing old files blindly.
3. Recognize ICE with actual server-returned card metadata, not TR, not random client-side detection. Register the ten IDs separately from sets 001–003; preserve existing card assets, signatures, collection totals, old routes and rarity functionality.
4. Use ice-reveal.js as the visual-only canvas module. Load decoded front, logo, background and signature image. Example:
   `const animation = TurfIceReveal.play({canvas,card,image,logo,background,signature,onComplete:showExistingReward,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches});`
   Wire existing Skip/Close controls, call animation.skip() to show exactly the same earned card; never request a fresh pack on skip. Cancel on navigation. Mute original ice effects if player disabled sound; handle autoplay rejection.
5. Reconcile the 8 attributes against the final Trials data contract. Draft proposed promo odds (eligible packs only): 0.5% any ICE, conditional rarity weights 40/30/18/9/3% => 0.015% Signature per eligible pack. Do not implement, advertise or monetize draft odds without approval. Do not alter existing pack odds unintentionally. Define eligibility, event dates, inventory migration, economy/dupes and transparent odds before launch.
6. QA desktop/mobile and reduced motion, skip and natural completion, rapid navigation, missing assets, network latency, all ten IDs, ownership exactly once, catalog totals, server-authoritative rewards, no old animation leakage or overlapping modals. Review the game balance and actual TR formula.

## Verification and limits
20 PNGs validated as 720x1040; all ten card variants render in the shared engine and skip callbacks fire once; MP4 H.264/AAC decode verified. The standalone HTML scripts parse. Browser end-to-end test could not run locally because no executable Chromium browser was installed, so Muse should run visual and interaction checks on the staging site before approval. No deployment.
