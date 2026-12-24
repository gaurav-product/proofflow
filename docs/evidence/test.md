# Test evidence

## Latest local review

`npm test`: 8 tests passed, 0 failed. `npm run build`: passed. The added regression verifies that a later change invalidates earlier delivery and that overlapping open changes are rejected. Dialog cancellation and non-destructive demo loading still need browser verification on the updated release.

## Automated checks — 5 December 2026

| Check | Result | Evidence |
| --- | --- | --- |
| `npm test` | Passed | 4 tests passed, 0 failed. |
| `npm run build` | Passed | Static `dist/` output created. |
| Local HTTP preview | Limited | The runtime reported a local server URL, but a separate execution boundary could not connect to `127.0.0.1:4173`; no browser-rendering claim is made. |
| Deployed browser flow | Passed | On the public GitHub Pages deployment, loaded safe demo data, recorded delivery, and recorded approval. The status progressed to Approved and duplicate approval was disabled. |

## Covered business rules

- Required project fields are rejected when blank.
- New records receive an initial timeline event.
- Blank change or delivery notes are rejected.
- Approval cannot be recorded before delivery.
- Duplicate approval is rejected.
- The end-to-end state progresses from scope to change to delivery to approval.

## Remaining manual test plan

Before any public product claim, run the prototype with at least three eligible participants. Observe whether each person can identify current status and complete the intended action without help; record completion and confusion points in anonymised notes.
