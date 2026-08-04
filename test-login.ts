import { loginWithPassword } from './src/modules/auth/application/login-service'
import { createSession } from './src/modules/auth/infrastructure/session'
import { PrismaClient } from '@prisma/client'

async function run() {
  try {
    const result = await loginWithPassword('admin@zooma.sa', 'password123', '127.0.0.1', 'test-agent')
    console.log('Login result:', result)
    // Wait, createSession requires `cookies` from Next.js which only works inside Next.js context.
    // So if it's createSession that throws, we can't test it easily here without mocking.
  } catch (err) {
    console.error('Error during login:', err)
  }
}

run().catch(console.error).finally(() => process.exit(0))
