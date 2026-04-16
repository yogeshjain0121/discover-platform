import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, MapPin, ChevronRight } from 'lucide-react';
import { api } from '../api';
import { useApp, useProfile } from '../context/AppContext';
import type { Booking } from '../types';
import { t, formatDate } from '../i18n';

export default function MyBookings() {
  const { lang } = useApp();
  const profile = useProfile();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile.id) { setLoading(false); return; }
    api.getUserBookings(profile.id).then(setBookings).finally(() => setLoading(false));
  }, [profile.id]);

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white px-5 pt-12 pb-4 border-b border-gray-100">
        <h1 className="font-extrabold text-xl text-gray-900">{t('nav.bookings', lang)}</h1>
        <p className="text-sm text-gray-500 mt-0.5">Your upcoming and past events</p>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !profile.id || bookings.length === 0 ? (
          <div className="text-center py-16">
            <Ticket size={48} className="mx-auto text-gray-300 mb-3" />
            <p className="font-semibold text-gray-600">No bookings yet</p>
            <p className="text-sm text-gray-400 mt-1">Discover events and book your first ticket</p>
            <Link to="/" className="mt-4 inline-block px-6 py-3 bg-primary-600 text-white font-semibold text-sm rounded-2xl">
              Explore Events
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map(b => (
              <Link
                key={b.id}
                to={`/booking/confirm/${b.id}`}
                className="block bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="flex">
                  {b.event_image && (
                    <img src={b.event_image} alt={b.event_title} className="w-20 h-20 object-cover flex-shrink-0" />
                  )}
                  <div className="flex-1 p-3 min-w-0">
                    <p className="font-bold text-gray-900 text-sm line-clamp-1">{b.event_title}</p>
                    <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                      <Calendar size={11} />
                      <span>{b.event_date ? formatDate(b.event_date, lang) : ''}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5 text-xs text-gray-500">
                      <MapPin size={11} />
                      <span className="truncate">{b.event_venue}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md">{b.ticket_code}</span>
                      <span className="text-xs font-semibold text-emerald-600">✓ Confirmed</span>
                    </div>
                  </div>
                  <div className="flex items-center px-2">
                    <ChevronRight size={16} className="text-gray-300" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
