import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, MapPin, Heart, Globe, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CITIES, ZONES, CATEGORIES, CATEGORY_ICONS } from '../types';
import { t } from '../i18n';
import type { Language, UserProfile } from '../types';
import { v4 as uuidv4 } from '../lib/uuid';

const LANGUAGES: Array<{ code: Language; label: string; native: string }> = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिंदी' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<{
    name: string;
    city: string;
    zones: string[];
    interests: string[];
    language: Language;
  }>({
    name: '',
    city: 'Bangalore',
    zones: [],
    interests: [],
    language: 'en',
  });

  const lang = form.language;

  function toggleItem<K extends 'zones' | 'interests'>(key: K, val: string) {
    setForm(f => ({
      ...f,
      [key]: f[key].includes(val) ? f[key].filter(x => x !== val) : [...f[key], val],
    }));
  }

  async function finish() {
    setLoading(true);
    const profile: UserProfile = {
      id: uuidv4(),
      name: form.name || undefined,
      city: form.city,
      zones: form.zones,
      interests: form.interests,
      language: form.language,
    };
    try {
      await completeOnboarding(profile);
      navigate('/', { replace: true });
    } catch {
      setLoading(false);
    }
  }

  const steps = [
    {
      icon: Globe,
      title: t('onboard.language', lang),
      content: (
        <div className="flex flex-col gap-3">
          {LANGUAGES.map(l => (
            <button
              key={l.code}
              onClick={() => setForm(f => ({ ...f, language: l.code }))}
              className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all
                ${form.language === l.code ? 'border-primary-500 bg-primary-50' : 'border-gray-200 bg-white'}`}
            >
              <div className="text-left">
                <p className="font-semibold text-gray-900">{l.native}</p>
                <p className="text-sm text-gray-500">{l.label}</p>
              </div>
              {form.language === l.code && (
                <div className="w-6 h-6 rounded-full bg-primary-600 flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}
            </button>
          ))}
        </div>
      ),
    },
    {
      icon: User,
      title: t('onboard.name', lang),
      content: (
        <div>
          <input
            type="text"
            placeholder={t('onboard.name_placeholder', lang)}
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="w-full px-4 py-3.5 rounded-2xl border-2 border-gray-200 focus:border-primary-500 outline-none text-lg font-medium"
            autoFocus
          />
          <p className="text-sm text-gray-400 mt-2 ml-1">We'll use this to personalise your experience.</p>
        </div>
      ),
    },
    {
      icon: MapPin,
      title: t('onboard.city', lang),
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {CITIES.map(city => (
              <button
                key={city}
                onClick={() => setForm(f => ({ ...f, city, zones: [] }))}
                className={`p-4 rounded-2xl border-2 text-center font-semibold transition-all
                  ${form.city === city ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 bg-white text-gray-700'}`}
              >
                {city === 'Bangalore' ? '🏙️' : '🌊'}<br />{city}
              </button>
            ))}
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-700 mb-2">{t('onboard.zones', lang)}</p>
            <div className="flex flex-wrap gap-2">
              {(ZONES[form.city] || []).map(zone => (
                <button
                  key={zone}
                  onClick={() => toggleItem('zones', zone)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-colors
                    ${form.zones.includes(zone) ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600'}`}
                >
                  {zone}
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      icon: Heart,
      title: t('onboard.interests', lang),
      content: (
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => toggleItem('interests', cat)}
              className={`p-4 rounded-2xl border-2 text-center transition-all
                ${form.interests.includes(cat) ? 'border-primary-500 bg-primary-50' : 'border-gray-200 bg-white'}`}
            >
              <div className="text-3xl mb-1">{CATEGORY_ICONS[cat]}</div>
              <div className="text-sm font-semibold text-gray-800">{cat}</div>
            </button>
          ))}
        </div>
      ),
    },
  ];

  const current = steps[step];
  const isLast = step === steps.length - 1;
  const StepIcon = current.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-800 flex flex-col">
      {/* Header */}
      <div className="px-6 pt-12 pb-6 text-white text-center">
        <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <StepIcon size={28} className="text-white" />
        </div>
        <h1 className="text-2xl font-extrabold">{current.title}</h1>
        {step === 0 && <p className="text-primary-200 mt-1 text-sm">{t('onboard.sub', lang)}</p>}
      </div>

      {/* Progress dots */}
      <div className="flex justify-center gap-2 mb-4">
        {steps.map((_, i) => (
          <div key={i} className={`h-1.5 rounded-full transition-all ${i === step ? 'w-6 bg-white' : 'w-1.5 bg-white/40'}`} />
        ))}
      </div>

      {/* Card */}
      <div className="flex-1 bg-gray-50 rounded-t-3xl px-6 pt-6 pb-8 overflow-y-auto">
        {current.content}

        <div className="mt-6 flex flex-col gap-2">
          <button
            onClick={isLast ? finish : () => setStep(s => s + 1)}
            disabled={loading}
            className="w-full py-4 bg-primary-600 text-white font-bold text-base rounded-2xl flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-70"
          >
            {loading ? t('common.loading', lang) : isLast ? t('onboard.done', lang) : t('onboard.continue', lang)}
            {!loading && !isLast && <ChevronRight size={18} />}
          </button>
          {step > 0 && (
            <button onClick={() => setStep(s => s - 1)} className="text-sm text-gray-400 py-2">
              ← Back
            </button>
          )}
          {step === 0 && (
            <button onClick={() => { setStep(steps.length - 1); }} className="text-sm text-gray-400 py-2">
              {t('onboard.skip', lang)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
