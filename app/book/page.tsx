"use client";

import { useEffect, useMemo, useState } from 'react';
import { format, addDays } from 'date-fns';

type Service = {
  id: string;
  name: string;
  description?: string | null;
  durationMinutes: number;
  priceCents: number;
};

type Slot = { start: string; end: string };

export default function BookPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [serviceId, setServiceId] = useState<string>('');
  const [date, setDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  const [slots, setSlots] = useState<Slot[]>([]);
  const [startISO, setStartISO] = useState<string>('');
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' });
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    fetch('/api/services').then(r => r.json()).then((s: Service[]) => {
      setServices(s);
      const first = s[0]?.id;
      setServiceId(prev => prev || first || '');
    });
  }, []);

  useEffect(() => {
    if (!serviceId || !date) return;
    setStatus('Loading availability...');
    fetch(`/api/availability?serviceId=${serviceId}&date=${date}`).then(r => r.json()).then((data: Slot[]) => {
      setSlots(data);
      setStatus(data.length === 0 ? 'No slots available for this date' : '');
    });
  }, [serviceId, date]);

  const selectedService = useMemo(() => services.find(s => s.id === serviceId), [services, serviceId]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService || !startISO) return;
    setStatus('Booking...');
    fetch('/api/bookings', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        serviceId: selectedService.id,
        date,
        startISO,
        name: form.name,
        email: form.email,
        phone: form.phone,
        notes: form.notes || undefined,
      })
    }).then(async (r) => {
      if (!r.ok) {
        const j = await r.json().catch(()=>({error:'Failed'}));
        throw new Error(j.error ? JSON.stringify(j.error) : 'Failed');
      }
      return r.json();
    }).then(() => {
      setStatus('Booked! A confirmation has been recorded.');
      setStartISO('');
    }).catch((err) => setStatus('Error: ' + err.message));
  }

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Book an appointment</h1>
        <div className="card space-y-3">
          <div>
            <label className="label">Service</label>
            <select className="select" value={serviceId} onChange={e => setServiceId(e.target.value)}>
              {services.map(s => (
                <option key={s.id} value={s.id}>{s.name} ? {s.durationMinutes} min ? ${(s.priceCents/100).toFixed(2)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Date</label>
            <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} min={format(new Date(), 'yyyy-MM-dd')} max={format(addDays(new Date(), 30), 'yyyy-MM-dd')} />
          </div>
          <div>
            <label className="label">Time</label>
            <div className="grid grid-cols-3 gap-2 max-h-60 overflow-auto">
              {slots.map(s => (
                <button type="button" key={s.start} onClick={() => setStartISO(s.start)} className={`px-3 py-2 rounded-md border text-sm ${startISO===s.start ? 'bg-brand-600 text-white border-brand-600' : 'border-gray-300 dark:border-gray-700'}`}>
                  {new Date(s.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </button>
              ))}
            </div>
            {status && <p className="text-xs text-gray-500 mt-2">{status}</p>}
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="card space-y-3">
        <h2 className="text-lg font-semibold">Your details</h2>
        <div>
          <label className="label">Full name</label>
          <input className="input" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} required />
        </div>
        <div>
          <label className="label">Phone</label>
          <input className="input" value={form.phone} onChange={e => setForm(f => ({...f, phone: e.target.value}))} required />
        </div>
        <div>
          <label className="label">Notes (optional)</label>
          <textarea className="input" value={form.notes} onChange={e => setForm(f => ({...f, notes: e.target.value}))} />
        </div>
        <button className="btn" disabled={!startISO || !selectedService}>Confirm booking</button>
        {status && <p className="text-sm text-gray-600">{status}</p>}
      </form>
    </div>
  );
}
