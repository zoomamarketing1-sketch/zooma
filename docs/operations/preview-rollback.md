# Preview Deployment Rollback Guide

If a Preview deployment fails or introduces regressions, you must follow the correct rollback procedure:

## 1. Code Rollback
Use Vercel’s instant rollback feature:
1. Navigate to the Vercel dashboard for `zooma-preview`.
2. Locate the previous successful deployment.
3. Click "Promote to Preview" or "Restore" depending on the project setup.

## 2. Database Rollback
Rolling back a database migration is inherently destructive. If a migration failure requires a rollback:
1. Restore from the most recent Preview Database Backup (configured in your managed DB provider).
2. DO NOT attempt to run `prisma migrate resolve` or downgrade migrations manually unless specifically guided.
3. Reset the state by replacing the entire database with the pre-deployment snapshot.

## 3. External Provider Rollback
If Upstash, Resend, or S3 configurations are corrupted:
1. Revert the Environment Variables in Vercel.
2. Trigger a fresh deployment of the last known good codebase to sync the reverted variables into the runtime.
