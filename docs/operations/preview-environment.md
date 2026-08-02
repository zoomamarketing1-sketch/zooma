# Preview Environment Documentation

## Overview
The Preview Environment explicitly separates staging from local development and production. 

## Supported Environments
- `development`
- `test`
- `preview`
- `production`

## Environment Scoping

| Variable | Development | Test | Preview | Production | Visibility |
|----------|-------------|------|---------|------------|------------|
| `APP_ENV` | `development` | `test` | `preview` | `production` | Public |
| `APP_URL` | `http://localhost:3000` | `http://localhost:3000` | `https://preview.zooma.io` | `https://zooma.io` | Public |
| `DATABASE_URL` | Local DB | Test DB | Preview DB | Prod DB | Server-Only |
| `DIRECT_URL` | Local DB | Test DB | Preview DB | Prod DB | Server-Only |
| `ZOOMA_INTERNAL_TENANT_ID` | Seeded ID | Seeded ID | Configured ID | Configured ID | Server-Only |
| `SESSION_SECRET` | Insecure | Insecure | Secure Hash | Secure Hash | Server-Only |
| `MAGIC_LINK_SECRET` | Insecure | Insecure | Secure Hash | Secure Hash | Server-Only |
| `MFA_ENCRYPTION_KEY` | Insecure | Insecure | Secure Hash | Secure Hash | Server-Only |
| `RESEND_API_KEY` | None | None | Preview Key | Prod Key | Server-Only |
| `UPSTASH_REDIS_REST_URL` | None | None | Preview URL | Prod URL | Server-Only |
| `STORAGE_PROVIDER` | `local` | `memory` | `s3` | `s3` | Server-Only |
| `AWS_ACCESS_KEY_ID` | None | None | Preview Key | Prod Key | Server-Only |

**CRITICAL RULES**: 
1. Do not prefix backend connection strings, API keys, or session secrets with `NEXT_PUBLIC_`.
2. After changing Vercel Environment Variables, trigger a new deployment.
