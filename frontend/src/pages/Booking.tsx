import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Users, CreditCard, Wallet, Smartphone, ChevronRight } from 'lucide-react';
import { api } from '../api';
import { useApp, useProfile } from '../context/AppContext';
import type { Event, Attendee } from '../types';
import { PAYMENT_METHODS } from '../types';
import { t, formatPrice, formatDate } from '../i18n';

const FEE_RATE = 0.05;

export default function Booking() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { lang } = useApp();
  const profile = useProfile();

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [qty, setQty] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<string>('upi');
  const [attendees, setAttendees] = useState<Attendee[]>([{ name: profile.name || '', email: '' }]);
  const [showGroup, setShowGroup] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.getEvent(id)
      .then(e => { setEvent(e); setLoading(false); })
      .catch(() => { setError('Event not found'); setLoading(false); });
  }, [id]);

  useEffect(() => {
    setAttendees(prev => {
      const next: Attendee[] = [];
      for (let i = 0; i < qty; i++) {
        next.push(prev[i] || { name: i === 0 ? (profile.name || '') : '', email: '' });
      }
      return next;
    });
  }, [qty, profile.name]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!event) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-600">{error || 'Event not found'}</p>
    </div>
  );

  const base = event.price * qty;
  const fee = Math.round(base * FEE_RATE);
  const total = base + fee;
  const maxQty = Math.min(event.available, 10);

  async function handleBook() {
    if (!event) return;
    setSubmitting(true);
    setError('');
    try {
      const booking = await api.createBooking({
        event_id: event.id,
        user_id: profile.id || undefined,
        quantity: qty,
        attendees: showGroup ? attendees : [attendees[0]],
        payment_method: paymentMethod,
      });
      navigate(`/booking/confirm/${booking.id}`, { state: { booking } });
    } catch (e: any) {
      setError(e.message || 'Booking failed. Please try again.');
      setSubmitting(false);
    }
  }

  const payIcons: Record<string, React.ReactNode> = {
    upi: <Smartphone size={18} />,
    card: <CreditCard size={18} />,
    wallet: <Wallet size={18} />,
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <div className="bg-white px-5 pt-12 pb-4 flex items-center gap-3 border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-gray-900 text-lg">{t('booking.title', lang)}</h1>
      </div>

      <div className="max-w-md mx-auto px-5 pt-5 space-y-4">
        {/* Event summary */}
        <div className="bg-white rounded-2xl p-4 flex gap-3 items-center shadow-sm">
          {event.image_url ? (
            <img src={event.image_url} alt={event.title} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-primary-50 flex items-center justify-center text-2xl flex-shrink-0">🎵</div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-gray-900 text-sm leading-snug line-clamp-2">{event.title}</p>
            <p className="text-xs text-gray-500 mt-0.5">{formatDate(event.date, lang)} · {event.time}</p>
            <p className="text-xs text-gray-500 truncate">{event.venue}</p>
          </div>
        </div>

        {/* Quantity */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold text-gray-900">{t('booking.select_qty', lang)}</p>
            <p className="text-xs text-gray-400">{event.available} left</p>
          </div>
          <div className="flex items-center justify-between">
            <button
              onClick={() => setQty(q => Math.max(1, q - 1))}
              className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center active:scale-95 transition-transform disabled:opacity-40"
              disabled={qty <= 1}
            >
              <Minus size={16} />
            </button>
            <div className="text-center">
              <p className="text-3xl font-extrabold text-gray-900">{qty}</p>
              <p className="text-xs text-gray-400">{qty === 1 ? 'ticket' : 'tickets'}</p>
            </div>
            <button
              onClick={() => setQty(q => Math.min(maxQty, q + 1))}
              className="w-10 h-10 rounded-full bg-primary-600 text-white flex items-center justify-center active:scale-95 transition-transform disabled:opacity-40"
              disabled={qty >= maxQty}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        {/* Group booking */}
        {qty >= 2 && (
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <button
              onClick={() => setShowGroup(v => !v)}
              className="flex items-center justify-between w-full"
            >
              <div className="flex items-center gap-2">
                <Users size={16} className="text-primary-600" />
                <span className="font-semibold text-gray-900 text-sm">{t('event.group', lang)}</span>
              </div>
              <ChevronRight size={16} className={`text-gray-400 transition-transform ${showGroup ? 'rotate-90' : ''}`} />
            </button>
            {showGroup && (
              <div className="mt-3 space-y-3">
                <p className="text-xs text-gray-500">{t('booking.group_note', lang)}</p>
                {attendees.map((a, i) => (
                  <div key={i} className="p-3 bg-gray-50 rounded-xl space-y-2">
                    <p className="text-xs font-semibold text-gray-600">{t('booking.attendee', lang)} {i + 1}</p>
                    <input
                      placeholder={t('booking.attendee_name', lang)}
                      value={a.name}
                      onChange={e => setAttendees(prev => prev.map((x, j) => j === i ? { ...x, name: e.target.value } : x))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
                    />
                    <input
                      placeholder={t('booking.attendee_email', lang)}
                      value={a.email || ''}
                      onChange={e => setAttendees(prev => prev.map((x, j) => j === i ? { ...x, email: e.target.value } : x))}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Payment method */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <p className="font-semibold text-gray-900 mb-3">{t('booking.payment', lang)}</p>
          <div className="space-y-2">
            {PAYMENT_METHODS.map(m => (
              <button
                key={m.id}
                onClick={() => setPaymentMethod(m.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all
                  ${paymentMethod === m.id ? 'border-primary-500 bg-primary-50' : 'border-gray-200 bg-white'}`}
              >
                {payIcons[m.id]}
                <span className="font-medium text-sm text-gray-800">{m.label}</span>
                {paymentMethod === m.id && (
                  <span className="ml-auto w-5 h-5 rounded-full bg-primary-600 text-white text-xs flex items-center justify-center">✓</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Price breakdown */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600">
              <span>{t('booking.subtotal', lang)}</span>
              <span>{event.price > 0 ? `₹${base.toLocaleString('en-IN')}` : 'Free'}</span>
            </div>
            {event.price > 0 && (
              <div className="flex justify-between text-sm text-gray-500">
                <span>{t('booking.fee', lang)}</span>
                <span>₹{fee.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-gray-900 text-base pt-2 border-t border-gray-100">
              <span>{t('booking.total', lang)}</span>
              <span className="text-primary-700">₹{total.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">
            {error}
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-5 py-4">
        <div className="max-w-md mx-auto">
          <button
            onClick={handleBook}
            disabled={submitting}
            className="w-full py-4 bg-primary-600 text-white font-bold text-base rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-70"
          >
            {submitting ? t('booking.processing', lang) : `${t('booking.pay', lang)} ₹${total.toLocaleString('en-IN')}`}
          </button>
        </div>
      </div>
    </div>
  );
}
