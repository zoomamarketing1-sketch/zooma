import { LoginWorkspace } from '@/modules/auth/domain/login-workspace';

export function getSafeWorkspaceReturnPath(workspace: LoginWorkspace, returnTo: string | null): string {
  const defaults = {
    CLIENT: '/portal',
    ADMIN: '/admin',
    STAFF: '/staff',
    SALES: '/sales'
  };

  const defaultPath = defaults[workspace];

  if (!returnTo) {
    return defaultPath;
  }

  try {
    if (returnTo.startsWith('http://') || returnTo.startsWith('https://') || returnTo.startsWith('//') || returnTo.startsWith('\\\\')) {
      return defaultPath;
    }
    
    const url = new URL(returnTo, 'http://localhost');
    
    if (url.pathname.startsWith(`${defaultPath}/`) || url.pathname === defaultPath) {
      return url.pathname + url.search + url.hash;
    }
  } catch (e) {
    return defaultPath;
  }

  return defaultPath;
}
