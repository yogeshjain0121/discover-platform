import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, BarChart2, ArrowRight, Info } from 'lucide-react';
import { api } from '../api';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';

export default function OrganizerPortal() {
  const { lang } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin() {
    if (!form.name || !form.email) { setError('Name and email are required'); return; }
    setLoading(true);
    setError('');
    try {
      const org = await api.registerOrganizer(form);
      localStorage.setItem('discover_organizer', JSON.stringify(org));
      navigate(`/organizer/dashboard/${org.id}`);
    } catch (e: any) {
      setError(e.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  }

  const savedOrg = (() => {
    try { return JSON.parse(localStorage.getItem('discover_organizer') || ''); } catch { return null; }
  })();

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-gradient-to-br from-primary-700 to-primary-500 px-5 pt-12 pb-6 text-white">
        <h1 className="text-2xl font-extrabold">{t('org.title', lang)}</h1>
        <p className="text-primary-200 text-sm mt-1">List events. Reach new audiences. Get paid.</p>
      </div>

      <div className="max-w-md mx-auto px-5 pt-5 space-y-4">
        {/* Fee info */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
          <Info size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">{t('org.fee_note', lang)}</p>
        </div>

        {/* Quick actions for existing organizer */}
        {savedOrg && (
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="text-xs text-gray-400 mb-1">Logged in as</p>
            <p className="font-bold text-gray-900">{savedOrg.name}</p>
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => navigate('/organizer/list')}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary-600 text-white font-semibold text-sm rounded-xl"
              >
                <PlusCircle size={15} />
                {t('org.list', lang)}
              </button>
              <button
                onClick={() => navigate(`/organizer/dashboard/${savedOrg.id}`)}
                className="flex-1 flex items-center justify-center gap-2 py-3 border border-primary-200 text-primary-700 font-semibold text-sm rounded-xl"
              >
                <BarChart2 size={15} />
                {t('org.dashboard', lang)}
              </button>
            </div>
          </div>
        )}

        {/* Login form */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4">{t('org.login', lang)}</h2>
          <div className="space-y-3">
            <input
              placeholder="Your name / Organisation"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
            />
            <input
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
            />
            <input
              placeholder="Phone number (optional)"
              value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary-400"
            />
          </div>
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full mt-4 py-3.5 bg-primary-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? 'Loading...' : 'Continue as Organizer'}
            {!loading && <ArrowRight size={16} />}
          </button>
        </div>

        {/* Benefits */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-3">Why list on Discover?</h3>
          <ul className="space-y-2">
            {[
              '✅ Free to list — no upfront fees',
              '📱 Reach local audiences in your city & zone',
              '💳 Integrated UPI, card & wallet payments',
              '📊 Real-time ticket sales & analytics',
              '⚡ Payouts within 48 hours post-event',
              '🚀 Free early promotion for new organizers',
            ].map(item => (
              <li key={item} className="text-sm text-gray-700">{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
