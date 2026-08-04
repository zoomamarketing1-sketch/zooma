# Separated Login Threat Model

## 1. System Overview
The Zooma application has transitioned from a unified login architecture to a separated login portal architecture.
This isolates the authentication boundaries into four distinct domains:
- Client Portal (`/login`)
- Staff Portal (`/staff/login`)
- Sales Portal (`/sales/login`)
- Admin Portal (`/admin/login`)

## 2. Identified Threats & Mitigations

### 2.1 Cross-Portal Credential Stuffing
**Threat:** An attacker uses compromised credentials from the Client Portal on the Admin Portal.
**Mitigation:** The authentication contexts strongly validate membership constraints. An admin attempt with a client-only credential will return a generic error: "تعذر تسجيل الدخول باستخدام هذه البيانات." (Authentication failed with these credentials) preventing enumeration.

### 2.2 Privilege Escalation via Shared Cookie
**Threat:** A user logged into the Client Portal attempts to access `/admin/*` routes using the same session cookie.
**Mitigation:** Route contexts are strictly enforced by `src/proxy.ts` and `require[Role]Context()` guards. A valid session is rejected if the token lacks the requisite `role` claim.

### 2.3 Enumeration Attacks
**Threat:** Attempting to brute-force usernames by observing error messages.
**Mitigation:** All portals use the exact same generic error message ("تعذر تسجيل الدخول باستخدام هذه البيانات.") for any failure (invalid username, invalid password, inactive account).

## 3. Residual Risks
- The underlying authentication service still processes all requests. Rate-limiting is essential at the ingress layer to prevent volumetric attacks against the separated endpoints.
