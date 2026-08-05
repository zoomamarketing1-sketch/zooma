import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const user = await prisma.user.findUnique({
    where: { email: 'owner_a@clienta.zooma.local' }
  });
  const memberships = await prisma.membership.findMany({
    where: { userId: user!.id },
    include: { roles: { include: { role: true } }, tenant: true }
  });
  console.log(JSON.stringify(memberships, null, 2));
}
main();
