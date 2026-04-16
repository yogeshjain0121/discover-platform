import { useState, useEffect, useCallback } from 'react';
import { Search, Bell, MapPin, ChevronDown } from 'lucide-react';
import { api } from '../api';
import { useApp, useProfile } from '../context/AppContext';
import { EventCard } from '../components/EventCard';
import { FilterBar } from '../components/FilterBar';
import type { Filters } from '../components/FilterBar';
import type { Event } from '../types';
import { t, formatDate } from '../i18n';

function getDatePreset(preset: string): string {
  const now = new Date();
  if (preset === 'today') {
    return now.toISOString().split('T')[0];
  }
  if (preset === 'tomorrow') {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }
  return '';
}

export default function Home() {
  const { lang } = useApp();
  const profile = useProfile();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>({
    city: profile.city || 'Bangalore',
    zone: profile.zones?.[0] || '',
    category: '',
    date: '',
  });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('home.morning', lang) : hour < 17 ? t('home.afternoon', lang) : t('home.evening', lang);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { city: filters.city };
      if (filters.zone) params.zone = filters.zone;
      if (filters.category) params.category = filters.category;
      if (filters.date && filters.date !== 'weekend') {
        const date = getDatePreset(filters.date) || filters.date;
        if (date) params.date = date;
      }
      if (search) params.search = search;
      const data = await api.getEvents(params);

      // Weekend filter: show Fri/Sat/Sun
      if (filters.date === 'weekend') {
        const now = new Date();
        const day = now.getDay();
        const daysUntilFri = (5 - day + 7) % 7;
        const weekendDates = new Set<string>();
        for (let i = 0; i <= 2; i++) {
          const d = new Date(now);
          d.setDate(d.getDate() + daysUntilFri + i);
          weekendDates.add(d.toISOString().split('T')[0]);
        }
        setEvents(data.filter(e => weekendDates.has(e.date)));
      } else {
        setEvents(data);
      }
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [filters, search]);

  useEffect(() => {
    const timer = setTimeout(fetchEvents, search ? 400 : 0);
    return () => clearTimeout(timer);
  }, [fetchEvents]);

  const trending = events.filter(e => e.tickets_sold / e.capacity > 0.6).slice(0, 3);
  const all = events;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-700 to-primary-500 px-5 pt-12 pb-6">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-1">
            <div>
              <p className="text-primary-200 text-sm">
                {t('home.greeting', lang)}, {greeting}{profile.name ? ` ${profile.name}` : ''}
              </p>
              <h1 className="text-white text-xl font-extrabold leading-tight">
                {t('home.tagline', lang)}
              </h1>
            </div>
            <button className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Bell size={18} className="text-white" />
            </button>
          </div>

          {/* City selector */}
          <button
            className="flex items-center gap-1 mt-1 bg-white/20 rounded-full px-3 py-1"
            onClick={() => setFilters(f => ({ ...f, city: f.city === 'Bangalore' ? 'Chennai' : 'Bangalore', zone: '' }))}
          >
            <MapPin size={12} className="text-primary-200" />
            <span className="text-white text-xs font-semibold">{filters.city}</span>
            <ChevronDown size={12} className="text-primary-200" />
          </button>

          {/* Search */}
          <div className="mt-3 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t('home.search', lang)}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-3 bg-white rounded-2xl text-sm font-medium text-gray-800 placeholder-gray-400 outline-none shadow-sm"
            />
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4">
        {/* Filters */}
        <FilterBar filters={filters} onChange={setFilters} lang={lang} />

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : all.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">🔍</div>
            <p className="font-semibold text-gray-700">{t('home.no_events', lang)}</p>
            <p className="text-sm text-gray-400 mt-1">{t('home.try_different', lang)}</p>
          </div>
        ) : (
          <>
            {/* Trending */}
            {trending.length > 0 && !search && (
              <div className="mt-5">
                <h2 className="font-bold text-gray-900 text-base mb-3">{t('home.trending', lang)} 🔥</h2>
                <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
                  {trending.map(e => (
                    <div key={e.id} className="w-64 flex-shrink-0">
                      <EventCard event={e} lang={lang} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* All events */}
            <div className="mt-5">
              <h2 className="font-bold text-gray-900 text-base mb-3">
                {search ? `Results for "${search}"` : filters.zone ? filters.zone : t('home.nearby', lang)}
                <span className="text-gray-400 font-normal ml-2 text-sm">({all.length})</span>
              </h2>
              <div className="flex flex-col gap-4">
                {all.map(e => <EventCard key={e.id} event={e} lang={lang} />)}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
