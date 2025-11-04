import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { getAvailability } from '../../../lib/availability';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const serviceId = searchParams.get('serviceId');
  if (!date || !serviceId) return NextResponse.json({ error: 'Missing date or serviceId' }, { status: 400 });
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) return NextResponse.json({ error: 'Service not found' }, { status: 404 });
  const slots = await getAvailability(date, service.durationMinutes);
  return NextResponse.json(slots.map(s => ({ start: s.start.toISOString(), end: s.end.toISOString() })));
}
