import { PrismaClient } from '@prisma/client'
import 'server-only'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

function createPrismaClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export async function executeRawSql(sql: string): Promise<void> {
  await prisma.$executeRawUnsafe(sql)
}

export * from '@prisma/client'
