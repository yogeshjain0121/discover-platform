import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, CATEGORY_ICONS, ZONES } from '../types';
import { t } from '../i18n';
import type { Language } from '../types';

export interface Filters {
  category: string;
  zone: string;
  date: string;
  city: string;
}

interface FilterBarProps {
  filters: Filters;
  onChange: (f: Filters) => void;
  lang: Language;
}

const DATE_PRESETS = [
  { label: 'All', value: '' },
  { label: 'Today', value: 'today' },
  { label: 'Tomorrow', value: 'tomorrow' },
  { label: 'This Weekend', value: 'weekend' },
];

export function FilterBar({ filters, onChange, lang }: FilterBarProps) {
  const [showPanel, setShowPanel] = useState(false);
  const zones = ZONES[filters.city] || [];

  const activeCount = [filters.category, filters.zone, filters.date].filter(Boolean).length;

  function setFilter(key: keyof Filters, val: string) {
    onChange({ ...filters, [key]: val });
  }

  return (
    <>
      {/* Scrollable category chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        <button
          onClick={() => setFilter('category', '')}
          className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors
            ${!filters.category ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          {t('home.filter.all', lang)}
        </button>
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter('category', filters.category === cat ? '' : cat)}
            className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-colors
              ${filters.category === cat ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            <span>{CATEGORY_ICONS[cat]}</span> {cat}
          </button>
        ))}
      </div>

      {/* Date + Filter button row */}
      <div className="flex gap-2 mt-2 overflow-x-auto pb-1 scrollbar-hide">
        {DATE_PRESETS.map(p => (
          <button
            key={p.value}
            onClick={() => setFilter('date', filters.date === p.value ? '' : p.value)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors
              ${filters.date === p.value ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            {p.label}
          </button>
        ))}
        <button
          onClick={() => setShowPanel(true)}
          className={`flex-shrink-0 flex items-center gap-1.5 ml-auto px-3 py-1.5 rounded-full text-xs font-medium border transition-colors
            ${activeCount > 0 ? 'border-primary-500 text-primary-600 bg-primary-50' : 'border-gray-300 text-gray-600 bg-white'}`}
        >
          <SlidersHorizontal size={13} />
          Filters {activeCount > 0 && <span className="bg-primary-600 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center">{activeCount}</span>}
        </button>
      </div>

      {/* Filter Slide Panel */}
      {showPanel && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end" onClick={() => setShowPanel(false)}>
          <div className="bg-black/40 absolute inset-0" />
          <div
            className="relative bg-white rounded-t-3xl p-6 z-10 max-h-[75vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-lg text-gray-900">Filters</h3>
              <button onClick={() => setShowPanel(false)} className="p-1.5 rounded-full bg-gray-100">
                <X size={16} />
              </button>
            </div>

            {/* City */}
            <div className="mb-5">
              <p className="text-sm font-semibold text-gray-700 mb-2">City</p>
              <div className="flex gap-2">
                {['Bangalore', 'Chennai'].map(city => (
                  <button
                    key={city}
                    onClick={() => onChange({ ...filters, city, zone: '' })}
                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors
                      ${filters.city === city ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            {/* Zone */}
            <div className="mb-5">
              <p className="text-sm font-semibold text-gray-700 mb-2">Area</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilter('zone', '')}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors
                    ${!filters.zone ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  All Areas
                </button>
                {zones.map(z => (
                  <button
                    key={z}
                    onClick={() => setFilter('zone', filters.zone === z ? '' : z)}
                    className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors
                      ${filters.zone === z ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-700'}`}
                  >
                    {z}
                  </button>
                ))}
              </div>
            </div>

            {/* Reset */}
            <button
              onClick={() => { onChange({ ...filters, category: '', zone: '', date: '' }); setShowPanel(false); }}
              className="w-full py-3 text-sm font-semibold text-primary-600 border border-primary-200 rounded-2xl mt-2"
            >
              Reset Filters
            </button>
            <button
              onClick={() => setShowPanel(false)}
              className="w-full py-3 text-sm font-semibold text-white bg-primary-600 rounded-2xl mt-2"
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </>
  );
}
