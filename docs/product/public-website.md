# Public Website (Phase 2)

## Architecture
The marketing site is completely decoupled from the portal applications. It lives inside the `(public)` route group to prevent layout collisions.

## Key Routes
- `/`: Homepage with core value proposition.
- `/services`, `/launch-package`: Product offerings.
- `/book`: Server-Action powered lead capture.
- `/login`: Secure magic-link request portal.

## Business Approvals Pending
- **Legal**: `/privacy` and `/terms` are placeholder templates. Need official business legal text.
- **Launch Package Terms**: Need clarification on hosting/domain ownership and exact revision limits.
