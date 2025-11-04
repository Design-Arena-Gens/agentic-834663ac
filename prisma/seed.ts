import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const count = await prisma.service.count();
  if (count === 0) {
    await prisma.service.createMany({ data: [
      { name: 'Haircut', description: 'Classic haircut and style', durationMinutes: 30, priceCents: 3000, order: 1 },
      { name: 'Beard Trim', description: 'Beard trim and line-up', durationMinutes: 20, priceCents: 2000, order: 2 },
      { name: 'Haircut + Beard', description: 'Full package', durationMinutes: 50, priceCents: 4500, order: 3 },
      { name: 'Hot Towel Shave', description: 'Traditional hot towel shave', durationMinutes: 25, priceCents: 2500, order: 4 },
    ]});
  }
}

main().finally(async () => {
  await prisma.$disconnect();
});
