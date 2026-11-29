import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.ts";
import { sessions } from "./seed-data/sessions.ts";
import { users } from "./seed-data/users.ts";
import { weddings, weddingMembers } from "./seed-data/weddings.ts";
import { tasks, guests } from "./seed-data/planning.ts";
import { budgetCategories, expenses, vendors, vendorPayments } from "./seed-data/budget.ts";
import { timelineEvents } from "./seed-data/timeline.ts";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is required to seed the database");
}
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const userIds = new Map<string, string>();
  for (const user of users) {
    const savedUser = await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name },
      create: user,
    });
    userIds.set(user.id, savedUser.id);
  }

  function resolveId(ids: Map<string, string>, fixtureId: string): string {
    const id = ids.get(fixtureId);
    if (!id) {
      throw new Error(`Seed relationship references an unknown fixture ID: ${fixtureId}`);
    }
    return id;
  }

  for (const session of sessions) {
    const userId = resolveId(userIds, session.userId);
    await prisma.session.upsert({
      where: { tokenHash: session.tokenHash },
      update: { expiresAt: session.expiresAt, userId },
      create: { ...session, userId },
    });
  }

  for (const wedding of weddings) {
    const createdById = resolveId(userIds, wedding.createdById);
    await prisma.wedding.upsert({
      where: { id: wedding.id },
      update: {
        name: wedding.name,
        weddingDate: wedding.weddingDate,
        venue: wedding.venue,
        location: wedding.location,
        estimatedGuests: wedding.estimatedGuests,
        currency: wedding.currency,
        createdById,
      },
      create: { ...wedding, createdById },
    });
  }

  await prisma.weddingMember.createMany({
    skipDuplicates: true,
    data: weddingMembers.map((member) => ({
      ...member,
      userId: resolveId(userIds, member.userId),
    })),
  });
  await prisma.task.createMany({ skipDuplicates: true, data: [...tasks] });
  await prisma.guest.createMany({ skipDuplicates: true, data: [...guests] });

  const categoryIds = new Map<string, string>();
  for (const category of budgetCategories) {
    const savedCategory = await prisma.budgetCategory.upsert({
      where: {
        weddingId_name: {
          weddingId: category.weddingId,
          name: category.name,
        },
      },
      update: { plannedAmount: category.plannedAmount },
      create: category,
    });
    categoryIds.set(category.id, savedCategory.id);
  }

  for (const vendor of vendors) {
    await prisma.vendor.upsert({
      where: { id: vendor.id },
      update: {
        name: vendor.name,
        category: vendor.category,
        status: vendor.status,
        estimatedCost: vendor.estimatedCost,
      },
      create: vendor,
    });
  }

  await prisma.expense.createMany({
    skipDuplicates: true,
    data: expenses.map((expense) => ({
      ...expense,
      categoryId: resolveId(categoryIds, expense.categoryId),
    })),
  });
  await prisma.vendorPayment.createMany({
    skipDuplicates: true,
    data: [...vendorPayments],
  });
  await prisma.timelineEvent.createMany({
    skipDuplicates: true,
    data: [...timelineEvents],
  });

  for (const user of users) {
    const membershipCount = await prisma.weddingMember.count({
      where: { userId: resolveId(userIds, user.id) },
    });
    if (membershipCount === 0) {
      throw new Error(`Seed verification failed: ${user.email} is not attached to a wedding`);
    }
  }

  console.log(`Seeded ${users.length} users across ${weddings.length} weddings`);
}

async function run() {
  try {
    await main();
  } finally {
    try {
      await prisma.$disconnect();
    } finally {
      await pool.end();
    }
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
