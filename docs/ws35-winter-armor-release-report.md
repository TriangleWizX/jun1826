# WS-35 Winter Armor release

**Status** · Pushed to GitHub main and deployed November 27, 2026. Codex verified production. Sassafras’s independent review is pending.  
**Release** · [65f5dc82](https://github.com/TriangleWizX/jun1826/commit/65f5dc82e15e2be61bded14c2d38ef25318e47d7)  
**Page** · [Winter Armor 2027](https://senseisandy.com/winter-armor-2027)

## Persona & Expert Framework

- Used a site-release specialist fallback. The router found no suitable catalog role for the combined copy, image, and production release.
- Used INSTRUCTIONS - CONTENT, UUID `6e94db8f-e23d-4387-8cc6-bac209e890aa`, from `assets/indranet-prompt-exporter/exports/index.json`. Applied its source grounding, fact checks, and mobile review to the approved copy and layout. It had no required attachments.
- Used the copy-editing skill to check the exact print and fulfillment wording, and used Canva’s read tool to distinguish the saved design from the stale export. The final poster came from Sandy’s updated ZIP.

## Changes

- Started with a clean clone of GitHub main at `34069d0b`. Verified the Nov 30 through Dec 6 dates and the approved gift-list content, including EcoPouf, shower shoes, towel, Tide, vinegar, and Whitmor. The three excluded products were absent.
- `src/_data/winterArmor.json` records the $15 guest-order shipping fee, the Dec 7 print start, and the two approved singles photos.
- `src/winter-armor-2027/index.html` uses Sandy’s latest Dec 7 wording in the hero, preorder section, and FAQ. It renders the fee from the canonical data and displays the poster in the hero during the preorder window. The real kit photo serves as the hero outside the window.
- `src/assets/css/pages/winter-armor-2027.css` enlarges and centers the 21 gift photos. The gift items, descriptions, image references, affiliate URLs, and disclosure match the base revision.
- `src/assets/images/winter-armor-2027-rashguard.webp` and `src/assets/images/winter-armor-2027-shorts.webp` are Sandy’s supplied crops, copied byte for byte.
- `src/assets/images/winter-armor-2027-poster-final.png` is the approved Dec 7 artwork from `ws-35-assets (1).zip`. The matching `winter-armor-2027-poster-final.webp` is lossless and pixel-identical. The artwork fits the existing hero slot with its full text and original aspect ratio.

## Validation

- `qa:volatile-facts` passed across 584 files. `test:ads` passed 35 tests. `validate` passed, including Cal migration for 529 pages and 83 active dependencies. `qa:schedule` passed.
- Local Chromium at 320, 390, and 1280 px verified the Dec 7 text, $15 FAQ, full poster, two singles photos, 21 enlarged and centered gift images, and New York time order states. The page and its data contain neither the old delivery promise nor the next run’s copy.
- The WebP URL received a version query before push so returning visitors get the approved poster. A fresh build passed after that URL change.
- The dry run selected the Winter Armor HTML, fingerprinted stylesheet, PNG and WebP poster files, and the two fingerprinted singles photos. The deployment publishes the page from the same source as the approved gift list.
- The pipeline verified backup `senseisandy-predeploy-20261127T183359Z.tar.gz` and uploaded all six files. The live page’s main HTML, five changed assets, and all 21 gift photos matched the build.
- Production Chromium at 320, 390, and 1280 px confirmed the resized and centered gift photos, both singles crops, the uncropped poster during the order window, the $15 fee, the Dec 7 print wording, and the New York time preorder controls.

## Rollback

If rollback is needed, restore the prior HTML from the predeploy backup and retain the corrected Dec 7 wording and $15 fee in the restored page before publication. The previous HTML carries the outdated delivery promise. The WebP path is shared with older pages and can retain the Dec 7 artwork. Reconcile source with the recovery before the next deployment.
