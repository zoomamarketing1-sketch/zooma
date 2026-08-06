import { URL } from 'url'
import fs from 'fs'
import path from 'path'

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) return
  const content = fs.readFileSync(envPath, 'utf8')
  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    const key = trimmed.slice(0, idx).trim()
    let val = trimmed.slice(idx + 1).trim()
    if (val.startsWith('"') && val.endsWith('"')) {
      val = val.slice(1, -1)
    } else if (val.startsWith("'") && val.endsWith("'")) {
      val = val.slice(1, -1)
    }
    if (!process.env[key]) {
      process.env[key] = val
    }
  }
}

loadEnv()

function validateHex(val: string | undefined, length: number, name: string) {
  if (!val) {
    console.error(`Missing required config: ${name}`);
    process.exit(1);
  }
  const reg = new RegExp(`^[0-9a-fA-F]{${length}}$`);
  if (!reg.test(val)) {
    console.error(`Invalid format for ${name}: Must be a hex string of length ${length}`);
    process.exit(1);
  }
}

function validateBase64(val: string | undefined, byteLength: number, name: string) {
  if (!val) {
    console.error(`Missing required config: ${name}`);
    process.exit(1);
  }
  try {
    const buf = Buffer.from(val, 'base64');
    if (buf.length !== byteLength) {
      console.error(`Invalid format for ${name}: Must be exactly ${byteLength} bytes when base64 decoded`);
      process.exit(1);
    }
  } catch (e) {
    console.error(`Invalid base64 format for ${name}`);
    process.exit(1);
  }
}

function validateUrl(val: string | undefined, name: string, requireHttps = false) {
  if (!val) {
    console.error(`Missing required config: ${name}`);
    process.exit(1);
  }
  try {
    const parsed = new URL(val);
    if (requireHttps && parsed.protocol !== 'https:') {
      console.error(`Invalid format for ${name}: Must be an https:// URL`);
      process.exit(1);
    }
  } catch (e) {
    console.error(`Invalid URL format for ${name}`);
    process.exit(1);
  }
}

function validateRequired(val: string | undefined, name: string) {
  if (!val || val.trim() === '') {
    console.error(`Missing required config: ${name}`);
    process.exit(1);
  }
}

function validateLength(val: string | undefined, minLength: number, name: string) {
  if (!val || val.length < minLength) {
    console.error(`Invalid format for ${name}: Must be at least ${minLength} characters`);
    process.exit(1);
  }
}

async function main() {
  console.log("Checking production config variables...");

  const isProdOrPreview = process.env.VERCEL_ENV === 'production' || 
                           process.env.VERCEL_ENV === 'preview' || 
                           process.env.APP_ENV === 'production' || 
                           process.env.APP_ENV === 'preview' || 
                           process.env.FORCE_CONFIG_CHECK === 'true';

  if (!isProdOrPreview) {
    console.log("Not in production/preview environment. Skipping strict config checks.");
    return;
  }

  // Database Connection
  validateUrl(process.env.DATABASE_URL, 'DATABASE_URL');
  validateUrl(process.env.DIRECT_URL, 'DIRECT_URL');
  
  // Environment metadata
  validateRequired(process.env.APP_ENV, 'APP_ENV');
  validateUrl(process.env.APP_URL, 'APP_URL', true);
  validateUrl(process.env.NEXT_PUBLIC_APP_URL, 'NEXT_PUBLIC_APP_URL', true);

  // Security Credentials & Pepper
  validateHex(process.env.PASSWORD_PEPPER, 64, 'PASSWORD_PEPPER');
  validateHex(process.env.OTP_SECRET, 64, 'OTP_SECRET');
  validateHex(process.env.REGISTRATION_ENCRYPTION_KEY, 64, 'REGISTRATION_ENCRYPTION_KEY');

  // Outbox Key
  validateBase64(process.env.OUTBOX_ENCRYPTION_KEY, 32, 'OUTBOX_ENCRYPTION_KEY');
  validateRequired(process.env.OUTBOX_ENCRYPTION_KEY_VERSION, 'OUTBOX_ENCRYPTION_KEY_VERSION');

  // MFA & Session Secrets
  validateBase64(process.env.MFA_ENCRYPTION_KEY, 32, 'MFA_ENCRYPTION_KEY');
  validateLength(process.env.SESSION_SECRET, 32, 'SESSION_SECRET');
  validateLength(process.env.MAGIC_LINK_SECRET, 32, 'MAGIC_LINK_SECRET');

  // Rate Limiting — Upstash Redis
  validateRequired(process.env.RATE_LIMIT_PROVIDER, 'RATE_LIMIT_PROVIDER');
  if (process.env.RATE_LIMIT_PROVIDER === 'upstash') {
    validateUrl(process.env.UPSTASH_REDIS_REST_URL, 'UPSTASH_REDIS_REST_URL');
    validateRequired(process.env.UPSTASH_REDIS_REST_TOKEN, 'UPSTASH_REDIS_REST_TOKEN');
  }

  // Email — Resend
  validateRequired(process.env.EMAIL_PROVIDER, 'EMAIL_PROVIDER');
  if (process.env.EMAIL_PROVIDER === 'resend') {
    validateRequired(process.env.RESEND_API_KEY, 'RESEND_API_KEY');
    validateRequired(process.env.RESEND_FROM_EMAIL, 'RESEND_FROM_EMAIL');
  }

  // File Storage — S3/R2
  validateRequired(process.env.STORAGE_PROVIDER, 'STORAGE_PROVIDER');
  if (process.env.STORAGE_PROVIDER === 's3') {
    validateRequired(process.env.S3_BUCKET, 'S3_BUCKET');
    validateRequired(process.env.S3_REGION, 'S3_REGION');
    validateRequired(process.env.S3_ACCESS_KEY_ID, 'S3_ACCESS_KEY_ID');
    validateRequired(process.env.S3_SECRET_ACCESS_KEY, 'S3_SECRET_ACCESS_KEY');
  }

  // Internal Tenant ID
  validateRequired(process.env.ZOOMA_INTERNAL_TENANT_ID, 'ZOOMA_INTERNAL_TENANT_ID');

  // Optional Google OAuth (Only when enabled)
  if (process.env.GOOGLE_AUTH_ENABLED === 'true') {
    validateRequired(process.env.GOOGLE_CLIENT_ID, 'GOOGLE_CLIENT_ID');
    validateRequired(process.env.GOOGLE_CLIENT_SECRET, 'GOOGLE_CLIENT_SECRET');
    validateUrl(process.env.GOOGLE_REDIRECT_URI, 'GOOGLE_REDIRECT_URI');
  }

  console.log("All production configuration variables validated successfully!");
}

main().catch(err => {
  console.error("Configuration check failed:", err.message);
  process.exit(1);
});
