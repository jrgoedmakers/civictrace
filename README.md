# CivicTrace

An offline decision explorer for public accountability. Open [docs/index.html](docs/index.html) in a browser. No installation, accounts, telemetry or network requests. All examples are fictional. This project makes no claim of historical priority.

## Try it

1. Open Housing. Expand the pledge and compare the committee amendment with its previous wording. The auditor reports 360 homes, reaching 72% of the pledge and 90% of the revised target.
2. Export JSON. Open the verifier and select the file. Edit a quote in a copy and verify again to see the mismatch.
3. Search for “parks”. Missing outcomes stay unknown. Draft an amendment and download it before leaving. Drafts live in memory only.

## Build and publish

Use Node.js 22 or newer. Run `node build.mjs` after changing records.json, protocol.mjs or template.html. Run `node test.mjs`. Commit the generated docs/index.html. For GitHub Pages select main and /docs in Pages settings. The HTML also runs directly from disk or on localhost.

## CT1 exchange format

Each exported decision has id, topic, title, unit, events, hashes and head. An event is an array of ISO calendar date, stage, actor, source label and excerpt. Promise, Proposal, Amendment and Outcome add an integer quantity. Only increasing-is-better targets in a single unit are supported. The first event is the pledge. The last proposal or amendment sets the latest target. The last outcome determines pledge status. Votes in this pilot represent adoption only. Percentages round to whole numbers for display. Status uses raw counts.

Starting with an empty previous hash, encode each array
`["CT1",id,topic,title,unit,previousHash,event]` using JavaScript JSON.stringify and UTF-8. Append the lowercase hexadecimal SHA-256 digest to hashes and use it as the next previousHash. The final digest is head. The browser checks the full chain against the bundled edition, including the final digest to detect truncation. It cannot detect replacement of the trusted app itself. Hashes provide no independent signature or fact verification.

## Scope and contributions

The demo uses invented excerpts. Before accepting real records, add durable primary-source links, archive snapshots, jurisdiction and document IDs, signed edition manifests, explicit vote dispositions, independent review and a public correction history. Keep allegations and causal interpretations out of factual event rows. A hearing preceding a vote cannot establish its effect. No live parliamentary feeds, automated political judgments, forecasts or public submissions are enabled.

For contributions, open a pull request with a fictional fixture, expected result and passing tests. Do not include personal data or secrets.

Licensed under AGPL-3.0-only. See LICENSE.
