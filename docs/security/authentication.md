# Authentication

## Current Status
- **Implemented**: Opaque session storage (token hashing).
- **Implemented**: Magic Link DB handling (hashes).
- **Deferred**: Email dispatch for Magic Links. WebAuthn/TOTP.
- **Known Limitations**: MFA is prepared at schema level but enrollment flow is deferred.
