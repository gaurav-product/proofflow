# ProofFlow

ProofFlow is a research-stage product exploring a simpler way for independent service businesses to create a shared, client-readable record of scope, milestones, delivery, and approval.

## Status

This repository deliberately starts with discovery evidence rather than unvalidated product claims. It now includes a **local-first validation prototype** of the proposed workflow; it is not evidence that the hypothesis has been proven. Interviews and usability tests still determine whether it should become a product.

## Run the prototype

Requires Node 22.6+ (no dependency installation is needed):

```bash
npm run build
npm start
```

Open `http://localhost:4173`. Use **Load demo** to explore safe sample data; records you create stay only in that browser's local storage. To run the domain tests:

```bash
npm test
```

When GitHub Pages is enabled for this repository, the same verified build is deployed by `.github/workflows/pages.yml` on every push to `main`.

**Live prototype:** https://gaurav-product.github.io/proofflow/

## Current prototype boundary

The prototype supports one project timeline: create a scope record, log and resolve a change, record delivery, and use an explainable invoice-readiness check before following up. It does not send messages, accept payments, collect personal data, claim legal enforceability, or share data with external services.

## Proposed user journey

1. A provider creates a project with scope and one milestone.
2. A future version could let the client open an approval page and respond; the current prototype has no sharing or client authentication.
3. The provider records delivery evidence for a milestone.
4. The client confirms acceptance.
5. Both parties can refer to one project timeline before payment follow-up.

## What ProofFlow is not

It is not accounting software, a payment processor, a lender, a legal-advice service, or a substitute for a contract. It will not scrape private messages or make claims about legal enforceability.

## Evidence-first development

Read [the discovery protocol](docs/research/discovery-protocol.md), [the product charter](docs/product-charter.md), and [the lifecycle evidence index](docs/evidence/README.md). Research findings, decisions, tests, reviews, releases, and automation will be documented as they happen.

## Privacy

The intended first release is local-first and uses demonstration data by default. Do not add real client data, credentials, or private interview recordings to this repository.

## Project evidence

The lifecycle evidence index lives in [`docs/evidence/README.md`](docs/evidence/README.md). For implementation detail, read the [architecture](docs/architecture.md), [test evidence](docs/evidence/test.md), and [release checklist](docs/evidence/release.md). The repository deliberately records what remains unvalidated rather than filling gaps with claims.

