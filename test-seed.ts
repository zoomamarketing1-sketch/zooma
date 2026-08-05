import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()
async function main() {
  await prisma.testDatabaseMarker.upsert({
    where: { key: 'ZOOMA_TEST_DATABASE_MARKER' },
    update: { value: 'ZOOMA_DESTRUCTIVE_TEST_DATABASE_V1', env: 'test' },
    create: { key: 'ZOOMA_TEST_DATABASE_MARKER', value: 'ZOOMA_DESTRUCTIVE_TEST_DATABASE_V1', env: 'test' }
  })
  console.log('seeded')
}
main()
