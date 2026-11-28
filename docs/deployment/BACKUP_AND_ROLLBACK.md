# Production Backup and Rollback Procedure

## Overview

This document outlines the standard production backup and rollback procedure for **SenseiSandy.com**.
The local deploy helper normally creates and verifies a remote snapshot. The manual mirror and checks below are optional recovery procedures.

---

## 1. Backup Scope & Requirements

The production backup must preserve:

* Complete `public_html` contents (all HTML, CSS, JS, images, assets, subdirectories)
* Hidden files (`.htaccess`)
* Crawl files (`robots.txt`, `sitemap.xml`, `sitemap-*.xml`)
* Server configuration & redirects
* Formspree / endpoint integration configs
* File permissions (where applicable)
* SFTP destination path (`/home/username/public_html`)
* Relevant cPanel/Namecheap settings snapshot

---

## 2. Local Backup Directory Structure

Production backup archives MUST be stored outside the active Git repository to avoid committing large binary snapshot files into source control.

Recommended Local Path:

```text
/home/twizss/SenseiSandy-Backups/
  YYYY-MM-DD-pre-deployment-description/
    public_html/
      .htaccess
      index.html
      ... (complete website mirror)
    configuration-notes/
      cpanel-settings.txt
      sftp-path.txt
    verification.txt
```

---

## 3. Step-by-Step Backup Procedure

1. **Connect to Server**:
   Establish SFTP connection or open cPanel File Manager on Namecheap shared hosting.

2. **Record Target Path**:
   Confirm production path (typically `public_html` or domain web root).

3. **Download Live Site Mirror**:
   Download the entire live web root to the timestamped local backup directory (`/home/twizss/SenseiSandy-Backups/YYYY-MM-DD-pre-stabilization/`).

4. **Include Hidden Files**:
   Ensure hidden files (especially `.htaccess`) are downloaded.

5. **Record Metadata**:
   Create `verification.txt` recording:
   * Date and time of backup (ISO timestamp)
   * Operating user / engineer
   * Target Git commit hash corresponding to intended release
   * Total file count and size (in MB/GB)

6. **Verify Local Snapshot**:
   Run the verification checklist below when assessing the manual mirror.

## 3A. Remote Backup Retention During Deployment

Every deployment must create and verify a new remote `senseisandy-predeploy-*.tar.gz` archive before extracting the release payload. As a quota preflight, enumerate only matching archives, remove the oldest exact absolute filenames until one prior archive remains, then create the new archive; this leaves the two most recent archives after a successful backup. Never use a wildcard or broad recursive deletion, and never remove the newest verified archive. The QA/deploy helper must run `gzip -t` and `tar -tzf` before upload. Record the retained and removed archive paths in the deployment handoff.

An archive is verified only when the remote command exits successfully, `gzip -t` passes, `tar -tzf` can read the complete archive, the archive contains `.htaccess`, `index.html`, `robots.txt`, `sitemap.xml`, and the critical route files, and the reported file count is recorded. An archive left behind after timeout, interruption, quota failure, or a non-zero tar/gzip status is unverified regardless of its apparent size and must not be used for rollback.

Deployment payload builders must map repository source paths to generated paths: `src/foo.html` deploys as `dist/foo.html`, not `dist/src/foo.html`. Shared partial changes under `src/partials/` must therefore include the corresponding materialized `dist/partials/` files. The payload manifest should be printed and checked before extraction so skipped source paths are visible.

---

## 4. Backup Verification Checklist

For a manual mirror, these checks can help assess its completeness:

```text
[ ] index.html exists and opens correctly in local browser
[ ] .htaccess exists (preserving server redirects and headers)
[ ] robots.txt exists
[ ] sitemap.xml and nested sitemaps exist
[ ] CSS files exist (/css, assets, etc.)
[ ] JavaScript files exist (/js, assets, etc.)
[ ] Major image directories exist (/images, /assets/img, etc.)
[ ] /free-bjj-intro-tannersville-ny page exists
[ ] /options-pricing page exists
[ ] /schedule page exists
[ ] Total file count recorded in verification.txt
[ ] Total backup folder size recorded in verification.txt
```

---

## 5. Emergency rollback

Stop an interrupted upload and identify which paths changed. With Sandy’s authorization, restore the affected files from the verified backup. Review newly introduced paths separately before removing any. Record the restored paths, backup, and any live observations. Keep the remote deployment workflow disabled.

## 6. Helper Script Reference

A helper Python or Bash script may be used locally to verify downloaded backup file counts:

```bash
# Example backup verification count check:
find /home/twizss/SenseiSandy-Backups/2026-08-05-pre-stabilization/public_html -type f | wc -l
```
