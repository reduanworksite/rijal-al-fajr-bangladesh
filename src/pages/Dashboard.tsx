import { useMemo, useState } from 'react';
import { Award, CalendarDays, CheckCircle2, MoonStar, Send, Sunrise, Sunset, Sun, Clock } from 'lucide-react';
import { DemoBanner, ProgressRing } from '../components/ui';
import { CountdownCard, usePrayerTimes } from '../components/PrayerWidgets';
import {
  computeBadges, emptyDay, loadDays, loadProfile, recalcDay, saveDay, todayDhaka,
  totalPoints, POINT_RULES, type DayRecord, type PrayerStatus,
} from '../lib/points';
import { PRAYER_ORDER, type PrayerKey } from '../lib/prayer';
import { prayerName, useLang } from '../lib/i18n';

const STATUS_OPTIONS: { value: PrayerStatus; bn: string; en: string }[] = [
  { value: 'prayed', bn: 'আদায় করেছি', en: 'Prayed' },
  { value: 'congregation', bn: 'জামাতে আদায় করেছি', en: 'Prayed in congregation' },
  { value: 'excused', bn: 'অব্যাহতিপ্রাপ্ত', en: 'Excused / N/A' },
  { value: 'not_recorded', bn: 'এখনো হয়নি', en: 'Not recorded' },
];

const PRAYER_ICONS: Record<PrayerKey, typeof Sunrise> = {
  Fajr: Sunrise,
  Dhuhr: Sun,
  Asr: Sun,
  Maghrib: Sunset,
  Isha: MoonStar,
};

/** Simple SVG bar chart — no heavy chart dependency. */
function WeeklyBars({ days }: { days: Record<string, DayRecord> }) {
  const { lang } = useLang();
  const last7 = useMemo(() => {
    const out: { label: string; points: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
      out.push({ label: key.slice(5), points: days[key]?.points ?? 0 });
    }
    return out;
  }, [days]);
  const max = 70;
  return (
    <div>
      <div className="flex h-36 items-end gap-2" role="img" aria-label={lang === 'bn' ? 'গত ৭ দিনের পয়েন্ট' : 'Points for the last 7 days'}>
        {last7.map((d) => (
          <div key={d.label} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-[11px] font-bold text-emerald-900 dark:text-white">{d.points}</span>
            <div
              className="w-full rounded-t-lg bg-gradient-to-t from-[#064E3B] to-[#D4AF37]"
              style={{ height: `${Math.max(4, (d.points / max) * 100)}%` }}
            />
            <span className="text-[10px] text-slate-500">{d.label}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-center text-xs text-slate-500">{lang === 'bn' ? 'গত ৭ দিনের দৈনিক পয়েন্ট (সর্বোচ্চ ৭০)' : 'Daily points, last 7 days (max 70)'}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { lang } = useLang();
  const { timings } = usePrayerTimes();
  const [profile] = useState(() => loadProfile());
  const [days, setDays] = useState<Record<string, DayRecord>>(() => loadDays());
  const [showSuccess, setShowSuccess] = useState<string | null>(null);
  const today = todayDhaka();
  const todayRecord = days[today] ?? emptyDay(today);
  const [draft, setDraft] = useState<Record<PrayerKey, PrayerStatus>>({ ...todayRecord.statuses });

  const total = totalPoints(days);
  const badges = computeBadges(days);
  const startDate = profile?.startDate ?? today;
  const dayNumber = useMemo(() => {
    const diff = Math.floor((new Date(today).getTime() - new Date(startDate).getTime()) / 86_400_000) + 1;
    return Math.max(1, Math.min(40, diff));
  }, [today, startDate]);
  const progressPct = Math.round((dayNumber / 40) * 100);
  const recordedDays = Object.values(days).filter((d) => d.completed > 0).length;

  // 40-day calendar cells from challenge start date.
  const calendar = useMemo(() => {
    const cells: { date: string; dayNo: number; record?: DayRecord }[] = [];
    const start = new Date(startDate);
    for (let i = 0; i < 40; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = d.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
      cells.push({ date: key, dayNo: i + 1, record: days[key] });
    }
    return cells;
  }, [startDate, days]);

  const submit = () => {
    const updated = recalcDay({ ...todayRecord, statuses: { ...draft } });
    saveDay(updated);
    setDays(loadDays());
    const bn = lang === 'bn';
    if (updated.completed === 5) {
      setShowSuccess(bn ? 'মাশাআল্লাহ! আজ আপনার পাঁচ ওয়াক্ত নামাজ সম্পন্ন হয়েছে।' : 'MashaAllah! You completed all five prayers today.');
    } else if (updated.completed === 1) {
      setShowSuccess(bn ? 'আলহামদুলিল্লাহ! আপনার নামাজের তথ্য সফলভাবে সংরক্ষিত হয়েছে।' : 'Alhamdulillah! Your prayer record has been saved.');
    } else {
      setShowSuccess(bn ? `মাশাআল্লাহ! আজ আপনার ${updated.completed} ওয়াক্ত নামাজের তথ্য সংরক্ষিত হয়েছে।` : `MashaAllah! ${updated.completed} prayers recorded for today.`);
    }
  };

  if (!profile) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-2xl font-bold text-emerald-950 dark:text-white">{lang === 'bn' ? 'আপনি এখনো নিবন্ধন করেননি' : 'You have not registered yet'}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {lang === 'bn' ? 'ড্যাশবোর্ড দেখতে প্রথমে নিবন্ধন করুন — এটি ডেমো নিবন্ধন, শুধু এই ব্রাউজারে সংরক্ষিত হবে।' : 'Please register first to see the dashboard — this is a demo registration, stored only in this browser.'}
        </p>
        <a href="#/register" className="mt-6 inline-block rounded-full bg-[#064E3B] px-8 py-3 font-bold text-white hover:bg-[#059669]">
          {lang === 'bn' ? 'নিবন্ধন করুন' : 'Register'}
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6">
      <DemoBanner />
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-emerald-950 sm:text-3xl dark:text-white">
            {lang === 'bn' ? `আসসালামু আলাইকুম, ${profile.name}!` : `Assalamu Alaikum, ${profile.name}!`}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {lang === 'bn' ? 'সদস্য আইডি' : 'Member ID'}: <span className="font-mono font-bold text-[#064E3B] dark:text-[#F5D78E]">{profile.id}</span>
            {' • '}{lang === 'bn' ? `চ্যালেঞ্জের দিন ${dayNumber}/৪০` : `Challenge day ${dayNumber}/40`}
            {' • '}{lang === 'bn' ? `শুরু: ${startDate}` : `Started: ${startDate}`}
          </p>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-emerald-900/10 bg-white px-5 py-3 shadow-sm dark:border-white/10 dark:bg-white/5">
          <ProgressRing percent={progressPct} size={72} stroke={8}>
            <span className="text-sm font-extrabold text-emerald-950 dark:text-white">{progressPct}%</span>
          </ProgressRing>
          <div className="text-sm">
            <p className="font-bold text-emerald-950 dark:text-white">{lang === 'bn' ? 'মোট পয়েন্ট' : 'Total points'}</p>
            <p className="text-2xl font-extrabold text-[#D4AF37]">{total}</p>
            <p className="text-xs text-slate-500">{lang === 'bn' ? `${recordedDays} দিন নিবন্ধিত` : `${recordedDays} days recorded`}</p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CountdownCard timings={timings} />
          {/* Daily checklist */}
          <div className="mt-5 rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-white/5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-emerald-950 dark:text-white">
              <Clock className="h-5 w-5 text-[#059669]" aria-hidden /> {lang === 'bn' ? 'আজকের নামাজের চেকলিস্ট' : "Today's Prayer Checklist"}
              <span className="ml-auto text-sm font-semibold text-slate-500">{today}</span>
            </h2>
            <div className="mt-4 space-y-3">
              {PRAYER_ORDER.map((key) => {
                const Icon = PRAYER_ICONS[key];
                return (
                  <div key={key} className="flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 p-3 sm:p-4 dark:border-white/10">
                    <Icon className="h-6 w-6 shrink-0 text-[#059669]" aria-hidden />
                    <div className="min-w-[110px] flex-1">
                      <p className="font-bold text-emerald-950 dark:text-white">{prayerName(key, lang)}</p>
                      <p className="text-xs text-slate-500">
                        {timings ? timings[key] : '—'} • {POINT_RULES[key]} {lang === 'bn' ? 'পয়েন্ট' : 'points'}
                      </p>
                    </div>
                    <select
                      value={draft[key]}
                      onChange={(e) => setDraft({ ...draft, [key]: e.target.value as PrayerStatus })}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold dark:border-white/20 dark:bg-white/10 dark:text-white"
                      aria-label={`${prayerName(key, lang)} status`}
                    >
                      {STATUS_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{lang === 'bn' ? o.bn : o.en}</option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
            <button type="button" onClick={submit} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#064E3B] px-6 py-3.5 font-bold text-white hover:bg-[#059669]">
              <Send className="h-5 w-5" aria-hidden /> {lang === 'bn' ? 'নামাজের তথ্য জমা দিন' : 'Submit Prayer Records'}
            </button>
            {showSuccess && (
              <p className="mt-4 flex items-start gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200" role="status">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#059669]" aria-hidden />
                {showSuccess}
                <span className="block">
                  {lang === 'bn'
                    ? `সম্পন্ন: ${recalcDay({ ...todayRecord, statuses: draft }).completed}/৫ • আজকের পয়েন্ট: ${recalcDay({ ...todayRecord, statuses: draft }).points}`
                    : `Completed: ${recalcDay({ ...todayRecord, statuses: draft }).completed}/5 • Today's points: ${recalcDay({ ...todayRecord, statuses: draft }).points}`}
                </span>
              </p>
            )}
            <p className="mt-3 text-xs text-slate-500">
              {lang === 'bn'
                ? 'ডেমো নোট: এই তথ্য শুধু আপনার ব্রাউজারে (localStorage) সংরক্ষিত হয় — ডাটাবেসে যায়নি, এবং সফলতার বার্তাটি ডাটাবেস নিশ্চিতকরণ নয়। ব্যাকএন্ড সংযুক্ত হলে তবেই আসল সংরক্ষণ হবে।'
                : 'Demo note: this is stored only in your browser (localStorage) — not in a database, and this success message is not a database confirmation. Real saving happens only once the backend is connected.'}
            </p>
          </div>

          {/* 40-day calendar */}
          <div className="mt-5 rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-white/5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-emerald-950 dark:text-white">
              <CalendarDays className="h-5 w-5 text-[#059669]" aria-hidden /> {lang === 'bn' ? '৪০ দিনের চ্যালেঞ্জ ক্যালেন্ডার' : '40-Day Challenge Calendar'}
            </h2>
            <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8">
              {calendar.map((c) => {
                const done = c.record?.completed ?? 0;
                const isToday = c.date === today;
                const cls =
                  done === 5
                    ? 'bg-[#064E3B] text-white'
                    : done > 0
                      ? 'bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200'
                      : isToday
                        ? 'border-2 border-[#D4AF37] bg-white dark:bg-white/10'
                        : 'bg-stone-100 text-slate-500 dark:bg-white/5 dark:text-slate-400';
                return (
                  <div key={c.date} title={`${c.date}: ${done}/5`} className={`rounded-xl px-2 py-2.5 text-center ${cls}`}>
                    <p className="text-xs font-bold">দিন {c.dayNo}</p>
                    <p className="text-[11px]">{done}/5</p>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-slate-500">
              {lang === 'bn' ? 'সবুজ = পূর্ণ দিন (৫/৫), হলুদ = আংশিক, সোনালি বর্ডার = আজ।' : 'Green = full day (5/5), yellow = partial, gold border = today.'}
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {/* Rewards */}
          <div className="rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
            <h2 className="flex items-center gap-2 text-lg font-bold text-emerald-950 dark:text-white">
              <Award className="h-5 w-5 text-[#D4AF37]" aria-hidden /> {lang === 'bn' ? 'পুরস্কার ও ব্যাজ' : 'Rewards & Badges'}
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {badges.map((b) => (
                <div key={b.id} className={`rounded-2xl border p-3 text-center text-xs font-bold ${b.earned ? 'border-[#D4AF37] bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200' : 'border-stone-200 bg-stone-50 text-slate-400 dark:border-white/10 dark:bg-white/5'}`}>
                  <Award className="mx-auto mb-1 h-5 w-5" aria-hidden />
                  {lang === 'bn' ? b.bn : b.en}
                  <span className="mt-1 block text-[10px] font-semibold">{b.earned ? (lang === 'bn' ? 'অর্জিত ✓' : 'Earned ✓') : (lang === 'bn' ? 'এখনো হয়নি' : 'Not yet')}</span>
                </div>
              ))}
            </div>
          </div>
          {/* Monthly report chart */}
          <div className="rounded-3xl border border-emerald-900/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
            <h2 className="text-lg font-bold text-emerald-950 dark:text-white">{lang === 'bn' ? 'মাসিক প্রতিবেদন — গত ৭ দিন' : 'Monthly Report — Last 7 Days'}</h2>
            <div className="mt-4"><WeeklyBars days={days} /></div>
            <p className="mt-3 text-xs text-slate-500">
              {lang === 'bn' ? 'পয়েন্ট নিয়ম: ফজর ২০, অন্যান্য প্রতিটি ১০, পূর্ণ দিনের বোনাস ১০ — সর্বোচ্চ ৭০/দিন। ডেমো হিসাব ক্লায়েন্ট-সাইড; আসল হিসাব সার্ভার-সাইডে হবে।' : 'Points: Fajr 20, each other prayer 10, full-day bonus 10 — max 70/day. Demo calculation is client-side; production calculation must be server-side.'}
            </p>
          </div>
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-emerald-900/10 bg-white/95 py-2 backdrop-blur lg:hidden dark:border-white/10 dark:bg-[#071D29]/95" aria-label="Dashboard mobile">
        {[
          { href: '#/', label: lang === 'bn' ? 'হোম' : 'Home' },
          { href: '#/dashboard', label: lang === 'bn' ? 'সালাত' : 'Salah' },
          { href: '#/dashboard', label: lang === 'bn' ? 'চ্যালেঞ্জ' : 'Challenge' },
          { href: '#/dashboard', label: lang === 'bn' ? 'পুরস্কার' : 'Rewards' },
          { href: '#/register', label: lang === 'bn' ? 'প্রোফাইল' : 'Profile' },
        ].map((l) => (
          <a key={l.label} href={l.href} className="rounded-full px-3 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-900/5 dark:text-white">{l.label}</a>
        ))}
      </nav>
    </div>
  );
}
