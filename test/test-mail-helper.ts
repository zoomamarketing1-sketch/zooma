import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

export function getCapturedOtp(email: string): string | null {
  if (process.env.APP_ENV !== 'test') {
    throw new Error('Test mailbox is only available in APP_ENV=test')
  }

  const runId = process.env.TEST_RUN_ID
  const workerId = process.env.TEST_WORKER_ID
  if (!runId || !workerId) {
    throw new Error("TEST_CONFIGURATION_ERROR: TEST_RUN_ID and TEST_WORKER_ID must be set in APP_ENV=test")
  }

  const baseDir = path.join(process.cwd(), '.storage', 'test-mail', runId, workerId)
  if (!fs.existsSync(baseDir)) return null

  const secret = process.env.OTP_SECRET || 'fallback_secret'
  const recipientHmac = crypto.createHmac('sha256', secret).update(email.toLowerCase().trim()).digest('hex')

  // Find files in baseDir
  const files = fs.readdirSync(baseDir)
  
  // Find the latest record matching recipientHmac
  let latestOtp: string | null = null
  let latestTime: number = 0

  for (const file of files) {
    if (file.endsWith('.json')) {
      try {
        const content = JSON.parse(fs.readFileSync(path.join(baseDir, file), 'utf8'))
        if (content.recipientHmac === recipientHmac) {
          const createdAt = new Date(content.createdAt).getTime()
          if (createdAt > latestTime) {
            latestTime = createdAt
            latestOtp = content.otp
          }
        }
      } catch (_e) {
        // ignore invalid files
      }
    }
  }

  return latestOtp
}

export function clearTestMailbox() {
  if (process.env.APP_ENV !== 'test') {
    throw new Error('Test mailbox is only available in APP_ENV=test')
  }
  
  const runId = process.env.TEST_RUN_ID
  const workerId = process.env.TEST_WORKER_ID
  if (!runId || !workerId) return

  const baseDir = path.join(process.cwd(), '.storage', 'test-mail', runId, workerId)
  if (fs.existsSync(baseDir)) {
    fs.rmSync(baseDir, { recursive: true, force: true })
  }
}
