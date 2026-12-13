# Rad Review

A static radiography study dashboard for SUNY Orange students. Serve the repository root with `python3 -m http.server 3000 --bind 127.0.0.1`. GitHub Pages can publish the root of main directly. No build step is required.

## Publishing content

Use [the question prompt](QUESTION-FORMAT.md) with your course materials. Store each JSON array under data, then add its path relative to data to [banks.json](data/banks.json), e.g. `["pre/rad-101/the-grid/grid-cutoff.json"]`. Use unique stable IDs, exact course codes like RAD 101 and unit names matching [classes.json](data/classes.json). Add units to the comma-separated list for the course. Only listed files are loaded. Keep the bank empty until reviewed questions are available.

Projection summaries live in data/guides/projections.json. In data/media.json each part/view key maps to a positioning image and a radiograph from images, in that order. An empty first filename allows a radiograph alone.

## Accounts

The Google client in cloud-config.js requires an authorized JavaScript origin for the Pages host. The existing Apps Script deployment must accept Google credentials, validate audience and nonce, isolate users by subject, and support revision-checked load/save with preferences.radReview preserved. Confirm on a signed-in browser by bookmarking a guide and checking it on another device. See privacy.html for storage details.
