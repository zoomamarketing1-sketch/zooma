# Preview Deployment Guide

## Vercel Project Requirements
1. Use an isolated Vercel project (e.g. `zooma-preview`).
2. Do not connect production customer data to this environment.

## Deployment Commands
Run the following locally after authenticating the Vercel CLI:

```bash
# Sync environment variables (optional, do NOT commit .env.preview.local)
vercel env pull .env.preview.local

# Validate the preview configuration
pnpm preview:preflight

# Deploy the database migrations (DO NOT run db push)
pnpm db:migrate:deploy

# Trigger the deployment
vercel deploy --target preview

# Execute post-deployment Smoke Tests
pnpm preview:smoke --url=https://preview.zooma.io
pnpm preview:headers --url=https://preview.zooma.io
pnpm preview:providers --url=https://preview.zooma.io
pnpm preview:evidence --url=https://preview.zooma.io
```

## Vercel Configuration Check
- A `vercel.json` is not explicitly required unless custom redirects or rewrites are needed. Next.js handles the routing correctly.
- Ensure the Build Command is set to: `npx prisma generate && next build` (or `pnpm build:preview`).
