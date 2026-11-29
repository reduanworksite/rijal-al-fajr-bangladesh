import { useEffect, useState } from 'react';
import {
  Baby, BookOpen, CalendarCheck, CheckCircle2, ChevronDown, Clock, HeartHandshake,
  MoonStar, ShieldCheck, Sparkles, Sunrise, Users, Award, Target,
} from 'lucide-react';
import { SectionHeading, StatCard } from '../components/ui';
import { CountdownCard, PrayerTimetable, usePrayerTimes } from '../components/PrayerWidgets';
import { useLang, t } from '../lib/i18n';

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add('revealed');
      }),
      { threshold: 0.1 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

const FAQS: { qBn: string; aBn: string; qEn: string; aEn: string }[] = [
  {
    qBn: '৪০ দিনের সালাত চ্যালেঞ্জ কী?',
    aBn: 'টানা ৪০ দিন পাঁচ ওয়াক্ত নামাজ আদায়ের অভ্যাস গড়ার একটি উদ্যোগ। প্রতিদিনের নামাজ নিবন্ধন করুন, পয়েন্ট অর্জন করুন এবং নিজের অগ্রগতি দেখুন।',
    qEn: 'What is the 40 Days Salah Challenge?',
    aEn: 'An initiative to build the habit of five daily prayers for 40 consecutive days. Record each day’s prayers, earn points, and track your own progress.',
  },
  {
    qBn: 'নিবন্ধন করতে কি টাকা লাগবে?',
    aBn: 'না। এই প্ল্যাটফর্মে নিবন্ধনের জন্য কোনো ফি উল্লেখ করা হয়নি — কোনো দান বা তহবিল সংগ্রহের ব্যবস্থা নেই।',
    qEn: 'Does registration cost anything?',
    aEn: 'No. No fee is stated for registration on this platform — there is no donation or fundraising facility.',
  },
  {
    qBn: 'শিশুরা কি একা অংশ নিতে পারবে?',
    aBn: 'না। শিশুদের প্রোফাইল অভিভাবকের মাধ্যমে পরিচালিত হয়। ৭ বছরের কম বয়সী শিশুকে একা মসজিদে পাঠাবেন না — অভিভাবক সঙ্গে থাকুন, বিশেষ করে ভোরে।',
    qEn: 'Can children join on their own?',
    aEn: 'No. Children’s profiles are guardian-managed. Do not send children under 7 to the mosque alone — a guardian should accompany them, especially before dawn.',
  },
  {
    qBn: 'আমার নামাজের তথ্য কি প্রকাশ্যে দেখা যাবে?',
    aBn: 'না। কোনো শিশু বা অংশগ্রহণকারীর ব্যক্তিগত নামাজের তথ্য, পয়েন্ট বা র‍্যাংকিং প্রকাশ্যে প্রকাশ করা হয় না। প্রত্যেকে শুধু নিজের তথ্য দেখতে পারে।',
    qEn: 'Will my prayer records be public?',
    aEn: 'No. No child’s or participant’s private prayer records, points or rankings are ever published. Each person sees only their own information.',
  },
  {
    qBn: 'একদিন নামাজ মিস হলে কি চ্যালেঞ্জ শেষ হয়ে যাবে?',
    aBn: 'না। একটি নামাজ বা একটি দিন মিস হলে পুরো চ্যালেঞ্জ রিসেট হয় না — পরের দিন আবার শুরু করুন এবং ধারাবাহিকতা গড়ে তুলুন।',
    qEn: 'If I miss a day, is the challenge over?',
    aEn: 'No. Missing one prayer or one day does not reset the whole challenge — start again the next day and rebuild consistency.',
  },
  {
    qBn: 'নামাজের সময় কোথা থেকে আসে?',
    aBn: 'Aladhan API থেকে লাইভ সময় আনা হয় (ডিফল্ট: কিশোরগঞ্জ, হানাফি আসর)। স্থানীয় মসজিদের ঘোষিত জামাতের সময় আলাদা হতে পারে — সেটিই অনুসরণ করুন।',
    qEn: 'Where do the prayer times come from?',
    aEn: 'Live times come from the Aladhan API (default: Kishoreganj, Hanafi Asr). Your local mosque’s announced congregation time may differ — follow that.',
  },
];

const INSPIRATION: { textBn: string; textEn: string; source: string }[] = [
  {
    textBn: '“নিশ্চয়ই ফজরের কুরআন পাঠ (নামাজ) সাক্ষীস্বরূপ।”',
    textEn: '“Indeed, the recitation of dawn is ever witnessed.”',
    source: 'কুরআন ১৭:৭৮ / Quran 17:78',
  },
  {
    textBn: '“ফজরের দুই রাকাত (সুন্নত) দুনিয়া ও তার মধ্যে যা কিছু আছে, তার চেয়ে উত্তম।”',
    textEn: '“The two rak‘ahs of Fajr are better than the world and what is in it.”',
    source: 'সহিহ মুসলিম ৭২৫a / Sahih Muslim 725a',
  },
  {
    textBn: '“যে ব্যক্তি ইশার নামাজ জামাতে আদায় করে, সে যেন অর্ধরাত নামাজ পড়ল; আর যে ফজরের নামাজ জামাতে আদায় করে, সে যেন সারারাত নামাজ পড়ল।”',
    textEn: '“Whoever performs the Isha prayer in congregation, it is as if he prayed for half the night, and whoever performs the Fajr prayer in congregation, it is as if he prayed for the whole night.”',
    source: 'সহিহ মুসলিম ৬৫৬a / Sahih Muslim 656a',
  },
  {
    textBn: '“যে ব্যক্তি দুই ঠান্ডা নামাজ (ফজর ও আসর) আদায় করে, সে জান্নাতে প্রবেশ করবে।”',
    textEn: '“Whoever prays the two cool prayers (Fajr and Asr) will enter Paradise.”',
    source: 'মুত্তাফাকুন আলাইহি (বুখারি ও মুসলিম) — আল-বারদাইন / Agreed upon (Bukhari & Muslim) — al-Bardayn',
  },
];

const STEPS = [
  { icon: Users, bn: 'একবার নিবন্ধন করুন', en: 'Register once' },
  { icon: CalendarCheck, bn: '৪০ দিনের চ্যালেঞ্জ শুরু করুন', en: 'Start the 40-day challenge' },
  { icon: CheckCircle2, bn: 'প্রতিদিনের নামাজ নিবন্ধন করুন', en: 'Record daily prayers' },
  { icon: Award, bn: 'অংশগ্রহণের পয়েন্ট অর্জন করুন', en: 'Earn participation points' },
  { icon: Target, bn: 'নিজের অগ্রগতি দেখুন', en: 'View your personal progress' },
  { icon: Sparkles, bn: 'চ্যালেঞ্জ সম্পূর্ণ করুন', en: 'Complete the challenge' },
];

const CATEGORIES = [
  {
    icon: Baby, ageBn: 'শিশু • ৭–১২ বছর', ageEn: 'Children • Ages 7–12',
    descBn: 'সহজ চেকলিস্ট, বড় বোতাম, মৃদু উৎসাহমূলক বার্তা এবং অভিভাবকের মাধ্যমে পরিচালিত প্রোফাইল।',
    descEn: 'Simple checklists, large buttons, gentle encouragement, and guardian-managed profiles.',
  },
  {
    icon: BookOpen, ageBn: 'কিশোর • ১৩–১৭ বছর', ageEn: 'Teenagers • Ages 13–17',
    descBn: 'আধুনিক ইন্টার‌্যাক্টিভ ড্যাশবোর্ড, অগ্রগতির চার্ট, ইসলামি শিক্ষামূলক কনটেন্ট ও অভিভাবকের সম্মতি।',
    descEn: 'Modern interactive dashboard, progress charts, Islamic educational content, and guardian consent.',
  },
  {
    icon: HeartHandshake, ageBn: 'যুবক • ১৮ বছর ও ঊর্ধ্বে', ageEn: 'Youth • Ages 18+',
    descBn: 'প্রিমিয়াম পেশাদার ড্যাশবোর্ড, বিস্তারিত নামাজের বিশ্লেষণ, মাসিক প্রতিবেদন ও ব্যক্তিগত লক্ষ্য।',
    descEn: 'Premium professional dashboard, detailed prayer analytics, monthly reports, and personal goals.',
  },
];

export default function HomePage() {
  const { lang } = useLang();
  const { timings } = usePrayerTimes();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  useReveal();

  return (
    <div>
      {/* Hero */}
      <section className="pattern-arch relative overflow-hidden bg-gradient-to-b from-[#064E3B] via-[#0b5c46] to-[#059669] text-white">
        <img src={`${import.meta.env.BASE_URL}cover.png`} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25" />
        <div className="relative mx-auto grid max-w-[1440px] gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wide text-[#F5D78E]">
              <MoonStar className="h-4 w-4" aria-hidden /> 40 DAYS SALAH CHALLENGE • BANGLADESH
            </p>
            <h1 className="mt-5 text-3xl leading-tight font-extrabold sm:text-5xl">{t('heroTitle', lang)}</h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg">{t('heroSub', lang)}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#/register" className="rounded-full bg-[#D4AF37] px-6 py-3.5 text-sm font-bold text-[#071D29] shadow-lg hover:brightness-105 sm:text-base">
                {t('ctaStart', lang)}
              </a>
              <a href="#prayer" className="rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur hover:bg-white/20 sm:text-base">
                {t('ctaTimes', lang)}
              </a>
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs text-white/70">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden />
              {lang === 'bn' ? 'শিশুদের তথ্য সম্পূর্ণ ব্যক্তিগত — কোনো প্রকাশ্য র‍্যাংকিং নেই।' : 'Children’s data stays fully private — no public rankings.'}
            </p>
          </div>
          <div className="reveal revealed">
            <CountdownCard timings={timings} />
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              {[
                { icon: Sunrise, label: lang === 'bn' ? 'ফজর' : 'Fajr', value: timings?.Fajr ?? '—' },
                { icon: Clock, label: lang === 'bn' ? 'যোহর' : 'Dhuhr', value: timings?.Dhuhr ?? '—' },
                { icon: MoonStar, label: lang === 'bn' ? 'মাগরিব' : 'Maghrib', value: timings?.Maghrib ?? '—' },
              ].map((c) => (
                <div key={c.label} className="rounded-2xl bg-white/10 p-3 backdrop-blur">
                  <c.icon className="mx-auto h-5 w-5 text-[#F5D78E]" aria-hidden />
                  <p className="mt-1 text-xs font-semibold text-white/75">{c.label}</p>
                  <p className="font-mono text-lg font-bold">{c.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-[1440px] scroll-mt-24 px-4 py-14 sm:px-6">
        <div className="reveal">
          <SectionHeading
            eyebrow={lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About Us'}
            title={lang === 'bn' ? 'ফজর দিয়ে দিন শুরু — অভ্যাস গড়ার উদ্যোগ' : 'Begin the Day with Fajr — a Habit-Building Initiative'}
            subtitle={
              lang === 'bn'
                ? 'রিজাল আল-ফজর বাংলাদেশ শিশু, কিশোর ও যুবকদের মধ্যে নিয়মিত পাঁচ ওয়াক্ত নামাজের অভ্যাস গড়তে কাজ করে — অভিভাবকের অংশগ্রহণ, শিক্ষা ও সম্প্রদায়ের উৎসাহের মাধ্যমে।'
                : 'Rijal Al Fajr Bangladesh works to build the habit of five daily prayers among children, teenagers and youth — through guardian involvement, education and community encouragement.'
            }
          />
        </div>
        <div className="reveal mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
          {[
            { icon: Sunrise, titleBn: 'ফজরকে গুরুত্ব দিন', titleEn: 'Prioritise Fajr', descBn: 'দিনের প্রথম নামাজ দিয়ে দিন শুরু করার অভ্যাস।', descEn: 'The habit of starting the day with the first prayer.' },
            { icon: CalendarCheck, titleBn: '৪০ দিনের ধারাবাহিকতা', titleEn: '40 Days of Consistency', descBn: 'ছোট ছোট প্রতিদিনের পদক্ষেপে স্থায়ী অভ্যাস।', descEn: 'Lasting habits built from small daily steps.' },
            { icon: HeartHandshake, titleBn: 'পরিবার ও মসজিদ', titleEn: 'Family & Mosque', descBn: 'অভিভাবক ও ইমামের নির্দেশনায়, মসজিদকেন্দ্রিক অংশগ্রহণ।', descEn: 'Mosque-centred participation with guardian and imam guidance.' },
          ].map((c) => (
            <div key={c.titleEn} className="card-hover rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
              <c.icon className="h-7 w-7 text-[#059669]" aria-hidden />
              <h3 className="mt-3 font-bold text-emerald-950 dark:text-white">{lang === 'bn' ? c.titleBn : c.titleEn}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{lang === 'bn' ? c.descBn : c.descEn}</p>
            </div>
          ))}
        </div>
        <p className="reveal mx-auto mt-6 max-w-3xl text-center text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'দ্রষ্টব্য: এই উদ্যোগটি বাংলাদেশে নতুনভাবে শুরু হচ্ছে। কোনো আন্তর্জাতিক সংস্থার সঙ্গে আনুষ্ঠানিক অধিভুক্তির দাবি করা হয় না এবং যাচাই না হওয়া ইতিহাস এখানে প্রকাশ করা হয় না।'
            : 'Note: this initiative is newly starting in Bangladesh. No official affiliation with any international organisation is claimed, and unverified history is not published here.'}
        </p>
      </section>

      {/* Live stats — real/demo-labelled zeros only, never fabricated */}
      <section className="bg-white/60 py-12 dark:bg-white/5">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="reveal grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatCard value="0" label={lang === 'bn' ? 'নিবন্ধিত অংশগ্রহণকারী' : 'Registered participants'} sub={lang === 'bn' ? 'ডেমো — আসল সংখ্যা নয়' : 'Demo — not a real count'} />
            <StatCard value="0" label={lang === 'bn' ? 'সক্রিয় চ্যালেঞ্জ' : 'Active challenges'} sub={lang === 'bn' ? 'ডেমো — আসল সংখ্যা নয়' : 'Demo — not a real count'} />
            <StatCard value="0" label={lang === 'bn' ? 'অংশগ্রহণকারী মসজিদ' : 'Participating mosques'} sub={lang === 'bn' ? 'ডেমো — আসল সংখ্যা নয়' : 'Demo — not a real count'} />
            <StatCard value="0" label={lang === 'bn' ? 'নিবন্ধিত নামাজ' : 'Recorded prayers'} sub={lang === 'bn' ? 'ডেমো — আসল সংখ্যা নয়' : 'Demo — not a real count'} />
            <StatCard value="0" label={lang === 'bn' ? 'সম্পূর্ণ চ্যালেঞ্জ' : 'Completed challenges'} sub={lang === 'bn' ? 'ডেমো — আসল সংখ্যা নয়' : 'Demo — not a real count'} />
          </div>
          <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'ব্যাকএন্ড সংযুক্ত হলে এখানে ডাটাবেসের আসল সংখ্যা দেখানো হবে। পরিসংখ্যান কখনো অনুমান করে বসানো হয় না।'
              : 'Once the backend is connected, real database numbers will appear here. Statistics are never estimated or invented.'}
          </p>
        </div>
      </section>

      {/* Prayer times */}
      <section id="prayer" className="mx-auto max-w-[1440px] scroll-mt-24 px-4 py-14 sm:px-6">
        <div className="reveal">
          <SectionHeading
            eyebrow={lang === 'bn' ? 'নামাজের সময়সূচি' : 'Prayer Times'}
            title={lang === 'bn' ? 'আজকের নামাজের সময়' : "Today's Prayer Times"}
            subtitle={lang === 'bn' ? 'Aladhan API থেকে লাইভ সময় — ডিফল্ট কিশোরগঞ্জ, হানাফি আসর। জেলা বদলে আপনার এলাকার সময় দেখুন।' : 'Live times from the Aladhan API — default Kishoreganj, Hanafi Asr. Change district to see your area’s times.'}
          />
        </div>
        <div className="reveal"><PrayerTimetable /></div>
      </section>

      {/* How it works */}
      <section id="challenge" className="bg-[#064E3B] py-14 text-white">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="reveal mx-auto mb-8 max-w-2xl text-center">
            <p className="text-xs font-bold tracking-[0.2em] text-[#F5D78E] uppercase">{lang === 'bn' ? 'কীভাবে কাজ করে' : 'How It Works'}</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{lang === 'bn' ? '৪০ দিনের চ্যালেঞ্জ — ছয়টি সহজ ধাপ' : 'The 40 Days Challenge — Six Simple Steps'}</h2>
          </div>
          <div className="reveal grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.en} className="flex items-start gap-4 rounded-2xl bg-white/10 p-5 backdrop-blur">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D4AF37] font-extrabold text-[#071D29]">{i + 1}</span>
                <div>
                  <s.icon className="h-5 w-5 text-[#F5D78E]" aria-hidden />
                  <p className="mt-1.5 font-bold">{lang === 'bn' ? s.bn : s.en}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="reveal mt-8 text-center">
            <a href="#/register" className="inline-block rounded-full bg-[#D4AF37] px-8 py-3.5 font-bold text-[#071D29] hover:brightness-105">{t('ctaStart', lang)}</a>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6">
        <div className="reveal">
          <SectionHeading
            eyebrow={lang === 'bn' ? 'অংশগ্রহণকারী' : 'Participants'}
            title={lang === 'bn' ? 'তিনটি বয়সভিত্তিক বিভাগ' : 'Three Age Categories'}
            subtitle={lang === 'bn' ? 'প্রতিটি বয়সের জন্য আলাদা অভিজ্ঞতা — সহজ, নিরাপদ ও অভিভাবক-সচেতন।' : 'A different experience for each age — simple, safe and guardian-aware.'}
          />
        </div>
        <div className="reveal grid gap-4 md:grid-cols-3">
          {CATEGORIES.map((c) => (
            <div key={c.ageEn} className="card-hover rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
              <c.icon className="h-9 w-9 text-[#059669]" aria-hidden />
              <h3 className="mt-3 text-lg font-bold text-emerald-950 dark:text-white">{lang === 'bn' ? c.ageBn : c.ageEn}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{lang === 'bn' ? c.descBn : c.descEn}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Islamic inspiration — verified refs only */}
      <section id="inspiration" className="bg-[#F8F5ED] py-14 dark:bg-[#071D29]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="reveal">
            <SectionHeading
              eyebrow={lang === 'bn' ? 'ইসলামি অনুপ্রেরণা' : 'Islamic Inspiration'}
              title={lang === 'bn' ? 'কুরআন ও সহিহ হাদিসের আলোকে ফজরের গুরুত্ব' : 'The Importance of Fajr — in Light of the Quran and Sahih Hadith'}
            />
          </div>
          <div className="reveal grid gap-4 md:grid-cols-2">
            {INSPIRATION.map((item) => (
              <figure key={item.source} className="card-hover rounded-3xl border border-[#D4AF37]/40 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
                <blockquote className="text-[15px] leading-relaxed font-medium text-emerald-950 dark:text-white">
                  {lang === 'bn' ? item.textBn : item.textEn}
                </blockquote>
                <figcaption className="mt-3 text-xs font-bold tracking-wide text-[#059669]">{item.source}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 py-14 sm:px-6">
        <div className="reveal">
          <SectionHeading
            eyebrow="FAQ"
            title={lang === 'bn' ? 'সচরাচর জিজ্ঞাসা' : 'Frequently Asked Questions'}
          />
        </div>
        <div className="reveal space-y-3">
          {FAQS.map((f, i) => {
            const open = openFaq === i;
            return (
              <div key={f.qEn} className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white shadow-sm dark:border-white/10 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : i)}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-bold text-emerald-950 dark:text-white"
                  aria-expanded={open}
                >
                  {lang === 'bn' ? f.qBn : f.qEn}
                  <ChevronDown className={`h-5 w-5 shrink-0 text-[#059669] transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
                </button>
                {open && <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{lang === 'bn' ? f.aBn : f.aEn}</p>}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
