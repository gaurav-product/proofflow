# Repository Guidelines

## Purpose and stage

ProofFlow is an evidence-first project for independent service businesses. It begins with validated discovery, then earns each product feature through user research and usability testing. Do not treat a feature idea as a user need without recorded evidence in `docs/research/`.

## Project structure

`docs/research/` contains anonymised interview notes, competitor analysis, and findings. `docs/evidence/` maps actual work to the challenge lifecycle. When implementation begins, keep application code in `src/`, unit tests in `tests/`, browser tests in `e2e/`, and public assets in `public/`. Do not commit real client data, access tokens, recordings, or screenshots containing personal information.

## Development and verification

Document every new command in `README.md` once tooling exists. Expected checks will include unit tests, type checks, a production build, and a browser test of the provider-to-client approval journey. Do not report a check as passing unless it was run and its output is recorded in the appropriate evidence document.

## Style and product rules

Use TypeScript, clear domain names, small focused modules, and accessible semantic HTML. Prefer explicit states over clever abstractions. All task-critical flows need keyboard access, visible focus, meaningful error messages, mobile layouts, empty states, and recoverable actions. Never imply legal enforceability, payment collection, or automated communication that the product does not provide.

## Changes and reviews

Use focused lower-case commits such as `docs: add interview protocol` or `feat: record milestone approval`. Link meaningful decisions to research or test evidence. Pull requests must describe the user problem, changed behavior, tests run, privacy impact, and screenshots for visual changes. Fix review findings or document why they were rejected.

