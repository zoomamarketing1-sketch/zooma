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

  // Must be a relative path starting with the workspace default
  // e.g. if workspace is ADMIN, returnTo must start with /admin
  // Also prevent protocol-relative URLs (//evil.com)
  if (returnTo.startsWith(`${defaultPath}/`) || returnTo === defaultPath) {
    if (!returnTo.startsWith('//')) {
      return returnTo;
    }
  }

  return defaultPath;
}
