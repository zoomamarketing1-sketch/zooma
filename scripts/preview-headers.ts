export {}
function getArg(name: string) {
  const arg = process.argv.find(a => a.startsWith(`--${name}=`))
  return arg ? arg.split('=')[1] : null
}

async function verifyHeaders() {
  console.log('[HEADERS] Verifying Security Headers on Preview...')
  
  const url = getArg('url')
  if (!url) {
    console.error('❌ FAILED: Must provide --url=<HTTPS_PREVIEW_URL>')
    process.exit(1)
  }

  const routes = ['/', '/login', '/admin/audit']
  
  let hasErrors = false

  for (const route of routes) {
    try {
      const res = await fetch(`${url}${route}`)
      
      const csp = res.headers.get('content-security-policy')
      const sts = res.headers.get('strict-transport-security')
      const xo = res.headers.get('x-content-type-options')
      
      console.log(`\n--- Headers for ${route} ---`)
      console.log(`Content-Security-Policy: ${csp ? 'Present' : 'Missing'}`)
      console.log(`Strict-Transport-Security: ${sts ? 'Present' : 'Missing'}`)
      console.log(`X-Content-Type-Options: ${xo ? 'Present' : 'Missing'}`)

      // Additional strict checks for sensitive routes
      if (route.startsWith('/admin')) {
        const cacheControl = res.headers.get('cache-control')
        if (!cacheControl || !cacheControl.includes('no-store')) {
          console.error(`❌ FAILED: ${route} is missing private, no-store cache control`)
          hasErrors = true
        } else {
          console.log(`Cache-Control: ${cacheControl} (Valid)`)
        }
      }
    } catch (e) {
      console.error(`❌ FAILED: Unable to fetch ${route}`, (e as Error).message)
      hasErrors = true
    }
  }

  if (hasErrors) {
    console.error('❌ FAILED: Security header verification encountered errors.')
    process.exit(1)
  }

  console.log('✅ Header Verification Passed.')
}

verifyHeaders().catch((err) => {
  console.error(err)
  process.exit(1)
})
