import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Image, CheckCircle } from 'lucide-react';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import { CATEGORIES, CITIES, ZONES } from '../types';
import { t } from '../i18n';

const IMAGE_SUGGESTIONS: Record<string, string> = {
  Music: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800&q=80',
  Food: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
  Arts: 'https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800&q=80',
  Sports: 'https://images.unsplash.com/photo-1526676037888-7ad474b672fb?w=800&q=80',
  Entertainment: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=800&q=80',
  Wellness: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80',
  Networking: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
};

export default function OrganizerListEvent() {
  const { lang } = useApp();
  const navigate = useNavigate();
  const savedOrg = (() => {
    try { return JSON.parse(localStorage.getItem('discover_organizer') || ''); } catch { return null; }
  })();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Music',
    date: '',
    time: '07:00',
    end_time: '',
    venue: '',
    address: '',
    city: 'Bangalore',
    zone: '',
    price: '',
    capacity: '100',
    image_url: '',
    language: 'en',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  function set(key: string, val: string) {
    setForm(f => {
      const next = { ...f, [key]: val };
      if (key === 'category') next.image_url = IMAGE_SUGGESTIONS[val] || '';
      if (key === 'city') next.zone = '';
      return next;
    });
  }

  async function handleSubmit() {
    if (!form.title || !form.date || !form.venue || !form.zone) {
      setError('Please fill in all required fields (title, date, venue, area)');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await api.createEvent({
        ...form,
        price: Number(form.price) || 0,
        capacity: Number(form.capacity) || 100,
        organizer_id: savedOrg?.id,
        image_url: form.image_url || IMAGE_SUGGESTIONS[form.category] || undefined,
      } as any);
      setSuccess(true);
    } catch (e: any) {
      setError(e.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6 gap-4 text-center">
        <CheckCircle size={56} className="text-emerald-500" />
        <h2 className="text-2xl font-extrabold text-gray-900">Event Listed!</h2>
        <p className="text-gray-500 text-sm">Your event is now live on Discover. Early users can find and book it.</p>
        <div className="flex gap-3 mt-2">
          <button onClick={() => navigate('/organizer/dashboard/' + savedOrg?.id)} className="px-5 py-3 bg-primary-600 text-white font-semibold rounded-xl text-sm">
            View Dashboard
          </button>
          <button onClick={() => { setSuccess(false); setForm(f => ({ ...f, title: '', description: '' })); }} className="px-5 py-3 border border-gray-200 text-gray-700 font-semibold rounded-xl text-sm">
            List Another
          </button>
        </div>
      </div>
    );
  }

  const zones = ZONES[form.city] || [];

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      <div className="bg-white px-5 pt-12 pb-4 flex items-center gap-3 border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-xl bg-gray-100">
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-gray-900 text-lg">{t('org.list', lang)}</h1>
      </div>

      <div className="max-w-md mx-auto px-5 pt-5 space-y-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
          <h2 className="font-bold text-gray-800">Event Details</h2>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Title *</label>
            <input
              placeholder="e.g. Jazz Night at Indiranagar"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              className="w-full mt-1 px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Category *</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  onClick={() => set('category', c)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors
                    ${form.category === c ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Date *</label>
              <input
                type="date"
                value={form.date}
                min={new Date().toISOString().split('T')[0]}
                onChange={e => set('date', e.target.value)}
                className="w-full mt-1 px-3 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Start Time *</label>
              <input
                type="time"
                value={form.time}
                onChange={e => set('time', e.target.value)}
                className="w-full mt-1 px-3 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Price (₹)</label>
              <input
                type="number"
                placeholder="0 = Free"
                value={form.price}
                onChange={e => set('price', e.target.value)}
                className="w-full mt-1 px-3 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Capacity</label>
              <input
                type="number"
                value={form.capacity}
                onChange={e => set('capacity', e.target.value)}
                className="w-full mt-1 px-3 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
          <h2 className="font-bold text-gray-800">Location</h2>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">City *</label>
            <div className="flex gap-2 mt-2">
              {CITIES.map(c => (
                <button key={c} onClick={() => set('city', c)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-colors
                    ${form.city === c ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Area / Zone *</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {zones.map(z => (
                <button key={z} onClick={() => set('zone', z)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors
                    ${form.zone === z ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}>
                  {z}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Venue Name *</label>
            <input
              placeholder="e.g. The Rooftop, 5th Block"
              value={form.venue}
              onChange={e => set('venue', e.target.value)}
              className="w-full mt-1 px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Full Address</label>
            <input
              placeholder="Street address"
              value={form.address}
              onChange={e => set('address', e.target.value)}
              className="w-full mt-1 px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm space-y-4">
          <h2 className="font-bold text-gray-800">Description & Media</h2>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</label>
            <textarea
              rows={4}
              placeholder="Describe your event..."
              value={form.description}
              onChange={e => set('description', e.target.value)}
              className="w-full mt-1 px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400 resize-none"
            />
          </div>

          {form.image_url && (
            <div>
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1">
                <Image size={12} /> Cover Image Preview
              </label>
              <img src={form.image_url} alt="cover" className="w-full h-32 object-cover rounded-xl mt-2" />
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3">{error}</div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-5 py-4">
        <div className="max-w-md mx-auto">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 bg-primary-600 text-white font-bold text-base rounded-2xl disabled:opacity-70"
          >
            {loading ? 'Publishing...' : 'Publish Event'}
          </button>
          <p className="text-xs text-center text-gray-400 mt-2">Listing is free. 5% convenience fee charged to buyers.</p>
        </div>
      </div>
    </div>
  );
}
