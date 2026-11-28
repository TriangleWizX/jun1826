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

For several unreleased commits, compare the last known live source with the final target. Use a release commit covering that complete delta, or reconcile the generated outputs across the range, including shared dependencies, against the final build. A final commit that touches only some routes will map only part of the release. Resolve any missing mappings before upload. An optional preview adds `--dry-run` to the same commit, directory and path arguments.

By default the helper rotates eligible old remote archives and verifies a new backup before upload. It uploads assets before HTML, retries disconnected transfers and renames each temporary remote file into place. The release as a whole can therefore finish partially. For an optional remote backup inventory use `npm run deploy -- --qa-backups`. Adding `--cleanup` changes remote retention and requires authorization.

Record the payload and upload result. If live verification is chosen, record what was observed separately. For rollback, restore the affected paths from their known-good bytes through the authorized local procedure, and account separately for paths first published by the release. See [Backup and rollback](BACKUP_AND_ROLLBACK.md).
