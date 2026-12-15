# CivicTrace

An offline decision explorer for public accountability. Open [docs/index.html](docs/index.html) in a browser. No installation, accounts, telemetry or network requests. [Open the published explorer](https://jrgoedmakers.github.io/civictrace/).

## U.S. House records

Search by surname or Bioguide ID and select a representative to compare five recorded votes. State and party filters reflect the selected vote. For members absent from that record, the most recent available affiliation in the sample is displayed. “No entry” is separate from “Not Voting”. Yes combines Aye and Yea, and No combines No and Nay. Individual entries preserve the Clerk’s wording.

This fixed, illustrative selection covers 2025 House decisions on [S. 5](https://clerk.house.gov/Votes/202523), [H.R. 1 passage](https://clerk.house.gov/Votes/2025145), [H.R. 1 Senate amendment concurrence](https://clerk.house.gov/Votes/2025190), [H.R. 3633](https://clerk.house.gov/Votes/2025199) and [H.R. 4405](https://clerk.house.gov/Votes/2025289). It does not represent a complete voting record or measure promise fulfillment.

The source XML files in sources/ are snapshots from the Office of the Clerk. Each vote links to its original XML and public record. The JSON download maps Bioguide IDs to [name, party, state, vote]. Counts follow [yes, no, present, not voting]. To update, replace the relevant XML from the linked source and rebuild. house.py validates the year, Congress, roll number, unique member IDs and all four totals before publishing. Report corrections with the roll number, member ID and official reference.

## Try the separate fictional demo

1. Select Fictional demo and open Housing. Expand the pledge and compare the committee amendment with its previous wording. The auditor reports 360 homes, reaching 72% of the pledge and 90% of the revised target.
2. Export JSON. Open the verifier and select the file. Edit a quote in a copy and verify again to see the mismatch.
3. Search for “parks”. Missing outcomes stay unknown. Draft an amendment and download it before leaving. Drafts live in memory only.

## Build and publish

Use Node.js 22 or newer and Python 3.10+ with an English date locale. Run `node build.mjs` after changing records.json, protocol.mjs or template.html. Run `node test.mjs` and `node browser-test.mjs` (set CHROME to your Chrome executable). Commit the generated docs/index.html. For GitHub Pages select main and /docs in Pages settings. The HTML also runs directly from disk or on localhost.

## Fictional demo only — CT1 exchange format

Each exported decision has id, topic, title, unit, events, hashes and head. An event is an array of ISO calendar date, stage, actor, source label and excerpt. Promise, Proposal, Amendment and Outcome add an integer quantity. Only increasing-is-better targets in a single unit are supported. The first event is the pledge. The last proposal or amendment sets the latest target. The last outcome determines pledge status. Votes in this pilot represent adoption only. Percentages round to whole numbers for display. Status uses raw counts.

Starting with an empty previous hash, encode each array
`["CT1",id,topic,title,unit,previousHash,event]` using JavaScript JSON.stringify and UTF-8. Append the lowercase hexadecimal SHA-256 digest to hashes and use it as the next previousHash. The final digest is head. The browser checks the full chain against the bundled edition, including the final digest to detect truncation. It cannot detect replacement of the trusted app itself. Hashes provide no independent signature or fact verification.

## Scope and contributions

The demo uses invented excerpts. Before accepting real promise histories, add durable primary-source links, archive snapshots, jurisdiction and document IDs, signed edition manifests, explicit vote dispositions, independent review and a public correction history. Keep allegations and causal interpretations out of factual event rows. A hearing preceding a vote cannot establish its effect. No automatic updates, automated political judgments, forecasts or public submissions are enabled.

For contributions, open a pull request with a fictional fixture, expected result and passing tests. Do not include personal data or secrets.

Licensed under AGPL-3.0-only. See LICENSE.
