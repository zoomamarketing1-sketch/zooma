import { PrismaClient } from '@prisma/client'
import crypto from 'crypto'
const prisma = new PrismaClient()
async function run() {
  const user = await prisma.user.findFirst({ where: { email: 'client-test@example.com' } })
  if(!user) { console.log('user not found'); return; }
  const token = crypto.randomBytes(32).toString('base64url')
  const hashed = crypto.createHash('sha256').update(token).digest('hex')
  await prisma.session.create({
    data: { id: hashed, userId: user.id, expiresAt: new Date(Date.now() + 10000000) }
  })
  try {
    const res = await fetch('http://localhost:3000/admin', {
      redirect: 'manual',
      headers: { Cookie: `zooma_session=${token}` }
    })
    console.log('Admin Status:', res.status)
    console.log('Admin Location:', res.headers.get('location'))
    
    const res2 = await fetch('http://localhost:3000/forbidden', {
      redirect: 'manual',
      headers: { Cookie: `zooma_session=${token}` }
    })
    console.log('Forbidden Status:', res2.status)
    console.log('Forbidden Location:', res2.headers.get('location'))
  } finally {
    await prisma.session.delete({ where: { id: hashed } })
  }
}
run()
