# Preview Smoke Tests

## Post-Deployment Smoke Tests
After deploying the Preview environment, the following areas must be verified:

### 1. Public Pages
- `GET /` (Home Page)
- `GET /book` (Booking form)

### 2. Portals
- `GET /login`
- `GET /portal` (Client Portal)
- `GET /admin` (Admin Portal)
- `GET /admin/audit`

### 3. Core Functionality
- **Database Connection**: Assessed via the public endpoints and Admin portals.
- **Email Delivery**: Use Resend to send a magic link to a test email.
- **Rate Limiting**: Attempt rapid successive requests to `/api/auth/login` and verify Upstash blocks the requests (429 status code).
- **Upload and Download**: Upload a file in the portal and download it via the signed URL from S3/R2.
- **MFA Flow**: Register MFA on a test admin account and verify the Step-Up requirement.
- **Audit Logging**: Perform a sensitive action (e.g. login) and verify the record is securely persisted in the DB with the correct IP and actor.

## Execution
Run the automated script to fetch responses from all critical URLs:
```bash
pnpm preview:smoke --url=https://preview.zooma.io
```
