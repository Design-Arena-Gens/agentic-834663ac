import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { isAdminAuthed } from '../../../../lib/auth';

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  if (!isAdminAuthed()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = params.id;
  await prisma.booking.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
