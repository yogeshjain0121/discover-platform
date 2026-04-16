import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, TrendingUp, Ticket, DollarSign, Calendar, PlusCircle, Users } from 'lucide-react';
import { api } from '../api';
import type { OrganizerDashboard as Dashboard } from '../types';
import { formatDate } from '../i18n';

export default function OrganizerDashboard() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.getOrganizerDashboard(id)
      .then(setData)
      .catch(() => setError('Could not load dashboard'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-3 border-primary-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error || !data) return (
    <div className="min-h-screen flex items-center justify-center flex-col gap-4">
      <p className="text-gray-600">{error}</p>
      <button onClick={() => navigate('/organizer')} className="text-primary-600 font-medium">Back to Portal</button>
    </div>
  );

  const { organizer, stats, events } = data;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-700 to-primary-500 px-5 pt-12 pb-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={() => navigate('/organizer')} className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
            <ArrowLeft size={16} className="text-white" />
          </button>
          <div>
            <p className="text-primary-200 text-xs">Organizer Dashboard</p>
            <h1 className="font-extrabold text-lg leading-tight">{organizer.name}</h1>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 mt-2">
          <div className="bg-white/15 rounded-2xl p-3">
            <div className="flex items-center gap-1.5 text-primary-200 mb-1">
              <DollarSign size={13} />
              <span className="text-xs">Net Revenue</span>
            </div>
            <p className="text-xl font-extrabold">₹{stats.net_revenue.toLocaleString('en-IN')}</p>
            <p className="text-xs text-primary-200">after 5% convenience fee</p>
          </div>
          <div className="bg-white/15 rounded-2xl p-3">
            <div className="flex items-center gap-1.5 text-primary-200 mb-1">
              <Ticket size={13} />
              <span className="text-xs">Tickets Sold</span>
            </div>
            <p className="text-xl font-extrabold">{stats.total_tickets_sold.toLocaleString()}</p>
            <p className="text-xs text-primary-200">across all events</p>
          </div>
          <div className="bg-white/15 rounded-2xl p-3">
            <div className="flex items-center gap-1.5 text-primary-200 mb-1">
              <Calendar size={13} />
              <span className="text-xs">Total Events</span>
            </div>
            <p className="text-xl font-extrabold">{stats.total_events}</p>
          </div>
          <div className="bg-white/15 rounded-2xl p-3">
            <div className="flex items-center gap-1.5 text-primary-200 mb-1">
              <TrendingUp size={13} />
              <span className="text-xs">Gross Revenue</span>
            </div>
            <p className="text-xl font-extrabold">₹{stats.gross_revenue.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 pt-4">
        {/* Payout note */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-sm text-emerald-800 mb-4">
          💚 Payouts settled within <strong>48 hours</strong> post-event via UPI or bank transfer (NEFT/IMPS).
        </div>

        {/* List new event CTA */}
        <Link
          to="/organizer/list"
          className="flex items-center justify-center gap-2 py-3.5 bg-primary-600 text-white font-bold text-sm rounded-2xl mb-5"
        >
          <PlusCircle size={16} />
          List a New Event
        </Link>

        {/* Events */}
        <h2 className="font-bold text-gray-900 mb-3">Your Events</h2>

        {events.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            <Calendar size={40} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">No events yet. List your first event!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map(e => (
              <div key={e.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="flex">
                  {e.image_url && (
                    <img src={e.image_url} alt={e.title} className="w-20 h-20 object-cover flex-shrink-0" />
                  )}
                  <div className="flex-1 p-3 min-w-0">
                    <p className="font-bold text-gray-900 text-sm line-clamp-1">{e.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(e.date, 'en')} · {e.zone}</p>

                    {/* Occupancy bar */}
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span className="flex items-center gap-1"><Users size={10} />{e.booked_count}/{e.capacity}</span>
                        <span>{e.occupancy}% full</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${e.occupancy > 80 ? 'bg-orange-500' : 'bg-primary-500'}`}
                          style={{ width: `${Math.min(e.occupancy, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Revenue row */}
                <div className="px-4 py-2.5 border-t border-gray-50 flex items-center justify-between">
                  <div className="text-xs text-gray-500">
                    Gross: <span className="font-semibold text-gray-800">₹{e.gross_revenue.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Fee: <span className="text-orange-600 font-semibold">₹{(e.gross_revenue - e.net_revenue).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-xs">
                    Net: <span className="font-bold text-emerald-600">₹{e.net_revenue.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
