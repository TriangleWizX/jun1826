# WS-37 Winter Armor sale opens November 27

**Status** · Pushed to GitHub main, deployed November 27, 2026, and verified live by Codex. Sassafras’s independent review is pending.  
**Release** · [320a2d31](https://github.com/TriangleWizX/jun1826/commit/320a2d312a13eb0119bfc2810e98ac70d0188d62)  
**Page** · [Winter Armor 2027](https://senseisandy.com/winter-armor-2027)

## Persona & Expert Framework

- The router found no suitable role. Used the site-release specialist fallback for the copy change, source verification, and scoped deployment.
- Used Instructions - COMPETENCE, UUID `e144b81f-10ea-41a6-a06c-03d69dfb738f`, from `assets/indranet-prompt-exporter/exports/index.json`. Applied its fact and risk checks to the start state, poster checksum, sale boundaries, and release scope. No required attachments.
- Used the copy-editing skill to verify the exact approved lines in context.

## Changes

- Started from a clean isolated checkout of GitHub main at `7e6ffbb1`, the already deployed WS-36 commit. Confirmed the original Cyber Monday date, December 6 close, December 7 printing, $15 shipping fee, and approved gift list.
- `src/_data/winterArmor.json` moves the opening date to November 27, 2026. The rest of the data matches the parent commit.
- `src/winter-armor-2027/index.html` applies the four approved changes to the banner, opening message, live message, and FAQ. The existing date binding also updates the WebP and JavaScript version queries to `2026-11-27`.
- `src/assets/images/winter-armor-2027-poster-final.png` uses the exact 1080 × 1350 artwork from `ws-37-assets.zip`. Its MD5 is `1800c8a19d71c63c096b5462e791097c`, and the art reads “Nov 27 to Dec 6.” The regenerated `winter-armor-2027-poster-final.webp` is lossless and pixel-identical.
- The date and copy comparison found no Nov 30 or “One week” references in the page, JSON, or order script. Prices, tiers, bonus, pickup wording, shipping fee, and WS-36 photo and accessibility work match the prior release.

## Verification and deployment

- `qa:volatile-facts`, `test:ads`, `validate`, and `qa:schedule` all passed.
- Local Chromium verified the New York opening boundary on Nov 27 and the closed state at midnight on Dec 7 at 320, 390, and 1280 px. Checked the poster, FAQ, sale pricing, bonus, print copy, shipping fee, and WS-36 layout and alt text.
- The deployment dry run selected three files, consisting of the Winter Armor HTML, the fingerprinted PNG, and the WebP.
- The pipeline reused verified archive `senseisandy-predeploy-20261127T191819Z.tar.gz` and uploaded the poster pair before the page. Production main HTML and both poster files matched the build. The live PNG matched the handoff checksum.
- Production Chromium showed the sale open using the real browser clock on November 27. Simulated New York boundary checks then passed at all three widths. The live FAQ, poster, prices, bonus, $15 fee, and WS-36 photo layout and gift alt text matched the release.

## Rollback

Use the WS-36 build from `7e6ffbb1` to restore its prior Winter Armor HTML and versioned poster WebP together. The WS-36 fingerprinted PNG remains available. A full rollback also restores the November 30 opening, so confirm that behavior before publishing a rollback during the sale. Revert the WS-37 commit only if aligning the source with a permanent rollback.
