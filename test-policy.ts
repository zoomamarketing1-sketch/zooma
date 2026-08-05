import { checkWorkspacePolicy } from './src/modules/auth/application/workspace-policy-service';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.findUnique({ where: { email: 'owner_a@clienta.zooma.local' }});
  const res = await checkWorkspacePolicy(user!.id, 'CLIENT');
  console.log(res);
}
main();
