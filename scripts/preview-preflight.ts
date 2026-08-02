import { PrismaClient } from '@prisma/client'

async function preflight() {
  console.log('[PREFLIGHT] Starting Preview Database Preflight Checks...')
  
  if (process.env.APP_ENV !== 'preview') {
    console.error('❌ FAILED: APP_ENV must be exactly "preview"')
    process.exit(1)
  }

  const dbUrl = process.env.DATABASE_URL
  if (!dbUrl) {
    console.error('❌ FAILED: DATABASE_URL is missing')
    process.exit(1)
  }

  if (dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1')) {
    console.error('❌ FAILED: DATABASE_URL points to local database instead of external preview DB.')
    process.exit(1)
  }

  // Prevent production overlap by basic heuristic
  if (dbUrl.includes('production') || dbUrl.includes('prod')) {
    console.warn('⚠️ WARNING: Database URL contains "prod" or "production". Ensure this is strictly the preview database.')
  }

  const prisma = new PrismaClient()
  try {
    const zoomaTenantId = process.env.ZOOMA_INTERNAL_TENANT_ID
    if (!zoomaTenantId) {
       console.error('❌ FAILED: ZOOMA_INTERNAL_TENANT_ID is missing')
       process.exit(1)
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: zoomaTenantId }
    })

    if (!tenant) {
       console.error('❌ FAILED: Internal ZOOMA tenant not found in the database. Ensure bootstrap was run.')
       process.exit(1)
    }

    if (tenant.kind !== 'INTERNAL') {
       console.error('❌ FAILED: Internal ZOOMA tenant must have kind === INTERNAL.')
       process.exit(1)
    }

    console.log('✅ Preflight Passed: Database is external, internal tenant exists.')
  } catch (err) {
    console.error('❌ FAILED: Database connection failed.', (err as Error).message)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

preflight().catch((err) => {
  console.error(err)
  process.exit(1)
})
