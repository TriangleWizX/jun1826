---
name: vibe-editing-posting-package
description: Assemble Sensei Sandy BJJ social posting packages (video-9x16.mp4, video-1x1.mp4, slide-1..3.jpg, 5 channel captions) in /home/twizss/Documents/vibe-editing/work/posting-pending/<slug>/. Use when creating or formatting sparring/drill Reels and carousels.
---

# Vibe-Editing Posting Package

**Canonical SOP:** `/home/twizss/Documents/vibe-editing/docs/VIBE-EDITING-SOP.md`  
**Schedule Authority:** `/home/twizss/Documents/vibe-editing/brand/schedule-authority.json`

Read `VIBE-EDITING-SOP.md` and `schedule-authority.json` before assembling or revising any package. Do not hard-code class times or locations.

## Quick Reference (Summary of Canonical SOP)
- **Output Root (`/home/twizss/Documents/vibe-editing/work/posting-pending/<slug>/`):** Keep strictly upload-ready:
  - `video-9x16.mp4` (`720×1280`, `<= 29s` incl. 2s end card)
  - `video-1x1.mp4` (`720×720`, `<= 29s` incl. 2s end card)
  - `video-4x5.mp4` (`720×900`, optional)
  - `slide-1.jpg`, `slide-2.jpg`, `slide-3.jpg` (`1080×1080`)
  - `caption.txt`, `caption-ig.txt`, `caption-shorts.txt`, `caption-linkedin.txt`, `caption-gbp.txt`
- **QA Subfolder (`<slug>/_qa/`):** Store `overlay-brief.json`, `validation-report.json`, `slide-review.jpg`, `visual-review.json`, and any intermediate render files here—never in the package root.
- **1:1 Visual Frame & Safe Zone:** AGY `#FBFAF8` white-space header/footer frame with all logos, text, countdown, ticker, and CTA inside the unified 3:4 + 4:5 safe zone (`x: 150..930` on 1080px; `x: 100..620` on 720px).
- **Animated Overlays:** Full-runtime countdown, cyan (`#00DDE0`) progress bar reaching 100% at the final frame, and measured-width dynamic-speed scrolling schedule ticker (logged in `_qa/overlay-brief.json`, clearing before the 2s end card).
- **Clean 1080px Slides:** Extract from the clean 1080px cropped action source (before burning in animated video overlays), then apply the `#FBFAF8` header, step title, and `Swipe for Step 1 ->` / `Swipe for Step 2 ->` / `Comment START for the link.` footers.
- **Copy:** Warm beginner framing (`<= 3rd-grade` reading level, zero banned negative words), canonical CTA `Comment START for the link.`, and `--location tannersville|kingston` schedule from `schedule-authority.json`.
- **Safety:** Never auto-move `inbox/<location>/` files; write revisions as `-v2`/`-v3`; protect manual caption edits via `.proposed` files.
- **Mandatory Verification Gate:** Run `python3 /home/twizss/Documents/vibe-editing/bin/vibe-verify.py <slug>` before marking any package ready.
