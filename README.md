# CivicTrace

An offline decision explorer for public accountability. Open [docs/index.html](docs/index.html) in a browser. No installation, accounts, telemetry or network requests. [Open the published explorer](https://jrgoedmakers.github.io/civictrace/).

## Presidential candidates

[Search by name, party and year](https://jrgoedmakers.github.io/civictrace/#president). The 2028 list refreshes daily from the FEC candidate master file for the current reporting cycle. The 2024 list is an archive from the 2024 file. We select the presidential office, matching election year and [FEC status C or F](https://www.fec.gov/campaign-finance-data/candidate-master-file-description/). A listing does not establish current campaigning, nomination, eligibility or ballot access. Party affiliation is self-reported. The site stores only the FEC ID, name, party and status for each candidate. Mailing addresses are discarded.

Run `python3 -B president.py` and `python3 -B test_president.py` to refresh and check the candidate records. If the FEC download fails, the scheduled build keeps the last successful candidate snapshot and its visible check date.

## U.S. House records

Search by surname or Bioguide ID and select a representative to compare ten recent votes and five historical votes. State and party filters reflect the selected vote. For members absent from that record, the most recent available affiliation in the sample is displayed. “No entry” is separate from “Not Voting”. Yes combines Aye and Yea, and No combines No and Nay. Individual entries preserve the Clerk’s wording.

The five fixed examples cover 2025 House decisions on [S. 5](https://clerk.house.gov/Votes/202523), [H.R. 1 passage](https://clerk.house.gov/Votes/2025145), [H.R. 1 Senate amendment concurrence](https://clerk.house.gov/Votes/2025190), [H.R. 3633](https://clerk.house.gov/Votes/2025199) and [H.R. 4405](https://clerk.house.gov/Votes/2025289). It does not represent a complete voting record or measure promise fulfillment.

The five original XML files in sources/ are snapshots from the Office of the Clerk. Each vote links to its original XML and public record. The JSON download maps Bioguide IDs to [name, party, state, vote]. Counts follow [yes, no, present, not voting]. To update, replace the relevant XML from the linked source and rebuild. house.py validates the year, Congress, roll number, unique member IDs and all four totals before publishing. Report corrections with the roll number, member ID and official reference.

## Daily refresh

The publisher runs a user systemd timer at 07:15 local time with catch-up on login. It needs the computer online, an active user manager, working GitHub CLI authorization, and a clean, synchronized main checkout. Two retries follow failures at 30-minute intervals. Inspect with `systemctl --user status civictrace.timer` and `journalctl --user -u civictrace.service`. Run now with `systemctl --user start civictrace.service`. Pause with `systemctl --user disable --now civictrace.timer`. Timer files are in schedule/ and assume ~/Work/civictrace.

Every run reads the [Clerk index](https://clerk.house.gov/Votes/MemberVotes) and rechecks the ten latest individual XML records, including revisions. recent.json stores the rolling snapshot and last successful UTC check date. Older daily snapshots are available in Git history. This is a sample, not a complete archive. A new date updates the visible check even when no votes were held. The updater stops on invalid totals, nonstandard ballots, stale index or failed tests. The last published version stays available. A successful push triggers GitHub Pages.

To refresh locally without publishing run `python3 -B update.py`, `python3 -B test_update.py`, then build and test below. The scheduled job publishes only presidents.json, recent.json and docs/index.html.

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

The demo uses invented excerpts. Before accepting real promise histories, add durable primary-source links, archive snapshots, jurisdiction and document IDs, signed edition manifests, explicit vote dispositions, independent review and a public correction history. Keep allegations and causal interpretations out of factual event rows. A hearing preceding a vote cannot establish its effect. No automated political judgments, forecasts or public submissions are enabled.

For contributions, open a pull request with a fictional fixture, expected result and passing tests. Do not include personal data or secrets.

Licensed under AGPL-3.0-only. See LICENSE.
