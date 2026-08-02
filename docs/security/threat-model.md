# ZOOMA Platform - Threat Model

## Protected Assets
- **PII:** Client contact information, identities.
- **Financial Data:** Quotes, Invoices, Payment Provider References.
- **Business Logic:** Projects, Content workflows, Lead statuses, Approval workflows.
- **System Secrets:** Session tokens, Magic Link Tokens, MFA Credentials.
- **Files:** Client uploads, private attachments.

## Actors
- **Guest / Unauthenticated User:** Can view public website.
- **Client (CLIENT_OWNER, CLIENT_MEMBER):** Can view/manage their specific tenant's data.
- **Sales Agent (SALES_AGENT):** Can view assigned leads, deals.
- **Operations (OPERATIONS_MANAGER, CONTENT_CREATOR):** Can view multiple tenants, process workflows.
- **Super Admin (SUPER_ADMIN):** Full system access (cross-tenant via privileged context).

## Trust Boundaries
- **Public Website vs Core Platform.**
- **Tenant A vs Tenant B.**
- **Internet vs Application Server.**
- **Application Server vs PostgreSQL.**

## Entry Points
- Next.js API Routes (`/api/*`).
- Server Actions (form submissions).
- File Upload Endpoints.

## Likely Abuse Cases
1. **Tenant Breakout / IDOR:** A client attempts to read/modify another client's project by changing `projectId` in the URL or payload.
2. **Privilege Escalation:** A Sales Agent attempts to modify their role or assign unassigned leads.
3. **Session Replay / Fixation:** Attacker steals an HTTP session token or re-uses an old Magic Link.
4. **Mass Assignment:** Attacker sends unexpected fields (e.g., `tenantId`, `role`) in a generic update request.
5. **Malicious File Upload:** Uploading a script disguised as an image to achieve XSS.

## Mitigations
- **Tenant Isolation:** All data access functions strictly enforce `tenantId`.
- **RBAC Server-Side:** Server actions and API routes call `authorize(context, resource)` before operating.
- **Opaque Sessions:** Tokens stored securely in HTTP-only, Secure cookies. DB stores hashes.
- **Zod Validation:** All inputs strictly validated, rejecting unknown fields.
- **Secure File Abstraction:** Files stored in private S3 buckets. Original extensions ignored; MIME validated. Signed URLs used for access.
- **Rate Limiting:** Login, Magic Links, API limits enforced via provider.

## Accepted Residual Risks
- Denial of Service (DoS) at the infrastructure level (mitigated by CDN/WAF outside the app scope).
- Social engineering of Sales Agents (mitigated via Audit Logging and MFA).
