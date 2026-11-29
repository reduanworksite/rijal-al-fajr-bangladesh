import { useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert, UserPlus } from 'lucide-react';
import { DIVISIONS, districtsOf, upazilasOf } from '../data/locations';
import { loadProfile, nextDemoId, saveProfile, type DemoProfile } from '../lib/points';
import { useLang } from '../lib/i18n';
import { DemoBanner } from '../components/ui';

const CATEGORIES = [
  { value: 'children', bn: 'শিশু (৭–১২ বছর)', en: 'Children (7–12 years)' },
  { value: 'teenagers', bn: 'কিশোর (১৩–১৭ বছর)', en: 'Teenagers (13–17 years)' },
  { value: 'youth', bn: 'যুবক (১৮ বছর ও ঊর্ধ্বে)', en: 'Youth (18+ years)' },
];

const inputCls =
  'w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm dark:border-white/20 dark:bg-white/10 dark:text-white';
const labelCls = 'mb-1.5 block text-sm font-bold text-emerald-950 dark:text-white';

export default function RegisterPage() {
  const { lang } = useLang();
  const [existing] = useState<DemoProfile | null>(() => loadProfile());
  const [name, setName] = useState('');
  const [category, setCategory] = useState('children');
  const [division, setDivision] = useState('ঢাকা');
  const [district, setDistrict] = useState('কিশোরগঞ্জ');
  const [upazila, setUpazila] = useState('');
  const [locality, setLocality] = useState('');
  const [mosque, setMosque] = useState('');
  const [language, setLanguage] = useState('bn');
  const [guardianName, setGuardianName] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<DemoProfile | null>(existing);

  const districts = useMemo(() => districtsOf(division), [division]);
  const upazilas = useMemo(() => upazilasOf(division, district), [division, district]);
  const needsGuardian = category !== 'youth';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (loadProfile()) {
      setError(lang === 'bn' ? 'এই ব্রাউজারে ইতিমধ্যে একটি ডেমো প্রোফাইল আছে — প্রত্যেকে একবারই নিবন্ধন করে।' : 'A demo profile already exists in this browser — each person registers only once.');
      return;
    }
    if (!name.trim()) {
      setError(lang === 'bn' ? 'অনুগ্রহ করে পুরো নাম লিখুন।' : 'Please enter the full name.');
      return;
    }
    if (needsGuardian && !consent) {
      setError(lang === 'bn' ? 'শিশু/কিশোরদের জন্য অভিভাবকের সম্মতি আবশ্যক।' : 'Guardian consent is required for children/teenagers.');
      return;
    }
    if (needsGuardian && !guardianName.trim()) {
      setError(lang === 'bn' ? 'অভিভাবকের নাম লিখুন।' : 'Please enter the guardian’s name.');
      return;
    }
    const profile: DemoProfile = {
      id: nextDemoId(),
      name: name.trim(),
      category,
      division,
      district,
      upazila,
      locality: locality.trim(),
      mosque: mosque.trim(),
      language,
      guardianName: guardianName.trim(),
      guardianConsent: consent,
      startDate: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }),
    };
    saveProfile(profile);
    setDone(profile);
    setError('');
  };

  if (done) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <DemoBanner />
        <div className="mt-6 rounded-3xl border border-emerald-900/10 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-white/5">
          <CheckCircle2 className="mx-auto h-14 w-14 text-[#059669]" aria-hidden />
          <h1 className="mt-4 text-2xl font-bold text-emerald-950 dark:text-white">
            {lang === 'bn' ? `আসসালামু আলাইকুম, ${done.name}!` : `Assalamu Alaikum, ${done.name}!`}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {lang === 'bn'
              ? 'রিজাল আল-ফজরের সুন্দর যাত্রায় আপনাকে স্বাগতম। আল্লাহ আপনার নেক প্রচেষ্টা কবুল করুন।'
              : 'Welcome to the beautiful journey of Rijal Al Fajr. May Allah accept your good efforts.'}
          </p>
          <dl className="mx-auto mt-6 max-w-sm space-y-2 text-left text-sm">
            <div className="flex justify-between border-b border-stone-200 pb-2 dark:border-white/10">
              <dt className="font-semibold text-slate-500">{lang === 'bn' ? 'স্থায়ী সদস্য আইডি' : 'Permanent Member ID'}</dt>
              <dd className="font-mono font-bold text-[#064E3B] dark:text-[#F5D78E]">{done.id}</dd>
            </div>
            <div className="flex justify-between border-b border-stone-200 pb-2 dark:border-white/10">
              <dt className="font-semibold text-slate-500">{lang === 'bn' ? 'বিভাগ' : 'Category'}</dt>
              <dd className="font-bold">{CATEGORIES.find((c) => c.value === done.category)?.[lang === 'bn' ? 'bn' : 'en']}</dd>
            </div>
            <div className="flex justify-between border-b border-stone-200 pb-2 dark:border-white/10">
              <dt className="font-semibold text-slate-500">{lang === 'bn' ? 'চ্যালেঞ্জ শুরুর তারিখ' : 'Challenge start date'}</dt>
              <dd className="font-bold">{done.startDate}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="font-semibold text-slate-500">{lang === 'bn' ? 'জেলা' : 'District'}</dt>
              <dd className="font-bold">{done.district}</dd>
            </div>
          </dl>
          <p className="mt-5 text-xs text-amber-700 dark:text-amber-300">
            {lang === 'bn'
              ? 'ডেমো নিবন্ধন — এই আইডি শুধু এই ব্রাউজারে সংরক্ষিত হয়েছে, ডাটাবেসে যায়নি। ব্যাকএন্ড সংযুক্ত হলে আসল নিবন্ধন হবে।'
              : 'Demo registration — this ID is stored only in this browser, not in a database. Real registration happens once the backend is connected.'}
          </p>
          <a href="#/dashboard" className="mt-6 inline-block rounded-full bg-[#064E3B] px-8 py-3 font-bold text-white hover:bg-[#059669]">
            {lang === 'bn' ? 'ড্যাশবোর্ডে যান' : 'Go to Dashboard'}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <DemoBanner />
      <h1 className="mt-6 text-2xl font-bold text-emerald-950 sm:text-3xl dark:text-white">
        {lang === 'bn' ? '৪০ দিনের চ্যালেঞ্জে নিবন্ধন করুন' : 'Register for the 40 Days Challenge'}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {lang === 'bn'
          ? 'একবার নিবন্ধন করলেই একটি স্থায়ী সদস্য আইডি পাবেন (যেমন RAF-BD-000001)। পরের সব নামাজের তথ্য, পয়েন্ট ও প্রতিবেদন এই আইডির সঙ্গেই যুক্ত থাকবে।'
          : 'Register once and receive a permanent member ID (e.g. RAF-BD-000001). All future prayer records, points and reports stay linked to this ID.'}
      </p>

      <form onSubmit={submit} className="mt-6 space-y-5 rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
        <div>
          <label htmlFor="reg-name" className={labelCls}>{lang === 'bn' ? 'পুরো নাম *' : 'Full name *'}</label>
          <input id="reg-name" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder={lang === 'bn' ? 'যেমন: আব্দুল্লাহ' : 'e.g. Abdullah'} />
        </div>
        <div>
          <label htmlFor="reg-cat" className={labelCls}>{lang === 'bn' ? 'বয়সের বিভাগ *' : 'Age category *'}</label>
          <select id="reg-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{lang === 'bn' ? c.bn : c.en}</option>)}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-div" className={labelCls}>{lang === 'bn' ? 'বিভাগ *' : 'Division *'}</label>
            <select
              id="reg-div" value={division}
              onChange={(e) => { setDivision(e.target.value); setDistrict(districtsOf(e.target.value)[0] ?? ''); setUpazila(''); }}
              className={inputCls}
            >
              {DIVISIONS.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="reg-dist" className={labelCls}>{lang === 'bn' ? 'জেলা *' : 'District *'}</label>
            <select id="reg-dist" value={district} onChange={(e) => { setDistrict(e.target.value); setUpazila(''); }} className={inputCls}>
              {districts.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="reg-upa" className={labelCls}>{lang === 'bn' ? 'উপজেলা' : 'Upazila'}</label>
            <select id="reg-upa" value={upazila} onChange={(e) => setUpazila(e.target.value)} className={inputCls}>
              <option value="">{lang === 'bn' ? 'নির্বাচন করুন' : 'Select'}</option>
              {upazilas.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="reg-loc" className={labelCls}>{lang === 'bn' ? 'ইউনিয়ন / এলাকা' : 'Union / locality'}</label>
            <input id="reg-loc" value={locality} onChange={(e) => setLocality(e.target.value)} className={inputCls} />
          </div>
        </div>
        <div>
          <label htmlFor="reg-mosque" className={labelCls}>{lang === 'bn' ? 'মসজিদের নাম (ঐচ্ছিক)' : 'Mosque name (optional)'}</label>
          <input id="reg-mosque" value={mosque} onChange={(e) => setMosque(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="reg-lang" className={labelCls}>{lang === 'bn' ? 'পছন্দের ভাষা' : 'Preferred language'}</label>
          <select id="reg-lang" value={language} onChange={(e) => setLanguage(e.target.value)} className={inputCls}>
            <option value="bn">বাংলা</option>
            <option value="en">English</option>
          </select>
        </div>
        {needsGuardian && (
          <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:bg-amber-950/40">
            <p className="flex items-center gap-2 text-sm font-bold text-amber-900 dark:text-amber-200">
              <ShieldAlert className="h-4 w-4" aria-hidden />
              {lang === 'bn' ? 'অভিভাবকের তথ্য (শিশু/কিশোরদের জন্য আবশ্যক)' : 'Guardian details (required for children/teenagers)'}
            </p>
            <div className="mt-3">
              <label htmlFor="reg-guardian" className={labelCls}>{lang === 'bn' ? 'অভিভাবকের নাম *' : 'Guardian’s name *'}</label>
              <input id="reg-guardian" value={guardianName} onChange={(e) => setGuardianName(e.target.value)} className={inputCls} />
            </div>
            <label className="mt-3 flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-emerald-700" />
              {lang === 'bn'
                ? 'আমি অভিভাবক হিসেবে সম্মতি দিচ্ছি যে, এই শিশু/কিশোর ৪০ দিনের সালাত চ্যালেঞ্জে অংশ নেবে এবং তার নামাজের তথ্য শুধু আমাদের পরিবারের জন্য সংরক্ষিত হবে।'
                : 'As guardian, I consent to this child/teenager joining the 40 Days Salah Challenge, and their prayer records will be kept only for our family.'}
            </label>
          </div>
        )}
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-800" role="alert">{error}</p>}
        <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#064E3B] px-6 py-3.5 font-bold text-white hover:bg-[#059669]">
          <UserPlus className="h-5 w-5" aria-hidden /> {lang === 'bn' ? 'নিবন্ধন সম্পূর্ণ করুন' : 'Complete Registration'}
        </button>
        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'Google Sign-In এখনো সংযুক্ত হয়নি (Firebase প্রকল্প তৈরি হয়নি) — ডেমো মোডে নিবন্ধন শুধু এই ব্রাউজারে থাকে।'
            : 'Google Sign-In is not connected yet (no Firebase project created) — in demo mode registration stays only in this browser.'}
        </p>
      </form>
    </div>
  );
}
