import { PrismaClient } from "../generated/client2";

const globalForPrisma = global as unknown as { prismaClientNew3: PrismaClient };

export const prisma =
  globalForPrisma.prismaClientNew3 ||
  new PrismaClient({
    log: ["query"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prismaClientNew3 = prisma;
