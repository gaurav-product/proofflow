# Review evidence

## Latest review

The review found that an old delivery could be approved after a later change, multiple unresolved changes could be collapsed into one decision, demo loading replaced saved records, and dialog cancellation could trigger form validation. The implementation now requires delivery after the latest change, limits open changes to one, adds demo records without replacing existing projects, and allows cancellation without validation. Automated regression coverage and a browser retest were completed; see `test.md`. The browser retest also found an enabled change button during an open change, which was corrected subsequently.

## Internal review — 5 December 2026

### Findings addressed

- **Approval without delivery:** prevented in `approveProject` and covered by a test.
- **Duplicate approval:** prevented and covered by a test.
- **Ambiguous workflow state:** one derived status is visible in both the project list and detail view.
- **Sensitive-data overreach:** the prototype stores only what a visitor enters locally and has no network client code.
- **Misleading claims:** interface copy and README state that the record is not legal, payment, or messaging infrastructure.

### Open review items

- Local browser rendering must be verified manually because automated browser access to the local server was unavailable in this workspace.
- Prototype usability has not been validated with participants; the documented discovery and prototype-test gates remain open.
- Local storage is suitable only for a validation prototype; a real product would need consent, authentication, access controls, retention policy, and export/deletion design.
