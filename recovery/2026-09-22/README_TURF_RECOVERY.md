# TURF source recovery handoff — December 27, 2026

## Purpose
Recover the original TURF project rather than redesigning it or deleting its old dependencies. This archive contains the exact saved September 22, 2026 Apps Script Index source, not a replacement static build. Use it for comparison and source recovery. Do not deploy it wholesale: the December static build is newer and the Apps Script template requires server-side rendering.

## Recovered source
- `Index_updated_v2.txt`: 2,529,899 bytes; 17,474 lines; saved September 22, 2026 at 4:32 PM Pacific.
- SHA-256: 799185340f1078bbd1d9a29e5339f1126d886cd937687579f0c342c433eb71c2
- Matched server source `Code_updated_v2.txt`: 274,478 bytes; 9,975 lines. It exists in the user's private saved files but is NOT included because it contains an editor key and account-administration code. Retrieve privately only with the user's authorization; move credentials to secure server-side configuration and never publish them in GitHub Pages. Do not run historical account-cleanup routines.
- This source is a historical snapshot; its operational state and feature approvals are not guaranteed.
 
## GitHub reference points
Repository: https://github.com/FootballHQ/footballhq-assets
Approved visual checkpoint: https://github.com/FootballHQ/footballhq-assets/commit/2f2c62c8818edcb389e9e652a3be10f59e3a4ca4
Preservation audit: https://github.com/FootballHQ/footballhq-assets/blob/main/turf-static/PRESERVATION-AUDIT-8962.md
Approved visual constraints: https://github.com/FootballHQ/footballhq-assets/blob/main/turf-static/APPROVED-8962-PRESERVATION.md
12-batch roadmap: https://github.com/FootballHQ/footballhq-assets/blob/main/TURF_ROADMAP.md
August 28 stopping point: https://github.com/FootballHQ/footballhq-assets/blob/main/TURF_CHECKPOINT_2026-08-28.md
December static entrypoint checked: https://github.com/FootballHQ/footballhq-assets/blob/3d9dcf1ea51f901d3ec1d72e7cab1d5ccf6683e1/turf-static/test/index-static.html
Recent main commit at inspection: 3d9dcf1ea51f901d3ec1d72e7cab1d5ccf6683e1 (TURF branding stray cleanup).
Initial December static migration from current clasp Index: 319d856981d72c7a9787f2b096adcc7fb99bf851.

## Verified cause candidates
- The static entrypoint still has the literal `HQ POINTS / XP` in the Pass markup and `FHQ_STARTER_TITLE='HQ Rookie'` in its inlined JS (lines 757 and 1872 in the inspected commit).
- It still loads `v88-36/js/33-fhq-shop-seven-pack-fix-v8849.js` (line 10291 in inspected commit). Despite a TURF header comment, that script actively paints Shop on navigation using `v88-48/packs/pack-*-v8848.png` Football HQ artwork, preserving legacy catalog IDs and prices. It also installs a render guard. A mere text-replacement patch will not replace the original image art.
- A separate inlined V88.53 seven-pack DOM adapter in Index_updated_v2 (around line 1547) and current static HTML still references those same historic PNGs. Review both render paths and their timing.
- The free Daily Pack art in `#fhqHome` is a separate feature, using later TURF-styled `turf-v8982-pack-art` / `turf-v8983` selectors. The CSS is present in the recovered September Index and the current static file. Do not treat that as evidence of a completed full shop pack-art rebuild.
- `turf-static/test/turf-rpc-shim.js` is a separate bridge from google.script.run to Worker RPC. Preserve it unless changing the backend deliberately.
- Pass profile authority: `v88-36/js/93-turf-pass-authority-v8923.js`.
- Coin UI authority: `v88-36/js/96-turf-coin-ui-cleanup-v8928.js`; visual cleanup: `v88-36/js/103-turf-final-fixes-v8939.js`.
- Inspect script loading order, DOM mutation observers, navigation re-renders and inline adapters before disabling any legacy script. The `fhq` internal IDs/keys are not necessarily visible branding and may be essential to compatibility or saved ownership.

## Recoverable original content
- Packs: seven historical catalog entries Rookie, Scrimmage, Gametime, Red Zone, Fourth Quarter, Hail Mary, Primetime; the Shop renderer also has Overtime marked as a temporary test pack, plus an Avatar Pack. Preserve product IDs, pack odds, guarantees, purchase handlers, duplicates and reveal behavior. Do not treat these old artwork versions or prices as the desired final TURF economy.
- Original packs and reveal engine: `v88-48/packs/`, `v88-36/js/32-fhq-packs-visible-skip-v8848.js`, `v88-36/js/33-fhq-shop-seven-pack-fix-v8849.js`.
- Card art: `v88-36/cards/`; Set 001 The Gridiron and Set 002 The Sideline. Collection/art guards: `v88-36/js/34-fhq-set002-sideline-v8855.js` through `40-fhq-v8862-final-card-art-dom-guard.js`, `44-fhq-set001-exact-art-v8877.js`.
- Games: existing script stack 56–85 includes casual/new games, Cases, competitive nav, Trivia, H2H etc.; `trials/` includes 40-yard dash.
- Approved brand graphics in `v88-36/brand/` and `102-turf-approved-brand-v8937.js`.
- Later backup includes Active Players, rankings / Stats Center, Fantasy navigation and editorial fixes. Historical features must be compared against current Apps Script and the current static migration rather than assumed fully working.
- Planned product direction (not evidence of completion): TURF Coins, Chrome, REP, TURF Marks, TURF Pass Elite; TURF-only pack wrappers and stable opening animations are roadmap Batch 7.

## Recommended next actions for Muse
1. Pause production changes and make an independent backup branch or tag from the actual current main commit.
2. Compare this saved Index with the current Apps Script Index pulled by clasp and the static test HTML. Inventory inline code and exact assets, separately from external scripts. Prefer the most recently working implementation over an indiscriminate September rollback.
3. For Shop, identify which renderer owns the grid after navigation, auth and RPC return. Move or disable only the obsolete rendering responsibility when the actual replacement is confirmed. Keep functional purchase and inventory logic. Find any newer TURF branded pack art in original Google Drive, saved source or Apps Script revisions; if unavailable, flag it rather than claiming August Football HQ artwork is the final design.
4. Restore correct visible Pass title, badge, rank and coin labels from the intended TURF authority; don't rename internal account fields in bulk. Verify an authenticated account actually displays server-backed XP and coins.
5. Preserve 8962 hero/sidebar/topbar and both collection sets. Test brand, Daily/Unlimited games, card reveals and skip, purchase/odds, duplicates, Locker, reward claims, Pass and login persistence with a test account. Never overwrite live accounts during a recovery test.
6. Commit reviewable changes only to the recovery branch; do not merge/deploy without reviewing visual and functional regression results.

The recovered files are archived under `recovery/2026-09-22/` on the separate `turf-recovery` branch for review. The production `main` branch has not been changed. No backend source or editor credentials are included. Do not deploy or merge the archive as a whole.
