import { prisma } from '@/lib/db/prisma';
import { randomBytes } from 'crypto';

export async function createPreAuthTransaction(userId: string, workspace: string): Promise<string> {
  const token = randomBytes(32).toString('hex');
  
  await prisma.mfaPreAuthTransaction.create({
    data: {
      id: token,
      userId,
      workspace,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
    }
  });

  return token;
}

export async function consumePreAuthTransaction(token: string): Promise<{ userId: string, workspace: string } | null> {
  const transaction = await prisma.mfaPreAuthTransaction.findUnique({
    where: { id: token }
  });

  if (!transaction) return null;

  await prisma.mfaPreAuthTransaction.delete({
    where: { id: token }
  });

  if (transaction.expiresAt < new Date()) {
    return null;
  }

  return {
    userId: transaction.userId,
    workspace: transaction.workspace,
  };
}
