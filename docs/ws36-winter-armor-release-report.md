# WS-36 Winter Armor singles photos and gift alt text

**Status** · Pushed to GitHub main and deployed November 27, 2026. Codex verified production. Sassafras’s independent review is pending.  
**Release** · [7e6ffbb1](https://github.com/TriangleWizX/jun1826/commit/7e6ffbb1c4e5161138c48a1e5b5c19f86ae65dee)  
**Page** · [Winter Armor 2027](https://senseisandy.com/winter-armor-2027)

## Persona & Expert Framework

- Used a site-release specialist fallback. The router found no suitable catalog role for the photo, accessibility, and production release work.
- Used Instructions - COMPETENCE, UUID `e144b81f-10ea-41a6-a06c-03d69dfb738f`, from `assets/indranet-prompt-exporter/exports/index.json`. Its fact and risk checks informed asset validation and release scope. No attachments were required.
- Used the Impeccable layout guidance to check grid sizing, responsive stacking, and the existing visual hierarchy.

## Changes

- Started from a clean isolated checkout of GitHub main at `65f5dc82). Verified the Nov 30 through Dec 6 dates, Dec 7 print wording, $15 fee, and the approved gift-list Clean group.
- Copied the three approved WebP crops into `src/assets/images/` byte for byte. They show the rashguard crest, hoodie crest and drawstrings, and SPICY print and waistband. The hoodie front retains the accepted crest cut from the source photo.
- Updated the three image dimensions and the hoodie-front alt text in `src/_data/winterArmor.json`. The hoodie-back and tee image bytes match the WS-35 release.
- Updated `src/assets/css/pages/winter-armor-2027.css` so all four desktop photo areas share a 4:3 frame. The two hoodie views share one frame side by side on desktop and get separate 4:3 frames when stacked at widths up to 550 px. Images use containment so the layout preserves their proportions and full content.
- Added product-name alt text to all 21 gift images in `src/winter-armor-2027/index.html`. Reversing only those alt attributes reproduced the original template byte for byte. The data comparison likewise isolated image metadata from product and sale facts.

## Validation and deployment

- All three crop MD5 checks passed. The rashguard measured 600 × 450, the hoodie front 486 × 365, and the shorts 520 × 430.
- `qa:volatile-facts`, `test:ads`, `validate`, and `qa:schedule` passed.
- Local Chromium checked 320, 390, and 1280 px. At 1280 px all four photo areas measured 376.5 px high. At 320 and 390 px each individual photo frame was 4:3, including both stacked hoodie views. Checked image decoding, no overlaps, 21 matching gift alt texts, and the New York time order gate before, during, and after the window.
- The release dry run selected five paths, consisting of the page, stylesheet, and three fingerprinted WebP crops.
- The first backup attempt stopped while server files were changing. The retry reused the pipeline-verified `senseisandy-predeploy-20261127T191514Z.tar.gz` archive and uploaded all five files.
- The public main HTML, new stylesheet, and three crops matched the build. The live hoodie-back and tee image files matched WS-35. Production Chromium repeated the layout, alt-text, and order-state checks at 320, 390, and 1280 px.

## Rollback

Restore the WS-35 `winter-armor-2027/index.html` from the verified predeploy archive. The WS-35 CSS and image URLs are fingerprinted and remain available. Revert the release commit on GitHub if rollback becomes permanent. The source sleeve cuts in the hoodie-back and tee photos remain accepted.
