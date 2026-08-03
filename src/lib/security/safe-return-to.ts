export function validateReturnTo(returnTo: string | null): string | null {
  if (!returnTo) return null

  // Must start with exactly one slash (not two, which would be protocol-relative)
  if (!returnTo.startsWith('/') || returnTo.startsWith('//')) {
    return null
  }

  // Reject anything that looks like an absolute URL or scheme
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(returnTo)) {
    return null
  }

  // Reject control characters
  if (/[\x00-\x1F\x7F]/.test(returnTo)) {
    return null
  }

  // Allowlist of base paths
  const allowedPrefixes = ['/portal', '/admin', '/sales', '/staff']
  
  if (allowedPrefixes.some(prefix => returnTo.startsWith(prefix))) {
    return returnTo
  }

  return null
}
