import { isAdminAuthed } from '../../lib/auth';
import { adminLogin, adminLogout, deleteBooking } from './actions';
import { prisma } from '../../lib/prisma';
import { format } from 'date-fns';

export default async function AdminPage() {
  const authed = isAdminAuthed();

  if (!authed) {
    return (
      <div className="max-w-sm mx-auto card">
        <h1 className="text-xl font-semibold mb-4">Admin Login</h1>
        <form action={adminLogin} className="space-y-3">
          <div>
            <label className="label">Password</label>
            <input name="password" type="password" className="input" required />
          </div>
          <button className="btn w-full">Sign in</button>
        </form>
        <p className="text-xs text-gray-500 mt-3">Default password set via `ADMIN_PASSWORD` env var.</p>
      </div>
    );
  }

  const bookings = await prisma.booking.findMany({ include: { service: true }, orderBy: { startTime: 'asc' } });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
        <form action={adminLogout}><button className="btn-secondary">Logout</button></form>
      </div>
      <div className="card overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b border-gray-200 dark:border-gray-800">
              <th className="py-2 pr-3">When</th>
              <th className="py-2 pr-3">Service</th>
              <th className="py-2 pr-3">Customer</th>
              <th className="py-2 pr-3">Contact</th>
              <th className="py-2 pr-3">Notes</th>
              <th className="py-2 pr-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map(b => (
              <tr key={b.id} className="border-b border-gray-100 dark:border-gray-800">
                <td className="py-2 pr-3 whitespace-nowrap">{format(b.startTime, 'yyyy-MM-dd HH:mm')} ({(b.service.durationMinutes)}m)</td>
                <td className="py-2 pr-3">{b.service.name}</td>
                <td className="py-2 pr-3">{b.customerName}</td>
                <td className="py-2 pr-3">{b.customerEmail} ? {b.customerPhone}</td>
                <td className="py-2 pr-3">{b.notes}</td>
                <td className="py-2 pr-3">
                  <form action={async () => { 'use server'; await deleteBooking(b.id); }}>
                    <button className="btn-secondary">Delete</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
