import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle, Calendar, MapPin, Share2, Download, Home, Users } from 'lucide-react';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import type { Booking } from '../types';
import { t, formatDate } from '../i18n';

export default function BookingConfirmation() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { lang } = useApp();
  const [booking, setBooking] = useState<Booking | null>((location.state as any)?.booking || null);
  const [loading, setLoading] = useState(!booking);

  useEffect(() => {
    if (booking || !id) return;
    api.getBooking(id).then(setBooking).finally(() => setLoading(false));
  }, [id, booking]);

  async function handleShare() {
    const text = booking ? `I'm attending ${booking.event_title}! 🎉 Ticket: ${booking.ticket_code}` : '';
    if (navigator.share) {
      try { await navigator.share({ text, url: window.location.href }); } catch { /* cancelled */ }
    } else {
      navigator.clipboard.writeText(text);
      alert('Details copied!');
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!booking) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Booking not found</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Success header */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 px-6 pt-16 pb-8 text-center text-white">
        <div className="flex justify-center mb-3">
          <CheckCircle size={56} strokeWidth={1.5} />
        </div>
        <h1 className="text-2xl font-extrabold">{t('confirm.title', lang)}</h1>
        <p className="text-emerald-100 text-sm mt-1">
          {booking.quantity} ticket{booking.quantity > 1 ? 's' : ''} confirmed
        </p>
      </div>

      <div className="flex-1 max-w-md mx-auto w-full px-5 -mt-4">
        {/* Ticket card */}
        <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
          {/* Ticket header */}
          <div className="bg-primary-600 px-5 py-4 text-white">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary-200">{t('confirm.ticket', lang)}</p>
            <h2 className="font-extrabold text-lg leading-snug mt-1">{booking.event_title}</h2>
          </div>

          {/* Perforated edge */}
          <div className="flex items-center -mx-0">
            <div className="w-4 h-4 rounded-full bg-gray-50 -ml-2 flex-shrink-0" />
            <div className="flex-1 border-t-2 border-dashed border-gray-200" />
            <div className="w-4 h-4 rounded-full bg-gray-50 -mr-2 flex-shrink-0" />
          </div>

          {/* Ticket body */}
          <div className="px-5 py-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Calendar size={14} className="text-primary-600" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Date & Time</p>
                <p className="text-sm font-semibold text-gray-800">
                  {booking.event_date ? formatDate(booking.event_date, lang) : ''} · {booking.event_time}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin size={14} className="text-primary-600" />
              </div>
              <div>
                <p className="text-xs text-gray-400">Venue</p>
                <p className="text-sm font-semibold text-gray-800">{booking.event_venue}</p>
                <p className="text-xs text-gray-500">{booking.event_zone}, {booking.event_city}</p>
              </div>
            </div>

            {booking.attendees.length > 0 && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Users size={14} className="text-primary-600" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Attendees</p>
                  {booking.attendees.map((a, i) => (
                    <p key={i} className="text-sm font-semibold text-gray-800">{a.name || `Guest ${i+1}`}</p>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Perforated edge */}
          <div className="flex items-center -mx-0">
            <div className="w-4 h-4 rounded-full bg-gray-50 -ml-2 flex-shrink-0" />
            <div className="flex-1 border-t-2 border-dashed border-gray-200" />
            <div className="w-4 h-4 rounded-full bg-gray-50 -mr-2 flex-shrink-0" />
          </div>

          {/* Ticket code */}
          <div className="px-5 py-5 text-center">
            <p className="text-xs text-gray-400 mb-1">{t('confirm.code', lang)}</p>
            <p className="font-mono text-2xl font-extrabold text-gray-900 tracking-widest bg-gray-50 rounded-xl py-3 px-4">
              {booking.ticket_code}
            </p>
            <p className="text-xs text-gray-400 mt-2">Show this at the event entrance</p>
          </div>
        </div>

        {/* Payment summary */}
        <div className="bg-white rounded-2xl p-4 mt-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Payment Summary</p>
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm text-gray-600">
              <span>Tickets ({booking.quantity}x)</span>
              <span>₹{booking.base_amount.toLocaleString('en-IN')}</span>
            </div>
            {booking.fee_amount > 0 && (
              <div className="flex justify-between text-sm text-gray-500">
                <span>Convenience fee (5%)</span>
                <span>₹{booking.fee_amount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
              <span>Total Paid</span>
              <span className="text-emerald-600">₹{booking.total_amount.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-2">via {booking.payment_method?.toUpperCase()}</p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-4 mb-8">
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-white border border-gray-200 text-gray-700 font-semibold text-sm rounded-2xl shadow-sm"
          >
            <Share2 size={16} />
            {t('confirm.share', lang)}
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-primary-600 text-white font-semibold text-sm rounded-2xl"
          >
            <Home size={16} />
            {t('confirm.home', lang)}
          </button>
        </div>
      </div>
    </div>
  );
}
