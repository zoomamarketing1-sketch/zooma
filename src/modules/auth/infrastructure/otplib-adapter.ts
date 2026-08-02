import { generateSecret, generateURI, verifySync } from 'otplib'

export const authenticator = {
  generateSecret(): string {
    return generateSecret()
  },
  keyuri(user: string, service: string, secret: string): string {
    return generateURI({ issuer: service, label: user, secret })
  },
  verify(opts: { token: string; secret: string }): boolean {
    return verifySync({ token: opts.token, secret: opts.secret }).valid
  }
}
