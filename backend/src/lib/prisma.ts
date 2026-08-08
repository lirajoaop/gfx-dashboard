import { PrismaClient } from '@prisma/client'

// A single shared instance: every PrismaClient opens its own connection pool,
// so instantiating one per request would exhaust the database connections.
export const prisma = new PrismaClient()
