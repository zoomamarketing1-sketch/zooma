# ZOOMA Operations Runbook

## 1. Environment Requirements
Production requires the following secrets and configs:
- `DATABASE_URL` (PostgreSQL)
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RESEND_WEBHOOK_SECRET`
- `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
- `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`
- `ZOOMA_INTERNAL_TENANT_ID` (Generated via seed)
- `MFA_ENCRYPTION_KEY` (32-byte base64 encoded string)
- `SESSION_SECRET`
- `RATE_LIMIT_PROVIDER=upstash`
- `STORAGE_PROVIDER=s3`
- `EMAIL_PROVIDER=resend`
- `NODE_ENV=production`

## 2. Backup and Restore
- **Backup**: Run `./scripts/backup.sh`. It connects to the `zooma-postgres-1` container, takes a `pg_dump`, and saves it to `.backups/`.
- **Restore**: Run `./scripts/restore.sh .backups/<filename>.sql`. **WARNING**: This drops the database and recreates it. RTO is ~10 mins for small databases. RPO is set to 24 hours based on daily cron.

## 3. Rate Limit Provider Error Handling
If Upstash Redis fails, the system **fails closed** for sensitive operations (login, MFA, destructive admin actions). 
- **Symptom**: Users see "Service Temporarily Unavailable" when trying to log in.
- **Action**: Check Upstash dashboard for limits. Do NOT fallback to Memory adapter in production.

## 4. Object Storage (S3 / R2)
We use the AWS SDK v3.
- If using Cloudflare R2, set `S3_REGION=auto` and `S3_ENDPOINT` to the Cloudflare R2 endpoint URL.
- Storage failures will block file uploads and downloads. Next.js server logs will show `[S3StorageProvider Error]`.

## 5. Webhooks & Email
We use Resend.
- Webhooks are processed idempotently.
- If webhooks fail to process (e.g. signature change), emails will still send, but delivery metrics won't update in the DB.
- **Action**: Verify `RESEND_WEBHOOK_SECRET` matches the Resend dashboard.
