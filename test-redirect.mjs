import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'

const prisma = new PrismaClient()

async function run() {
  const user = await prisma.user.findFirst({ where: { email: 'client-test@example.com' } })
  if (!user) { console.log('user not found'); return }
  
  const token = crypto.randomBytes(32).toString('base64url')
  const hashed = crypto.createHash('sha256').update(token).digest('hex')
  
  await prisma.session.create({
    data: { id: hashed, userId: user.id, expiresAt: new Date(Date.now() + 10000000) }
  })
  
  const res = await fetch('http://localhost:3000/admin', {
    redirect: 'manual',
    headers: { Cookie: `zooma_session=${token}` }
  })
  
  console.log('Status:', res.status)
  console.log('Location:', res.headers.get('location'))
  
  await prisma.session.delete({ where: { id: hashed } })
}
run()
