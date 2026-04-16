import { Link } from 'react-router-dom';
import { MapPin, Clock, Users } from 'lucide-react';
import type { Event } from '../types';
import { CATEGORY_ICONS } from '../types';
import { formatPrice, formatDate } from '../i18n';
import type { Language } from '../types';

interface EventCardProps {
  event: Event;
  lang: Language;
  variant?: 'default' | 'compact';
}

export function EventCard({ event, lang, variant = 'default' }: EventCardProps) {
  const soldOut = event.available <= 0;
  const almostGone = !soldOut && event.available <= 10;
  const icon = CATEGORY_ICONS[event.category] || '📅';

  if (variant === 'compact') {
    return (
      <Link
        to={`/event/${event.id}`}
        className="flex gap-3 p-3 bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
      >
        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
          {event.image_url ? (
            <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-2xl">{icon}</div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 text-sm truncate">{event.title}</p>
          <p className="text-xs text-gray-500 mt-0.5">{formatDate(event.date, lang)} · {event.time}</p>
          <div className="flex items-center justify-between mt-1">
            <p className="text-xs text-gray-500 truncate">{event.zone}</p>
            <p className="text-sm font-bold text-primary-600 flex-shrink-0 ml-2">
              {formatPrice(event.price, lang)}
            </p>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={`/event/${event.id}`} className="block">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all hover:-translate-y-0.5">
        {/* Image */}
        <div className="relative h-44 bg-gray-100">
          {event.image_url ? (
            <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-5xl bg-gradient-to-br from-primary-50 to-primary-100">
              {icon}
            </div>
          )}
          {/* Category badge */}
          <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-xs font-semibold text-gray-700 px-2 py-1 rounded-full">
            {icon} {event.category}
          </span>
          {/* Status badge */}
          {soldOut && (
            <span className="absolute top-3 right-3 bg-gray-800/80 text-white text-xs font-semibold px-2 py-1 rounded-full">
              Sold Out
            </span>
          )}
          {almostGone && (
            <span className="absolute top-3 right-3 bg-orange-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
              Almost Gone!
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-bold text-gray-900 text-base leading-snug mb-2 line-clamp-2">{event.title}</h3>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-gray-500 text-sm">
              <Clock size={13} className="flex-shrink-0" />
              <span>{formatDate(event.date, lang)} · {event.time}</span>
            </div>
            <div className="flex items-center gap-1.5 text-gray-500 text-sm">
              <MapPin size={13} className="flex-shrink-0" />
              <span className="truncate">{event.venue}, {event.zone}</span>
            </div>
            {event.capacity > 0 && (
              <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                <Users size={12} className="flex-shrink-0" />
                <span>{event.tickets_sold}/{event.capacity} attending</span>
              </div>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between">
            <p className="text-lg font-extrabold text-primary-700">
              {formatPrice(event.price, lang)}
            </p>
            <span className={`text-xs px-3 py-1 rounded-full font-semibold
              ${soldOut
                ? 'bg-gray-100 text-gray-500'
                : 'bg-primary-50 text-primary-700'
              }`}>
              {soldOut ? 'Sold Out' : 'Book Now'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
