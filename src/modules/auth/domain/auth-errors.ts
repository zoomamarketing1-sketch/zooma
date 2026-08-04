export type AuthErrorCode = 
  | "GENERIC_LOGIN_FAILURE" 
  | "ACCOUNT_BLOCKED" 
  | "MFA_REQUIRED"
  | "INVALID_WORKSPACE"
  | "MISSING_PERMISSIONS"
  | "TENANT_INACTIVE"
  | "USER_INACTIVE";

export class AuthError extends Error {
  constructor(public code: AuthErrorCode, message: string) {
    super(message);
    this.name = "AuthError";
  }
}
