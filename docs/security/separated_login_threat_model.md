# Separated Login Threat Model

## Assets
- User Credentials (Passwords, Sessions)
- MFA Pre-Auth Tokens
- Route Privacy

## Threats & Mitigations

| Threat | Mitigation | Status |
|--------|------------|--------|
| **Account Enumeration** | Consistent generic error messages ("Invalid credentials"), synthetic delay on magic link | Mitigated |
| **Open Redirect** | `safe-workspace-return-path.ts` validates `returnTo` matches expected workspace boundaries | Mitigated |
| **Credential Stuffing** | Rate-limiting at action layer, password pepper | Mitigated |
| **MFA Bypass** | Strict `MfaPreAuthTransaction` token binding, explicit policy checks | Mitigated |
| **Session Hijacking** | Secure, HttpOnly, SameSite=Lax cookies, strict validation in Contexts | Mitigated |
