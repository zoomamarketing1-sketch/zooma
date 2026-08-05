import { PrismaClient } from '@prisma/client';
import { hashPassword } from './src/modules/auth/application/password-service';

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findUnique({
    where: { email: 'owner_a@clienta.zooma.local' },
    include: { passwordCredential: true }
  });
  console.log(user);

  if (user) {
    const hashed = await hashPassword('Password123!');
    await prisma.passwordCredential.upsert({
      where: { userId: user.id },
      create: { userId: user.id, passwordHash: hashed },
      update: { passwordHash: hashed }
    });
    console.log("Password updated");
  }
}
main().finally(() => prisma.$disconnect());
