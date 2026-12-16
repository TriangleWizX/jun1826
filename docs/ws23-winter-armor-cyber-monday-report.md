# WS-23 Winter Armor Cyber Monday release

**Status** · Deployed and verified by Codex on November 27, 2026. The user confirmed Sassafras’s approval of the live release.

**Production** · [Winter Armor 2027](https://senseisandy.com/winter-armor-2027)  
**Release** · [a952cee0 — Winter Armor Cyber Monday retool (WS-23)](https://github.com/TriangleWizX/jun1826/commit/a952cee0a0a701e3aa311febd754f13a84238bb7)

## Persona & Expert Framework

- **Role** · Site-release specialist fallback. The task-specific router found no suitable role. The broader routing pass suggested an SEO specialist, whose scope did not cover the release.
- **Instructions - COMPETENCE** · UUID `e144b81f-10ea-41a6-a06c-03d69dfb738f`, inspected in `assets/indranet-prompt-exporter/exports/index.json`. No required attachments. Applied its evidence and risk checks to the fresh-tree check, printer confirmation, exact Git scope, and live verification.
- **Copy skills** · Copy editing and copy readability audit. Checked the page for clear ordering instructions, deal terms, a positive tone, and grade-level readability.

## Source and changes

The existing page and JSON were tracked and clean. The JSON matched all six locked prices. A fresh fetch identified `ef12ba45` as GitHub main. The release commit is its direct child, so the 17 unrelated local commits and the original worktree edits stayed out of the push.

| Source file | Change |
| --- | --- |
| `src/_data/winterArmor.json` | Added the Cyber Monday dates, tiers, delivery threshold, fee placeholder, and mini-private bonus. Archived the first window. Verified all other data, including product and kit prices, matched the parent commit. |
| `src/winter-armor-2027/index.html` | Added the reopened offer, exact prices derived from the student rates, pickup and shipping choices, bonus terms, SMS draft, and FAQ. Reused the existing No-Gi kit photo in the hero. Derived the product schema’s price range from the same data and removed its fixed stock claim. |
| `src/assets/js/winter-armor-2027.js` | Uses the new inclusive close date in New York time. Preserves support for the older page’s date attributes during rollout. The new page uses a versioned script URL for returning visitors. |

**Poster swap pending.** The named Sassafras export was absent. The existing poster shows November 23, so the page uses a product photo until the approved replacement arrives. No poster files were edited.

**Printer** · Sandy confirmed that supplies are on hand, the printer can run orders when needed, and arrival takes one to two weeks. The page promises arrival in time for Christmas and leaves the pickup dates to the printer. Sandy confirms the flat fee when customers order.

## Verification

- `qa:volatile-facts` passed across 584 files. `test:ads` passed all 35 tests. `validate` passed, including Cal migration QA across 529 generated pages and 83 active dependencies. `qa:schedule` passed. The first sandboxed validation could not start Chromium. The full validation succeeded with browser permissions and passed again on the final release checkout.
- Local and public Chromium checks confirmed the prelaunch state at 11:59:59 p.m. on November 29, ordering at midnight November 30 and 11:59:59 p.m. December 6, and the next-drop form at midnight December 7. All times are New York time. The visitor’s simulated browser timezone was Los Angeles.
- At 320, 390, and 1280 px, the tested states fit the screen. The live checks verified the hero image, order or list CTA, eight exact student prices, both unchanged kit prices, FAQ visibility, and decoded SMS body. The browser opened neither an actual text draft nor a form submission. The visible page copy scored 2.62 on the repo’s grade-level heuristic.
- The public page’s main HTML and the versioned date script matched the build. The page, script, stylesheet, and hero image returned HTTP 200.

## Deployment and rollback

The scoped dry run selected exactly `assets/js/winter-armor-2027.js` and `winter-armor-2027/index.html`. The pipeline verified the predeploy archive `senseisandy-predeploy-20261127T142921Z.tar.gz` and uploaded both files. Remote sizes were 1,123 bytes for the script and 34,787 bytes for the page.

If rollback is needed, restore those two paths from the verified predeploy archive and verify the original closed-state behavior at the public URL. Revert the source commit on GitHub to align source with production.

The next-drop-list text, Amanda’s reply, and promotion are on the owner’s launch checklist. The promo copy requires separate approval.
