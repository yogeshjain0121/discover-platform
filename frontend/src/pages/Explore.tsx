import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { api } from '../api';
import { useApp, useProfile } from '../context/AppContext';
import { EventCard } from '../components/EventCard';
import type { Event } from '../types';
import { CATEGORIES, CATEGORY_ICONS } from '../types';
import { t } from '../i18n';

export default function Explore() {
  const { lang } = useApp();
  const profile = useProfile();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      const params: Record<string, string> = { city: profile.city || 'Bangalore' };
      if (search) params.search = search;
      if (category) params.category = category;
      const data = await api.getEvents(params).catch(() => []);
      setEvents(data);
      setLoading(false);
    }, search ? 350 : 0);
    return () => clearTimeout(timer);
  }, [search, category, profile.city]);

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white px-5 pt-12 pb-4 border-b border-gray-100">
        <h1 className="font-extrabold text-xl text-gray-900">Explore</h1>
        <div className="mt-3 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={t('home.search', lang)}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-3 bg-gray-50 rounded-2xl text-sm font-medium text-gray-800 placeholder-gray-400 outline-none border border-gray-200"
          />
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4">
        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setCategory('')}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors
              ${!category ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}
          >
            All
          </button>
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => setCategory(category === c ? '' : c)}
              className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-colors
                ${category === c ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}
            >
              {CATEGORY_ICONS[c]} {c}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            {events.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-5xl mb-3">🔍</p>
                <p className="font-semibold text-gray-600">No events found</p>
              </div>
            ) : events.map(e => <EventCard key={e.id} event={e} lang={lang} />)}
          </div>
        )}
      </div>
    </div>
  );
}
