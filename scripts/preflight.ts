import { getMailProvider } from '../src/modules/notifications/infrastructure/mail'
import { createStorageProvider } from '../src/modules/files/infrastructure/storage'

async function main() {
  const env = process.env.APP_ENV || process.env.NODE_ENV
  console.log(`[PREFLIGHT] Validating providers for environment: ${env}`)
  
  try {
    getMailProvider()
    createStorageProvider()
    console.log(`[PREFLIGHT] All providers are correctly configured.`)
    process.exit(0)
  } catch (error: unknown) {
    console.error(`[PREFLIGHT] Configuration validation failed:`, error instanceof Error ? error.message : String(error))
    process.exit(1)
  }
}

main()
