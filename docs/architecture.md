# Architecture

ProofFlow is a dependency-free static web prototype.

```text
Browser
  ├── public/index.html      Accessible application shell and dialogs
  ├── src/app.ts             UI state, rendering, localStorage persistence
  └── src/domain.ts          Project timeline rules and status derivation
          └── localStorage   Browser-only project records
```

`scripts/build.mjs` copies the static shell plus the browser-compatible TypeScript sources to `dist/`. No server, account, database, analytics, payment system, email provider, or client data is involved. `scripts/serve.mjs` is a local convenience server only; it does not persist or transmit records.

## Trust boundaries

- The browser owns all sample and user-entered records through `localStorage`.
- The app presents a chronological record but does not assert that any event is legally binding.
- Clearing browser data deletes local records; the app intentionally has no recovery mechanism.
