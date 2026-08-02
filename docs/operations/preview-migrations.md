# Preview Database Migration Guide

## Safety Protocol
- **DO NOT** run `prisma db push` against the Preview database.
- **DO NOT** run `prisma migrate reset` or `prisma migrate dev` against the Preview database.
- **DO NOT** execute destructive test cleanup scripts.

## Migration Process
Deploying migrations to the Preview Database must follow this strict sequence:

1. **Validate**:
   ```bash
   pnpm db:validate
   ```
2. **Generate Client**:
   ```bash
   pnpm db:generate
   ```
3. **Deploy Migrations**:
   Run the committed migrations to the database. This command uses the `DATABASE_URL` configured in your `.env.preview.local` or Vercel environment.
   ```bash
   pnpm db:migrate:deploy
   ```

## Concurrency and Racing Deployments
When multiple preview deployments trigger concurrently, Vercel will attempt to run `prisma migrate deploy` if it is included in the build step. This can cause race conditions. 

**Solution**: Do not include `prisma migrate deploy` in the `build:preview` script. Instead, run migrations *manually* or via a strictly serialized CD pipeline before triggering the Vercel deployment.
