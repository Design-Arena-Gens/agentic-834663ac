import Link from 'next/link';
import { getServices } from './services';

export default async function HomePage() {
  const services = await getServices();
  return (
    <div className="space-y-10">
      <section className="grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold">Look sharp. Book fast.</h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">Easy online booking for haircuts, shaves, and grooming. Choose your service, pick a time, and you?re set.</p>
          <div className="flex gap-3">
            <Link href="/book" className="btn">Book appointment</Link>
            <a href="#services" className="btn-secondary">View services</a>
          </div>
        </div>
        <div className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800">
          <img src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1470&auto=format&fit=crop" alt="Barber" className="w-full h-full object-cover" />
        </div>
      </section>

      <section id="services" className="space-y-4">
        <h2 className="text-2xl font-semibold">Popular services</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {services.map(s => (
            <div key={s.id} className="card flex items-center justify-between">
              <div>
                <div className="font-semibold">{s.name}</div>
                <div className="text-sm text-gray-500">{s.durationMinutes} min</div>
              </div>
              <div className="text-right">
                <div className="font-semibold">${(s.priceCents/100).toFixed(2)}</div>
                <Link href={`/book?serviceId=${s.id}`} className="btn mt-2">Book</Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="text-2xl font-semibold mb-2">Location & Hours</h2>
        <p>123 Main St, Suite 100, Your City</p>
        <p className="text-sm text-gray-500">Mon-Fri 9:00?18:00, Sat 10:00?16:00</p>
      </section>
    </div>
  );
}
