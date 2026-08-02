# Phase 5 Preview Checklist

This checklist contains the explicit execution commands and required resources for deploying the ZOOMA Preview environment to Vercel. 

> [!WARNING]
> Do not paste any secrets, API keys, or recovery codes into this document or into chat. Use Vercel's protected Environment Variables interface exclusively.

## 1. Owner Setup Actions
Before executing any deployment scripts, you must manually complete these steps:

### Vercel
- [ ] Create the `zooma-preview` project.
- [ ] Connect the correct Git repository.
- [ ] Configure the Preview branch.
- [ ] Add the protected Preview environment variables (see `docs/operations/preview-environment.md`).
- [ ] Configure a stable Preview domain (e.g. `https://preview.zooma.io`).

### PostgreSQL
- [ ] Create a dedicated managed Preview database.
- [ ] Obtain pooled and direct connection URLs when required.
- [ ] Enable TLS.
- [ ] Restrict access where supported.
- [ ] Add `DATABASE_URL` and `DIRECT_URL` through Vercel settings.

### Resend
- [ ] Create the account.
- [ ] Verify the sending domain.
- [ ] Create an approved sender email.
- [ ] Create a Preview API key.
- [ ] Create the webhook endpoint configuration after Preview deployment.
- [ ] Add credentials only through Vercel settings.

### Upstash
- [ ] Create a dedicated Preview Redis database.
- [ ] Obtain REST URL and token.
- [ ] Configure appropriate limits.
- [ ] Add credentials through Vercel settings.

### S3 or R2
- [ ] Create a private Preview bucket.
- [ ] Create restricted credentials.
- [ ] Configure CORS for the stable Preview origin only.
- [ ] Configure endpoint, region, and path style as required.
- [ ] Add credentials through Vercel settings.

### Remaining
- [ ] Configure error monitoring.
- [ ] Select a Preview backup destination.
- [ ] Provide the final transparent logo asset.
- [ ] Approve legal policies and package terms later before Production.

## 2. Deployment Execution
Once the Owner Setup is complete, authenticate the Vercel CLI and run the execution pipeline locally using the real HTTPS Preview URL:

```bash
# 1. Login to Vercel and link project
vercel login
vercel link

# 2. Pull environment configurations locally (do NOT commit .env.preview.local)
vercel env pull .env.preview.local

# 3. Preflight the Preview configuration
pnpm preview:preflight

# 4. Deploy Migrations safely (DO NOT run prisma db push)
pnpm db:migrate:deploy

# 5. Deploy to Vercel Preview
vercel deploy --target preview

# 6. Run Smoke Tests
pnpm preview:smoke --url=<HTTPS_PREVIEW_URL>

# 7. Run Security Headers Audit
pnpm preview:headers --url=<HTTPS_PREVIEW_URL>

# 8. Run Provider Verifications
pnpm preview:providers --url=<HTTPS_PREVIEW_URL>

# 9. Collect Final Audit Evidence
pnpm preview:evidence --url=<HTTPS_PREVIEW_URL>
```
