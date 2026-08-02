import fs from 'fs/promises'
import path from 'path'

function getArg(name: string) {
  const arg = process.argv.find(a => a.startsWith(`--${name}=`))
  return arg ? arg.split('=')[1] : null
}

async function collectEvidence() {
  console.log('[EVIDENCE] Collecting Final Preview Audit Evidence...')
  
  const url = getArg('url')
  if (!url) {
    console.error('❌ FAILED: Must provide --url=<HTTPS_PREVIEW_URL>')
    process.exit(1)
  }

  const evidenceDir = path.join(process.cwd(), '.audit-output', 'phase-5')
  await fs.mkdir(evidenceDir, { recursive: true })

  const reportPath = path.join(evidenceDir, `preview-evidence-${Date.now()}.json`)
  
  const evidence = {
    timestamp: new Date().toISOString(),
    previewUrl: url,
    environment: process.env.APP_ENV || 'unknown',
    checklistComplete: false, // Must be verified manually
    status: 'CONDITIONAL — NOT READY FOR PRODUCTION'
  }

  await fs.writeFile(reportPath, JSON.stringify(evidence, null, 2))
  
  console.log(`✅ Evidence collected safely to ${reportPath}`)
  console.log('⚠️  Please review and manually update the Canonical Audit Report.')
}

collectEvidence().catch((err) => {
  console.error(err)
  process.exit(1)
})
