# WS-33 Grappler Gift List release

**Status** · Pushed to GitHub main, deployed, and verified by Codex. Sassafras’s independent review is pending.  
**Release commit** · [34069d0b](https://github.com/TriangleWizX/jun1826/commit/34069d0bb3c25f2339cd75b6b38fb18676816456)  
**Page** · [Winter Armor 2027](https://senseisandy.com/winter-armor-2027)

## Persona & Expert Framework

- The Indranet router found no suitable role for the full release. Used a site-release specialist fallback to handle the exact-copy embed, asset validation, and scoped deployment.
- Instructions - COMPETENCE, UUID `e144b81f-10ea-41a6-a06c-03d69dfb738f`, from `assets/indranet-prompt-exporter/exports/index.json`. Applied its evidence and risk checks to source comparison, asset verification, and release scope. No required attachments.
- Google Drive skill used for source discovery. Sandy supplied the verified draft and the photo ZIP in the local workspace.

## Changes and scope

- `src/winter-armor-2027/index.html` adds the 21 cards under Train, Recover, Clean, and Fuel, between the order flow and FAQ. The embed preserves the draft’s intro, card copy, exact URLs, and disclosure. It answers the owner’s decision to put the full gift list on Winter Armor. The original WS-23 template matches byte for byte when the new section is removed.
- `src/assets/images/grappler-list/` adds the 21 approved local photos under their original filenames. The vinegar photo shows the updated Chef’s Quality front label. The extra lead image from the ZIP was excluded.
- No homepage link or standalone gift-list page was added. The release commit contains only the Winter Armor section and the 21 images.

## Verification and deployment

- The isolated checkout started clean on `a952cee0`. The Cyber Monday data, tiers, SMS builder, order steps, and FAQ were present. Sandy’s prior printer confirmation cleared the WS-23 gate, and WS-23 was already live.
- All four gates passed. `qa:volatile-facts` checked 584 files. `test:ads` passed 35 tests. `validate` passed, including Cal migration QA across 529 generated pages and 83 active dependencies. `qa:schedule` passed.
- All 21 affiliate short links reached Amazon product pages over HTTPS with HTTP 200 and the site’s affiliate tag. The embed matches all 21 draft links in order. The static audit found no prices in the section and verified the disclosure verbatim.
- Chromium decoded all 21 local images at 320, 390, and 1280 px. The page fit each tested width. The preorder and next-drop forms switched at the expected New York times, and the gift list remained visible in both states.
- The scoped deployment dry run selected the generated Winter Armor page and its 21 fingerprinted images. Images are uploaded before the page.
- The pipeline verified backup `senseisandy-predeploy-20261127T172150Z.tar.gz` and uploaded all 22 files. It retried the backup step after a rotation race, then completed the upload.
- The public page’s main HTML and all 21 live image files matched the build byte for byte. The standalone gift-list route returned HTTP 404. Production Chromium repeated the image, disclosure, layout, and order-state checks at 320, 390, and 1280 px.

## Rollback

Restore `winter-armor-2027/index.html` from the deployment backup to restore the WS-23 page. The 21 versioned images can stay on the server unreferenced. Revert `34069d0b` on GitHub to align the source with production.
