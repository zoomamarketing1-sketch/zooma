# Preview Provider Verification

This document details how external providers must be verified during the Phase 5 Preview Deployment.

## 1. Resend (Email)
- **Verified Sending Domain**: Confirm `preview.zooma.io` (or your domain) is verified in the Resend dashboard.
- **Provider Message ID**: Verify that when a magic link is sent, the provider's Message ID is correctly stored in the logs/audit tables.
- **Webhook Raw-Body**: Test the webhook endpoint by firing a test event from Resend and validating the raw-body signature passes cleanly.
- **Fail-Closed**: If Resend is disconnected, the system must error gracefully without exposing raw tokens.

## 2. Upstash (Rate Limiter)
- **Distributed Enforcement**: Ensure requests from different IPs increment the limits properly.
- **Privacy-Safe Key Hashing**: Upstash should only store hashed keys (`sha256(email + pepper)`), never plain-text emails.
- **Timeout/Failure Handling**: If the Upstash REST endpoint times out, the system must fail CLOSED for sensitive actions.

## 3. S3 / Cloudflare R2 (Storage)
- **Private Bucket**: The bucket must explicitly block public access.
- **CORS Policies**: Restrict CORS to `https://preview.zooma.io` to prevent cross-origin theft of signed URLs.
- **Tenant-Prefixed Keys**: Files must be uploaded to paths matching `tenant_id/random_uuid`.
- **Signed URL Bounding**: Verify download links expire within 5-15 minutes (or as configured).
