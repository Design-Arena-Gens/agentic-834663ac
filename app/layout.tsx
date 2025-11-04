import './globals.css';
import type { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Barber Booking',
  description: 'Book appointments at your favorite barber',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <header className="border-b border-gray-200 dark:border-gray-800">
          <div className="container flex items-center justify-between py-4">
            <a href="/" className="text-xl font-bold">Barber<span className="text-brand-600">Book</span></a>
            <nav className="flex items-center gap-3">
              <a className="btn-secondary" href="/book">Book Appointment</a>
              <a className="btn" href="/admin">Admin</a>
            </nav>
          </div>
        </header>
        <main className="container py-8">
          {children}
        </main>
        <footer className="border-t border-gray-200 dark:border-gray-800 mt-12">
          <div className="container py-6 text-sm text-gray-500">? {new Date().getFullYear()} BarberBook</div>
        </footer>
      </body>
    </html>
  );
}
