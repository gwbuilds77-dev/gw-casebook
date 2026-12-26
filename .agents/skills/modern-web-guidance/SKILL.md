---
name: modern-web-guidance
description: Apply version-pinned Google Chrome Modern Web Guidance to GW Casebook frontend tasks involving HTML, CSS, browser JavaScript, accessibility, responsive UI, performance, or browser security. Skip content-only case edits, Python validation, CI, and Git operations.
---

# Modern Web Guidance for GW Casebook

This repository-local skill uses the official GoogleChrome/modern-web-guidance CLI, pinned to version 1.0.5. It does not install a runtime dependency or modify the public website.

## Workflow

1. Read the repository's `AGENTS.md` and `README.md`. Identify the relevant browser capabilities before editing.
2. From the repository root, use Node.js 22 or later and search each relevant capability with a short English query.

   ```sh
   npx --yes modern-web-guidance@1.0.5 search "responsive data table" --telemetry=false
   ```

3. Choose a relevant guide ID from the result and retrieve its guidance. For example:

   ```sh
   npx --yes modern-web-guidance@1.0.5 retrieve responsive-table --telemetry=false
   ```

   The example ID is for tables only. Use the IDs returned by the actual search for other tasks. Search again with a more specific query if necessary. If useful, include a related broader guide such as accessibility or performance.

4. Apply the relevant recommendations to the existing vanilla HTML/CSS/JS architecture. Check browser support, keyboard operation, responsive layouts, and recommended fallbacks. Prefer progressive enhancement over new dependencies. Do not introduce unrelated refactors or force an API into an unsuitable context.
5. Verify the change using the repository's quality checks and relevant browser tests. Briefly record which guidance informed the implementation and disclose any verification limits in the PR.

## Restricted environments

- If the registry is unavailable, retry using the cached exact version, for example:

  ```sh
  npx --offline --yes modern-web-guidance@1.0.5 search "responsive data table" --telemetry=false
  ```

- If neither the registry nor the cache is available, record the limitation and use accessible official references as appropriate. Do not claim the CLI ran or silently change versions.
- Keep telemetry disabled via the repository's `.mwgrc` and explicit flag. Use generic technical queries without project data, credentials, or personal information.
- Avoid broad legacy scans unless the task explicitly requests a modernization audit.
- Upgrade only through a separately reviewed PR after verifying the new version. Do not run an automatic installer or updater during ordinary development.

## Upstream

Official project: https://github.com/GoogleChrome/modern-web-guidance

Official documentation: https://developer.chrome.com/docs/modern-web-guidance

The upstream software is Apache-2.0 and its guide content is CC BY 4.0 unless otherwise indicated. This local skill is an integration workflow; upstream guides are retrieved on demand and are not copied into the repository.
