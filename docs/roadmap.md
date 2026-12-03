# Product roadmap

This roadmap uses evidence gates. Dates are relative to the start of the challenge; a later stage cannot begin merely because time has passed.

## Days 1-5: Understand

- Recruit 10 eligible participants and obtain voluntary consent for anonymised notes.
- Run the interview protocol without pitching the solution first.
- Record findings, disconfirming evidence, and a build/pivot decision.

**Exit gate:** all four thresholds in `docs/research/discovery-protocol.md` are met.

## Days 6-8: Plan

- Define one primary user and one end-to-end job.
- Create a clickable prototype and test it with at least three participants.
- Record architecture, privacy boundaries, success metrics, and feature exclusions.

**Exit gate:** at least 80% of testers complete the prototype without help and understand its current project status.

## Days 9-18: Build

- Build only the provider-to-client approval journey.
- Use local-first demonstration data and responsive, accessible UI.
- Commit small, reviewable changes with tests beside each business rule.

**Exit gate:** the primary flow works with seeded data on desktop and mobile.

## Days 19-23: Test

- Add unit, integration, and browser coverage for primary and failure paths.
- Test keyboard navigation, focus order, error recovery, and small-screen layouts.
- Fix defects found during testing; preserve the evidence.

**Exit gate:** automated checks pass and the release checklist has no unresolved high-severity issue.

## Days 24-26: Review

- Open a pull request for an independent code/product review.
- Address valid findings or document evidence-based rejections.
- Re-test after fixes.

## Days 27-30: Document, ship, automate

- Publish setup instructions, architecture, privacy boundaries, limitations, and demo data.
- Deploy the exact tested commit to a live URL.
- Add a working GitHub Actions pipeline. Add scheduled checks only when they provide continuing value.
- Complete one evidence document for every required lifecycle stage.

