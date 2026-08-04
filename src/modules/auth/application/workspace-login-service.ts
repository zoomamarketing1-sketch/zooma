import { LoginWorkspace } from '../domain/login-workspace';
import { AuthErrorCode, AuthError } from '../domain/auth-errors';
import { prisma } from '@/lib/db/prisma';
import { verifyPasswordAndRehashIfNecessary } from './password-service';
import { checkWorkspacePolicy } from './workspace-policy-service';
import { createPreAuthTransaction } from './mfa-preauth-service';
import { createSession } from '../infrastructure/session';

export type WorkspaceLoginInput = {
  workspace: LoginWorkspace;
  email: string;
  password?: string;
  requestContext: {
    ip: string;
    userAgent?: string;
  };
};

export type WorkspaceLoginResult = {
  status: 'SUCCESS' | 'MFA_REQUIRED';
  userId: string;
  preAuthToken?: string;
};

export async function authenticateForWorkspace(input: WorkspaceLoginInput): Promise<WorkspaceLoginResult> {
  const { workspace, email, password, requestContext } = input;
  
  if (!password) {
    throw new AuthError("GENERIC_LOGIN_FAILURE", "Missing credentials");
  }

  // 1. Load user
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    // Prevent enumeration
    throw new AuthError("GENERIC_LOGIN_FAILURE", "Invalid credentials");
  }

  // 2. Load password credential
  const credential = await prisma.passwordCredential.findUnique({
    where: { userId: user.id }
  });

  if (!credential) {
    throw new AuthError("GENERIC_LOGIN_FAILURE", "Invalid credentials");
  }

  // 3. Verify password
  const isValid = await verifyPasswordAndRehashIfNecessary(user.id, password, credential.passwordHash);
  if (!isValid) {
    throw new AuthError("GENERIC_LOGIN_FAILURE", "Invalid credentials");
  }

  // 4. Check workspace policy
  const policy = await checkWorkspacePolicy(user.id, workspace);
  if (!policy.allowed) {
    throw new AuthError(policy.reason as AuthErrorCode || "MISSING_PERMISSIONS", "Access denied for this workspace.");
  }

  // 5. Handle MFA
  if (policy.mfaRequired) {
    // Create pre-auth token and require MFA
    const preAuthToken = await createPreAuthTransaction(user.id, workspace);
    return {
      status: 'MFA_REQUIRED',
      userId: user.id,
      preAuthToken
    };
  }

  // 6. If no MFA required, create full session
  await createSession(user.id);

  return {
    status: 'SUCCESS',
    userId: user.id
  };
}
