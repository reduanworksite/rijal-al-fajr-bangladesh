import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Clock, MapPin, MoonStar, Sun, Sunrise, Sunset } from 'lucide-react';
import {
  ALL_TIMES_ORDER, DISTRICTS_EN, currentAndNext, fetchTimings, formatCountdown,
  loadCachedTimings, themeFor, type PrayerTimings,
} from '../lib/prayer';
import { prayerName, useLang, t } from '../lib/i18n';

const CITY_KEY = 'rafbd-city-v1';

export function usePrayerTimes() {
  const [cityEn, setCityEn] = useState<string>(() => {
    try {
      return localStorage.getItem(CITY_KEY) ?? 'Kishoreganj';
    } catch {
      return 'Kishoreganj';
    }
  });
  const [timings, setTimings] = useState<PrayerTimings | null>(() => loadCachedTimings());
  const [loading, setLoading] = useState(!timings);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchTimings(cityEn)
      .then((fresh) => {
        if (!cancelled) {
          setTimings(fresh);
          setError(null);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load prayer times');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cityEn]);

  const changeCity = (en: string) => {
    setCityEn(en);
    try {
      localStorage.setItem(CITY_KEY, en);
    } catch {
      // ignore
    }
  };

  return { cityEn, changeCity, timings, loading, error };
}

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Live countdown card: current/next prayer + countdown + Hijri/Gregorian date. */
export function CountdownCard({ timings }: { timings: PrayerTimings | null }) {
  const { lang } = useLang();
  const now = useNow();
  const info = useMemo(() => (timings ? currentAndNext(timings, now) : null), [timings, now]);
  if (!timings || !info) {
    return (
      <div className="rounded-3xl bg-white/90 p-6 shadow-xl backdrop-blur dark:bg-[#071D29]/90">
        <p className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <Clock className="h-4 w-4 animate-spin" aria-hidden /> {lang === 'bn' ? 'নামাজের সময় লোড হচ্ছে…' : 'Loading prayer times…'}
        </p>
      </div>
    );
  }
  const theme = themeFor(info.period);
  const dark = info.period === 'Isha' || info.period === 'Night';
  return (
    <div className={`rounded-3xl bg-gradient-to-br p-6 shadow-xl ${theme.gradient} ${dark ? 'text-white' : 'text-emerald-950'}`}>
      <p className="text-xs font-bold tracking-widest uppercase opacity-70">{theme.labelBn}</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold opacity-80">{t('nextPrayer', lang)}: {prayerName(info.next, lang)}</p>
          <p className="mt-1 font-mono text-4xl font-extrabold tracking-tight sm:text-5xl" aria-live="off">
            {formatCountdown(info.nextInMs)}
          </p>
          <p className="mt-1 text-xs opacity-75">
            {t('countdownTo', lang)} • {timings.dateGregorian} • {timings.dateHijri}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold opacity-75">{t('currentPrayer', lang)}</p>
          <p className="text-lg font-bold">{info.current ? prayerName(info.current, lang) : lang === 'bn' ? 'রাত' : 'Night'}</p>
          <p className="mt-1 text-xs opacity-75">{lang === 'bn' ? 'ফজর' : 'Fajr'} {timings.Fajr} • {lang === 'bn' ? 'মাগরিব' : 'Maghrib'} {timings.Maghrib}</p>
        </div>
      </div>
    </div>
  );
}

const TIME_ICONS: Record<string, typeof Sunrise> = {
  Fajr: Sunrise,
  Sunrise: Sun,
  Dhuhr: Sun,
  Asr: Sun,
  Maghrib: Sunset,
  Isha: MoonStar,
};

/** Full timetable + district selector. */
export function PrayerTimetable() {
  const { lang } = useLang();
  const { cityEn, changeCity, timings, loading, error } = usePrayerTimes();
  const now = useNow(30_000);
  const info = useMemo(() => (timings ? currentAndNext(timings, now) : null), [timings, now]);
  const cityBn = DISTRICTS_EN.find((d) => d.en === cityEn)?.bn ?? cityEn;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm font-bold text-emerald-950 dark:text-white">
          <MapPin className="h-4 w-4 text-[#059669]" aria-hidden />
          {lang === 'bn' ? 'জেলা নির্বাচন করুন' : 'Select district'}
        </label>
        <select
          value={cityEn}
          onChange={(e) => changeCity(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold dark:border-white/20 dark:bg-white/10 dark:text-white"
          aria-label={lang === 'bn' ? 'জেলা' : 'District'}
        >
          {DISTRICTS_EN.map((d) => (
            <option key={d.en} value={d.en}>{d.bn} — {d.en}</option>
          ))}
        </select>
        {timings && (
          <span className="text-sm text-slate-600 dark:text-slate-300">
            {cityBn} • {timings.dateGregorian} • {timings.dateHijri}
          </span>
        )}
      </div>

      {error && timings?.fromCache && (
        <div className="mb-5 flex items-start gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/50 dark:text-amber-200" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>
            {lang === 'bn'
              ? `সর্বশেষ নামাজের সময়সূচি দেখানো হচ্ছে (${timings.fetchedAt.slice(0, 10)}) — লাইভ সময় আনতে সমস্যা হয়েছে। স্থানীয় মসজিদের ঘোষিত সময়ই চূড়ান্ত।`
              : `Showing the last fetched timetable (${timings.fetchedAt.slice(0, 10)}) — live times could not be loaded. Your local mosque's announced time is final.`}
          </span>
        </div>
      )}
      {error && !timings && (
        <div className="mb-5 flex items-start gap-2 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-900" role="alert">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{lang === 'bn' ? 'নামাজের সময় এখন লোড করা যাচ্ছে না। অনুগ্রহ করে পরে আবার চেষ্টা করুন।' : 'Prayer times could not be loaded right now. Please try again later.'}</span>
        </div>
      )}
      {loading && !timings && <p className="py-8 text-center text-sm text-slate-500">{lang === 'bn' ? 'নামাজের সময় লোড হচ্ছে…' : 'Loading prayer times…'}</p>}

      {timings && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {ALL_TIMES_ORDER.map((key) => {
              const Icon = TIME_ICONS[key] ?? Sun;
              const isNext = info?.next === key;
              const isCurrent = info?.current === key;
              return (
                <div
                  key={key}
                  className={`card-hover rounded-2xl border p-4 text-center shadow-sm ${
                    isNext
                      ? 'border-[#D4AF37] bg-[#064E3B] text-white'
                      : 'border-emerald-900/10 bg-white dark:border-white/10 dark:bg-white/5 dark:text-white'
                  }`}
                >
                  <Icon className={`mx-auto h-6 w-6 ${isNext ? 'text-[#F5D78E]' : 'text-[#059669]'}`} aria-hidden />
                  <p className="mt-2 text-sm font-bold">{prayerName(key, lang)}</p>
                  <p className="mt-0.5 font-mono text-lg font-extrabold">{timings[key]}</p>
                  {isNext && <p className="mt-1 text-[11px] font-bold text-[#F5D78E]">{lang === 'bn' ? 'পরবর্তী' : 'NEXT'}</p>}
                  {isCurrent && !isNext && <p className="mt-1 text-[11px] font-bold text-[#059669]">{lang === 'bn' ? 'বর্তমান' : 'NOW'}</p>}
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'উপরের সময়গুলো নামাজের শুরুর সময় (হানাফি আসর, Aladhan API) — স্থানীয় মসজিদের জামাতের সময় আলাদা হতে পারে; মসজিদের ঘোষিত সময় অনুসরণ করুন।'
              : 'Times above are prayer start times (Hanafi Asr, via Aladhan API) — local mosque congregation (jamaat) times may differ; follow your mosque’s announced time.'}
          </p>
        </>
      )}
    </div>
  );
}
