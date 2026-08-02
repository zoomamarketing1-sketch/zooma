export {}
function getArg(name: string) {
  const arg = process.argv.find(a => a.startsWith(`--${name}=`))
  return arg ? arg.split('=')[1] : null
}

async function smokeTest() {
  console.log('[SMOKE] Starting Preview Smoke Tests...')
  
  const url = getArg('url')
  if (!url) {
    console.error('❌ FAILED: Must provide --url=<HTTPS_PREVIEW_URL>')
    process.exit(1)
  }

  if (url.includes('localhost') || !url.startsWith('https://')) {
    console.error('❌ FAILED: URL must be external and use HTTPS')
    process.exit(1)
  }

  const routes = [
    '/',
    '/book',
    '/login',
    '/portal',
    '/admin'
  ]

  let hasErrors = false

  for (const route of routes) {
    try {
      const res = await fetch(`${url}${route}`, { redirect: 'manual' })
      console.log(`✅ ${route} -> Status: ${res.status}`)
      if (res.status >= 500) {
        console.error(`❌ FAILED: Server error on ${route}`)
        hasErrors = true
      }
    } catch (e) {
      console.error(`❌ FAILED: Unable to reach ${route}`, (e as Error).message)
      hasErrors = true
    }
  }

  if (hasErrors) {
    console.error('❌ FAILED: Smoke tests encountered errors.')
    process.exit(1)
  }
  
  console.log('✅ Smoke Tests Passed.')
}

smokeTest().catch((err) => {
  console.error(err)
  process.exit(1)
})
