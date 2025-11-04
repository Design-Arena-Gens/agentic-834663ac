import { prisma } from '../lib/prisma';

export async function getServices() {
  const services = await prisma.service.findMany({ orderBy: { order: 'asc' } });
  return services;
}
