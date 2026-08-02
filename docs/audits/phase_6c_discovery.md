# Phase 6C Discovery: Security Operations, WAF, Fraud Detection and Blocking

## Existing Landscape

### Reusable Models and Services
- **`SecurityEvent`**: Existing schema has fields for `eventType`, `severity`, `riskScore`, `ruleId`, `ipHash`, `deviceSessionId`, etc. It tracks events well.
- **`AuthenticationAttempt` & `AuthenticationBlock`**: Exist for auth-level throttling and tracking failures.
- **`AccountSecurityState`**: Tracks `emailVerified`, `suspiciousRisk`, `lockedUntil`.
- **`DeviceSession`**: Acts as a first-party random identifier.
- **`AuditEvent`**: Standard tracking for actions taken by users or staff.
- **`src/lib/security/rate-limit.ts`**: Contains generic `UpstashRateLimiter` and `InMemoryRateLimiter` implementations capable of taking arbitrary keys, which can be adapted.
- **Middleware**: Currently implements a basic presence check for `zooma_session`.

### Missing Models (To Be Created or Extended)
- **`SecuritySignal`**: Need a schema to capture distinct rule evaluation signals over time with expiration bounds to prevent permanent low-confidence accumulation.
- **`SecurityBlock`**: The `AuthenticationBlock` must be generalized or superseded by a global `SecurityBlock` supporting `scopeType` (IP, Device, User, combination) and `blockType` (SITE, AUTH, UPLOAD, CONVERSATION).
- **`BlockAppeal`**: Needed to manage the appeal lifecycle for blocked users.
- **`EdgeProviderSyncLog`**: (Optional / Outbox) We can use `OutboxEvent` for Vercel Firewall synchronization, or a dedicated sync model.

### Security Boundaries
- **Layer 1 (Edge Protection)**: Vercel Firewall (simulated via an adapter) to drop traffic at the edge.
- **Layer 2 (Application Engine)**: The database is authoritative. Enforces application-level rules, fraud detection, combined block scopes.
- **Enforcement Layers**: Next.js Middleware (early rejection), API Routes / Server Actions (strict validation against active blocks).

### Threat Model
1. **Credential Stuffing / Password Brute Force**: Repeated auth attempts. Signal: Auth failures. Response: `AuthenticationBlock` (Temp).
2. **OTP Brute Force / Account Enumeration**: High OTP requests. Signal: Request velocity. Response: Rate limit + IP Block.
3. **Session Replay / Theft**: Sudden IP/UA changes with impossible travel. Signal: Context shift. Response: Require Step-up / Revoke Session.
4. **Cross-Tenant & Role Escalation**: Accessing resources outside membership. Signal: Tenant mismatch. Response: Block operation, Medium/High SecurityEvent.
5. **Admin Route Probing**: Unauthorized access to `/admin/*`. Signal: 403 spikes. Response: Temp IP Block.
6. **File Upload Abuse & Spam**: Malicious payloads or mass messages. Signal: Attachment velocity / rejection. Response: Conversation/Upload block.
7. **Internal Staff Misuse**: Staff accessing many unrelated clients or bulk downloads. Signal: Access anomaly. Response: Elevate risk, notify, require step-up.
8. **Automated Scraping / Bot Traffic**: High velocity requests across routes. Signal: Velocity. Response: Rate Limit / Edge Block.

### Migration Requirements
- Create `SecurityBlock` table to handle global blocking and supersede `AuthenticationBlock`.
- Create `SecuritySignal` table to store short-lived risk signals.
- Create `BlockAppeal` table for managing appeals.
- Create security specific permissions in canonical seed.
- Update `OutboxEvent` processor logic for firewall syncing.

### External-Provider Limitations
- **Upstash Redis**: Fail-closed for sensitive operations, fail-open for generic public content (if applicable). Network latency must not hold DB transactions open.
- **Vercel Firewall**: External API calls cannot be guaranteed during a database transaction. Will use eventual consistency via the Outbox pattern. Test/Noop adapters will be used in development.

### Risks and Assumptions
- **IP spoofing / trust**: We assume the immediate reverse proxy (Vercel) correctly populates trusted IP headers (`x-forwarded-for`). We will build a central extractor avoiding arbitrary header spoofing.
- **Performance**: High volume of denied requests could fill DB with `SecurityEvent`s. We will implement deduplication (e.g., updating a `lastSeenAt` and `count` on a recent duplicate event).
- **Cookie Security**: `DeviceSession` relies on a secure, HTTP-only cookie.

## Implementation Strategy
1. **IP Resolution & Infrastructure**: Build the trusted IP extractor and digesting utility.
2. **Database Migration**: Add `SecurityBlock`, `SecuritySignal`, `BlockAppeal`, and adjust `SecurityEvent` for deduplication.
3. **Core Engines**: Build the Risk Assessment Engine, Rules Engine, and Security Signal aggregator.
4. **Enforcement Implementation**: Integrate blocks into Middleware and API/Server actions.
5. **Edge Firewall**: Implement the EdgeFirewallProvider interface and Outbox sync.
6. **Command Center**: Build the Admin Security dashboard and Appeal review.
7. **Testing**: Write comprehensive specs for rate limiting, edge simulation, and block enforcement.
