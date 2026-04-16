import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Users, Share2, Calendar, Tag, Ticket } from 'lucide-react';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import type { Event } from '../types';
import { CATEGORY_ICONS } from '../types';
import { t, formatPrice, formatDate } from '../i18n';

export default function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { lang } = useApp();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.getEvent(id)
      .then(setEvent)
      .catch(() => setError('Event not found'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleShare() {
    if (navigator.share && event) {
      try {
        await navigator.share({ title: event.title, text: `Check out this event: ${event.title}`, url: window.location.href });
      } catch { /* user cancelled */ }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied!');
    }
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error || !event) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-6">
      <div className="text-5xl">😕</div>
      <p className="font-semibold text-gray-700">{error || 'Event not found'}</p>
      <button onClick={() => navigate(-1)} className="text-primary-600 font-medium">Go Back</button>
    </div>
  );

  const soldOut = event.available <= 0;
  const icon = CATEGORY_ICONS[event.category] || '📅';
  const pct = Math.round((event.tickets_sold / event.capacity) * 100);

  return (
    <div className="min-h-screen bg-white pb-32">
      {/* Hero */}
      <div className="relative">
        {event.image_url ? (
          <img src={event.image_url} alt={event.title} className="w-full h-64 object-cover" />
        ) : (
          <div className="w-full h-64 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center text-7xl">
            {icon}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Back & Share */}
        <div className="absolute top-12 left-4 right-4 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center"
          >
            <ArrowLeft size={18} className="text-white" />
          </button>
          <button
            onClick={handleShare}
            className="w-10 h-10 bg-black/40 backdrop-blur-sm rounded-full flex items-center justify-center"
          >
            <Share2 size={16} className="text-white" />
          </button>
        </div>

        {/* Category */}
        <div className="absolute bottom-4 left-4">
          <span className="bg-white/90 backdrop-blur-sm text-xs font-bold text-gray-700 px-3 py-1.5 rounded-full">
            {icon} {event.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="px-5 pt-5 max-w-md mx-auto">
        <h1 className="text-2xl font-extrabold text-gray-900 leading-tight">{event.title}</h1>

        {event.organizer_name && (
          <p className="text-sm text-gray-500 mt-1">{t('event.by', lang)} <span className="font-semibold text-gray-700">{event.organizer_name}</span></p>
        )}

        {/* Key details */}
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex items-center gap-3 text-gray-700">
            <div className="w-9 h-9 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <Calendar size={16} className="text-primary-600" />
            </div>
            <div>
              <p className="font-semibold text-sm">{formatDate(event.date, lang)}</p>
              <p className="text-xs text-gray-500">{event.time}{event.end_time ? ` – ${event.end_time}` : ''}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-gray-700">
            <div className="w-9 h-9 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <MapPin size={16} className="text-primary-600" />
            </div>
            <div>
              <p className="font-semibold text-sm">{event.venue}</p>
              <p className="text-xs text-gray-500">{event.address || event.zone}, {event.city}</p>
            </div>
          </div>

          {event.tags.length > 0 && (
            <div className="flex items-start gap-3 text-gray-700">
              <div className="w-9 h-9 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <Tag size={16} className="text-primary-600" />
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {event.tags.map(tag => (
                  <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">#{tag}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Attendance meter */}
        <div className="mt-4 p-3 bg-gray-50 rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Users size={14} />
              <span><strong>{event.tickets_sold}</strong> attending</span>
            </div>
            <span className="text-xs text-gray-400">{event.available} {t('event.available', lang)}</span>
          </div>
          <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${pct > 80 ? 'bg-orange-500' : 'bg-primary-500'}`}
              style={{ width: `${Math.min(pct, 100)}%` }}
            />
          </div>
        </div>

        {/* Description */}
        <div className="mt-5">
          <h2 className="font-bold text-gray-900 mb-2">About this event</h2>
          <p className="text-gray-600 text-sm leading-relaxed">{event.description}</p>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-5 py-4">
        <div className="max-w-md mx-auto flex items-center gap-4">
          <div>
            <p className="text-xs text-gray-500">Price per ticket</p>
            <p className="text-xl font-extrabold text-primary-700">{formatPrice(event.price, lang)}</p>
          </div>
          {soldOut ? (
            <div className="flex-1 py-4 bg-gray-200 text-gray-500 font-bold text-center rounded-2xl">
              Sold Out
            </div>
          ) : (
            <Link
              to={`/book/${event.id}`}
              className="flex-1 py-4 bg-primary-600 text-white font-bold text-center rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <Ticket size={16} />
              {t('event.book', lang)}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
