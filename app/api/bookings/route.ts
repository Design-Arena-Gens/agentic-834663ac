import { NextResponse } from 'next/server';
import { prisma } from '../../../lib/prisma';
import { z } from 'zod';
import { isAdminAuthed } from '../../../lib/auth';
import { areIntervalsOverlapping } from 'date-fns';

const BookingSchema = z.object({
  serviceId: z.string(),
  date: z.string(), // YYYY-MM-DD
  startISO: z.string().datetime(),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  notes: z.string().optional(),
});

export async function GET() {
  if (!isAdminAuthed()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const bookings = await prisma.booking.findMany({ orderBy: { startTime: 'asc' }, include: { service: true } });
  return NextResponse.json(bookings);
}

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = BookingSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { serviceId, date, startISO, name, email, phone, notes } = parsed.data;
  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) return NextResponse.json({ error: 'Service not found' }, { status: 404 });

  const start = new Date(startISO);
  const end = new Date(start.getTime() + service.durationMinutes * 60_000);
  const midnight = new Date(date + 'T00:00:00Z');

  // conflict check
  const bOnDay = await prisma.booking.findMany({ where: { date: midnight, status: 'CONFIRMED' } });
  const overlap = bOnDay.some(b => areIntervalsOverlapping({ start, end }, { start: b.startTime, end: b.endTime }));
  if (overlap) return NextResponse.json({ error: 'Selected time no longer available' }, { status: 409 });

  const booking = await prisma.booking.create({ data: {
    customerName: name,
    customerEmail: email,
    customerPhone: phone,
    date: midnight,
    startTime: start,
    endTime: end,
    notes,
    serviceId,
  }});

  return NextResponse.json(booking, { status: 201 });
}
