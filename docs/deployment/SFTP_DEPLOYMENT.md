# SFTP Deployment Guide

## Overview

SenseiSandy.com is hosted on Namecheap shared hosting via cPanel and deployed via SFTP.
Sandy gives the word for local commit and deployment. Audits and pull request checks are optional.

---

## Safety Requirements

* **No Automatic Upload-on-Save**: `uploadOnSave` MUST remain `false` in `.vscode/sftp.json`.
* **No Remote Deletion by Default**: Synchronization with remote deletion enabled by default is prohibited.
* **Credentials Kept Local**: Do NOT commit `.vscode/sftp.json` or host credentials to Git. Use `.vscode/sftp.example.json` as a reference template.

---

## Configuration Setup (Local Only)

1. Copy `.vscode/sftp.example.json` to `.vscode/sftp.json`.
2. Fill in the SFTP host, port, username, password, and remote path (`/home/username/public_html`).
3. Verify `.vscode/sftp.json` is listed in `.gitignore`.

---

## Upload & Deployment Procedure

Use `npm run deploy -- --commit <sha>` locally after Sandy authorizes the release. The mapper uses the paths changed in that one commit and uploads bytes from the final generated tree. Use `--dist-dir <directory>` to select an isolated build. Repeat `--only <deploy-relative-path>` to narrow the intended payload. Supply only known, approved generated paths.

For several unreleased commits, preview the net changes from the last known live source to the commit used to build the final output.

```bash
npm run deploy -- --range <base>..<target> --dist-dir <final-build> --dry-run
```

Replace the placeholders with the two commit refs and the generated directory. The report includes the resolved commits, the ordered payload, and paths to reconcile for removals, renames, or missing output. It runs locally without an SFTP connection. Repeat `--only` to narrow the preview. Review the full preview first when establishing release coverage.

For upload, reconcile the previewed paths with a release commit that covers the complete delta. Preview that commit with the same generated directory and exact path filters before the authorized upload. Reconcile any difference between the two previews, including redirects or retired paths. A range preview reports the mapper’s findings for the build supplied by the operator.

By default the helper rotates eligible old remote archives and verifies a new backup before upload. It uploads assets before HTML, retries disconnected transfers and renames each temporary remote file into place. The release as a whole can therefore finish partially. For an optional remote backup inventory use `npm run deploy -- --qa-backups`. Adding `--cleanup` changes remote retention and requires authorization.

Record the payload and upload result. If live verification is chosen, record what was observed separately. For rollback, restore the affected paths from their known-good bytes through the authorized local procedure, and account separately for paths first published by the release. See [Backup and rollback](BACKUP_AND_ROLLBACK.md).
