export const PRIVATE_NO_STORE = { 'Cache-Control': 'private, no-store' };

export function withPrivateCache(headers: Headers): void {
  headers.set('Cache-Control', 'private, no-store');
}
