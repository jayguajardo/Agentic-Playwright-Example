---
name: clean-up
description: clean-up: post-merge GitHub cleanup for the Playwright Testing repo. Use after a PR has been merged to delete the merged feature branch locally and on origin, sweep for stale or unused branches, check for uncommitted changes and stashes, and close leftover Playwright Chromium browsers. Use when the user says "clean up", "cleanup", "clean up branches", or "clean up after merge".
---

# clean-up

Run these steps in order from the repo root. Safe by default: delete only branches git confirms are merged, never discard uncommitted work, and never close or merge a PR. Do not ask the user anything inside these steps. Where a step can't finish safely, leave that item alone and list it in the step 9 report. Only ask the user about something outside these 9 steps that needs clarification.

## 1. Confirm the PR is merged

- Identify the branch to clean up: the current branch if it is not `main`, otherwise the branch named by the user or the most recent merged PR (`gh pr list --state merged --limit 5`).
- Check its PR state: `gh pr view <number-or-branch> --json state,mergedAt,headRefName`.
- If the PR is **not** `MERGED`, stop. Do not delete the branch, because deleting the head branch of an open PR closes it. Report the state in step 9.

## 2. Check for uncommitted changes and stashes

- `git status --short`. If there are changes, stop the cleanup and list them in step 9. Do not run `git checkout --`, `git reset --hard`, `git clean`, or `git stash drop` to clear them.
- `git stash list`. Report any stashes in step 9. Do not drop them.

## 3. Update main

- `git checkout main`
- `git pull --ff-only origin main`. If this fails, stop and report in step 9. Do not force anything.

## 4. Delete the merged branch locally

- `git branch -d <branch>` (lowercase `-d` only; it refuses unmerged branches). If git refuses, leave the branch and report it in step 9. Never use `-D`.

## 5. Delete the merged branch on origin

- `git push origin --delete <branch>`. If it reports "remote ref does not exist", the branch was already removed (GitHub can delete it on merge), so treat that as done.

## 6. Prune and verify

- `git fetch --prune origin`
- Confirm `git branch -a` shows only `main` and any branches the user keeps. Confirm `git status --short` is empty.

## 7. Sweep for stale or unused branches (report only)

- Local branches already merged into main: `git branch --merged main` (excluding `main` and the current branch). These can be deleted with `-d` when the user says so.
- Local branches whose upstream is gone: `git for-each-ref --format='%(refname:short) %(upstream:track)' refs/heads` and look for `[gone]`.
- Remote branches already merged: `git branch -r --merged origin/main`, excluding `origin/HEAD` and `origin/main`.
- Open PRs that still reference a branch: `gh pr list --state open --json number,title,headRefName`.
- Branches not merged and with no open PR are **not** deleted. List them in step 9 as left in place.

## 8. Close leftover Playwright browsers

- List Chromium processes launched by Playwright. Only the ones under the `ms-playwright` folder count, so the user's own Chrome is never touched:
  `Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" | Where-Object { $_.ExecutablePath -like '*ms-playwright*' }`
- Stop only those processes (`Stop-Process -Id <pid> -Force`), then recount and confirm 0.

## 9. Report

Give a short summary:

- PR number and state
- Branches deleted, locally and on origin
- Stale or unmerged branches left in place, with the reason
- Uncommitted changes or stashes found (left untouched)
- Playwright browsers closed (count) or none found
- Anything that was left in place and why (no decisions requested inside the steps)

Leave `test-results/`, `playwright-report/`, and other git-ignored output alone. Mention them only if they are large or look wrong.
