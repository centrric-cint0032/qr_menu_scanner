import { PrismaClient } from "@prisma/client";
try {
  const prisma = new PrismaClient({ log: ['query'] });
  console.log("Success with log");
} catch(e) {
  console.log("Error with log:", e);
}
