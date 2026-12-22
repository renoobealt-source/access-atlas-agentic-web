# Access Atlas

A campus accessibility resource comparison prototype. It helps students compare recorded access features, estimated walking time, review dates and limitations without entering a diagnosis.

## Run locally

Install Node.js 22 or newer, then run `npm start` in this folder. Open http://127.0.0.1:8080/. No dependencies are required. Run `npm test` for the unit tests.

Choose access features, select two or three spaces and compare their records. Open a map pin or Details for source notes. The English/Vietnamese switch translates the main interface and feature labels. Place names, source notes and some controls remain in English.

## Data

The six bundled spaces, map and source names are fictional examples. They must not be used for real navigation. Open Campus dataset to download a sample JSON file, edit it and import public facilities records. Imports are validated and kept in the current tab only. Refreshing restores the demo data. Use no personal or confidential information.

Each record needs an id, name, type, zone, hours, checked date in YYYY-MM-DD format, source, notes, caution, minutes, x, y and features. Coordinates are schematic percentages from 5 to 95. Supported feature IDs are `step-free`, `lift`, `quiet`, `accessible-wc`, `assistive-tech` and `hearing-loop`. Missing features mean unverified. The ranking prioritizes recorded matches, then recent sources and walking time. A review older than 90 days is marked older.

## Agent network

`agent-manifest.json` publishes the network and site actions. `access.network.json` describes the guide, matcher and evidence reviewer. The actions in `site-actions.js` use the same search and comparison functions as the interface. The reference browser runtime is in `runtime/`.

The optional AI console uses a visitor-provided model key. Configure it in the console settings. Requests and relevant records go to the selected provider. The reference runtime can save keys in browser storage, so use a restricted key and remove the saved setup afterward. The ordinary comparison interface works without a key.

## Testing

Six unit tests cover matching, filters, unknown features, comparisons, audit records and import validation. The contest's public checker passed locally with `--local-site --scripted-only`. The real model check was skipped. Public HTTPS hosting and a real provider request still need verification.

The contest checker is available at https://github.com/cognizant-ai-labs/agentic-web/tree/main/conformance . From that repository, run `node conformance/check_site.mjs https://YOUR-SITE/` for the public check. A provider key may be required for its real-model check. Never commit a key.

## Hosting

Deploy this folder as a static site on an HTTPS host. Serve all JSON and JavaScript files with their normal MIME types and allow cross-origin GET requests for public agent artifacts. The included `_headers` file supplies CORS headers on hosts that support it. For other hosts, configure equivalent headers. After deployment, verify the manifest, network and site actions load at the published URL.

## Attribution and contest preparation

The browser runtime is copied from the Cognizant agentic-web repository's guesthouse example and retains its Apache 2.0 license in `runtime/LICENSE.txt`. Its modifications are documented in `runtime/README.md`. The reference repository is https://github.com/cognizant-ai-labs/agentic-web . The interface, example records and comparison logic were developed for this prototype with AI assistance.

The entrant must review the official rules, contribute their own ideas and creative work, and accurately describe their role and any assistance. The rules require a public site, screenshots and a public YouTube demonstration featuring the entrant explaining the project. This package has not been submitted.
