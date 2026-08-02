import { execSync } from 'child_process'

function migrate() {
  console.log('[MIGRATE] Validating Database Environment...')
  
  if (process.env.APP_ENV !== 'preview') {
    console.error('❌ FAILED: APP_ENV must be "preview" to run preview migrations.')
    process.exit(1)
  }

  const dbUrl = process.env.DATABASE_URL || ''
  if (dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1')) {
    console.error('❌ FAILED: DATABASE_URL points to localhost. Migration halted.')
    process.exit(1)
  }

  try {
    console.log('✅ Executing prisma migrate deploy...')
    execSync('npx prisma migrate deploy', { encoding: 'utf-8', stdio: 'inherit' })
    console.log('✅ Migrations deployed safely.')
  } catch {
    console.error('❌ FAILED: Migration failed.')
    process.exit(1)
  }
}

migrate()
