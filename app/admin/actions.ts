'use server';

import { revalidatePath } from 'next/cache';
import { ADMIN_PASSWORD } from '../../lib/config';
import { clearAdminAuthCookie, setAdminAuthCookie } from '../../lib/auth';
import { prisma } from '../../lib/prisma';

export async function adminLogin(formData: FormData) {
  const password = String(formData.get('password') || '');
  if (password === ADMIN_PASSWORD) {
    setAdminAuthCookie();
    revalidatePath('/admin');
    return { ok: true };
  }
  return { ok: false, error: 'Invalid password' };
}

export async function adminLogout() {
  clearAdminAuthCookie();
  revalidatePath('/admin');
}

export async function deleteBooking(id: string) {
  await prisma.booking.delete({ where: { id } });
  revalidatePath('/admin');
}
