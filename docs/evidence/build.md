# Build evidence

## Implemented slice

The validation prototype implements one deliberately narrow provider-to-client record:

1. Create a project with a name, client, scope, and initial milestone.
2. Record and resolve a change request.
3. Record delivery evidence as a timeline note.
4. Record client approval only after a delivery event exists.

The application is local-first, responsive, keyboard-accessible, and includes safe demonstration data. It uses no external connector because the core prototype does not need one.

## Non-goals retained

Payments, messaging, real client sharing, logins, contracts, legal enforceability, AI decision-making, analytics, and external storage are intentionally excluded. This keeps the first test focused on whether a clearer timeline reduces ambiguity.
