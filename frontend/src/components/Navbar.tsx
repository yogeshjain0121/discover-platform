import { NavLink, useLocation } from 'react-router-dom';
import { Home, Ticket, PlusCircle, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n';

export function Navbar() {
  const { lang } = useApp();
  const location = useLocation();

  // Hide navbar on onboarding & booking flow
  const hidden = ['/onboarding', '/book/', '/booking/confirm/'].some(p =>
    location.pathname.startsWith(p)
  );
  if (hidden) return null;

  const links = [
    { to: '/', label: t('nav.home', lang), icon: Home, exact: true },
    { to: '/explore', label: t('nav.explore', lang), icon: Compass },
    { to: '/my-bookings', label: t('nav.bookings', lang), icon: Ticket },
    { to: '/organizer', label: t('nav.organizer', lang), icon: PlusCircle },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
      <div className="max-w-md mx-auto flex">
        {links.map(({ to, label, icon: Icon, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors
              ${isActive ? 'text-primary-600' : 'text-gray-400 hover:text-gray-600'}`
            }
          >
            <Icon size={20} strokeWidth={2} />
            <span className="text-[10px] font-medium leading-tight">{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
