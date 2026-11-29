import { useState } from 'react';
import { Moon, Sun, Menu, X, Globe, LogIn, UserPlus, ShieldAlert } from 'lucide-react';
import { useLang, t } from '../lib/i18n';
import { backendEnabled, firebaseEnabled } from '../lib/firebase';

export function DemoBanner() {
  const { lang } = useLang();
  return (
    <div className="flex items-start gap-2 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 sm:text-sm" role="status">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>
        {t('demoBanner', lang)}{' '}
        {!firebaseEnabled && (lang === 'bn' ? 'Firebase সংযুক্ত হয়নি।' : 'Firebase is not connected.')}
        {!backendEnabled && (lang === 'bn' ? ' Google Sheets ব্যাকএন্ড সংযুক্ত হয়নি।' : ' Google Sheets backend is not connected.')}
      </span>
    </div>
  );
}

export function Navbar({ dark, onToggleDark }: { dark: boolean; onToggleDark: () => void }) {
  const { lang, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const links: { href: string; label: string }[] = [
    { href: '#/', label: t('home', lang) },
    { href: '#/#about', label: t('about', lang) },
    { href: '#/#prayer', label: t('prayerTimes', lang) },
    { href: '#/#challenge', label: t('challenge', lang) },
    { href: '#/#inspiration', label: t('inspiration', lang) },
    { href: '#/#faq', label: t('faq', lang) },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-[#F8F5ED]/85 backdrop-blur-md dark:border-white/10 dark:bg-[#071D29]/85">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4 sm:px-6">
        <a href="#/" className="flex min-w-0 items-center gap-2.5">
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Rijal Al Fajr BD logo" className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-[#D4AF37]/60" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-base font-bold text-[#064E3B] dark:text-white sm:text-lg">রিজাল আল-ফজর বাংলাদেশ</span>
            <span className="block text-[11px] font-semibold tracking-wide text-[#D4AF37]">RIJAL AL FAJR BD • 40 DAYS SALAH CHALLENGE</span>
          </span>
        </a>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="rounded-full px-3 py-2 text-sm font-semibold text-emerald-950/80 hover:bg-emerald-900/5 hover:text-[#064E3B] dark:text-white/80 dark:hover:text-white">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLang(lang === 'bn' ? 'en' : 'bn')}
            className="flex items-center gap-1 rounded-full border border-emerald-900/15 px-2.5 py-2 text-xs font-bold text-emerald-900 dark:border-white/20 dark:text-white"
            aria-label="Switch language / ভাষা বদলান"
          >
            <Globe className="h-4 w-4" aria-hidden /> {lang === 'bn' ? 'EN' : 'বাং'}
          </button>
          <button
            type="button"
            onClick={onToggleDark}
            className="rounded-full border border-emerald-900/15 p-2 text-emerald-900 dark:border-white/20 dark:text-white"
            aria-label={dark ? 'Light mode' : 'Dark mode'}
          >
            {dark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
          </button>
          <a href="#/dashboard" className="hidden items-center gap-1 rounded-full bg-[#064E3B] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#059669] sm:flex">
            <LogIn className="h-4 w-4" aria-hidden /> {t('login', lang)}
          </a>
          <a href="#/register" className="hidden items-center gap-1 rounded-full bg-[#D4AF37] px-3.5 py-2 text-xs font-bold text-[#071D29] hover:brightness-105 sm:flex">
            <UserPlus className="h-4 w-4" aria-hidden /> {t('register', lang)}
          </a>
          <button type="button" onClick={() => setOpen(!open)} className="rounded-full border border-emerald-900/15 p-2 text-emerald-900 lg:hidden dark:border-white/20 dark:text-white" aria-label="Menu">
            {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-emerald-900/10 px-4 py-3 lg:hidden dark:border-white/10" aria-label="Mobile">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-emerald-950 hover:bg-emerald-900/5 dark:text-white">
                {l.label}
              </a>
            ))}
            <div className="mt-2 flex gap-2">
              <a href="#/dashboard" className="flex-1 rounded-full bg-[#064E3B] px-4 py-2.5 text-center text-sm font-bold text-white">{t('login', lang)}</a>
              <a href="#/register" className="flex-1 rounded-full bg-[#D4AF37] px-4 py-2.5 text-center text-sm font-bold text-[#071D29]">{t('register', lang)}</a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

export function Footer() {
  const { lang } = useLang();
  return (
    <footer className="bg-[#071D29] text-white/80">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
        <div>
          <div className="flex items-center gap-3">
            <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Rijal Al Fajr BD logo" className="h-12 w-12 rounded-full object-cover ring-2 ring-[#D4AF37]/60" />
            <div>
              <p className="font-bold text-white">রিজাল আল-ফজর বাংলাদেশ</p>
              <p className="text-xs tracking-wide text-[#D4AF37]">RIJAL AL FAJR BD</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed">
            {lang === 'bn'
              ? 'ফজরের আলোয় জেগে উঠুক নতুন প্রজন্ম। পাঁচ ওয়াক্ত নামাজ, ৪০ দিনের সালাত চ্যালেঞ্জ এবং ইসলামি সচেতনতা বৃদ্ধির একটি সুন্দর উদ্যোগ।'
              : 'Let a new generation rise in the light of Fajr. An initiative for the five daily prayers, the 40 Days Salah Challenge, and Islamic awareness.'}
          </p>
          <p className="mt-3 text-xs text-white/50">
            {lang === 'bn' ? 'ফেসবুক পেজ: Rijal Al Fajr bd' : 'Facebook Page: Rijal Al Fajr bd'}
          </p>
        </div>
        <div>
          <p className="font-bold text-white">{lang === 'bn' ? 'গুরুত্বপূর্ণ লিংক' : 'Important Links'}</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><a className="hover:text-[#D4AF37]" href="#/">{t('home', lang)}</a></li>
            <li><a className="hover:text-[#D4AF37]" href="#/#about">{t('about', lang)}</a></li>
            <li><a className="hover:text-[#D4AF37]" href="#/#prayer">{t('prayerTimes', lang)}</a></li>
            <li><a className="hover:text-[#D4AF37]" href="#/register">{t('register', lang)}</a></li>
            <li><a className="hover:text-[#D4AF37]" href="#/dashboard">{t('dashboard', lang)}</a></li>
            <li><a className="hover:text-[#D4AF37]" href="#/guardian">{t('guardian', lang)}</a></li>
            <li><a className="hover:text-[#D4AF37]" href="#/admin">{t('admin', lang)}</a></li>
          </ul>
        </div>
        <div>
          <p className="font-bold text-white">{lang === 'bn' ? 'নিরাপত্তা ও গোপনীয়তা' : 'Safety & Privacy'}</p>
          <p className="mt-3 text-sm leading-relaxed">
            {lang === 'bn'
              ? 'শিশুদের ব্যক্তিগত নামাজের তথ্য কখনো প্রকাশ্যে প্রকাশ করা হয় না। ৭ বছরের কম বয়সী শিশুকে একা মসজিদে পাঠাবেন না — অভিভাবক সঙ্গে থাকুন, বিশেষ করে ভোরে।'
              : 'Children’s private prayer records are never published. Do not send children under 7 to the mosque alone — guardians should accompany them, especially before dawn.'}
          </p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/60">
        © 2026 Rijal Al Fajr Bangladesh • {lang === 'bn' ? 'Developed by Reduan Hossain' : 'Developed by Reduan Hossain'}
      </div>
    </footer>
  );
}

export function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center">
      <p className="text-xs font-bold tracking-[0.2em] text-[#059669] uppercase">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-bold text-emerald-950 sm:text-3xl dark:text-white">{title}</h2>
      {subtitle && <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">{subtitle}</p>}
    </div>
  );
}

export function StatCard({ value, label, sub }: { value: string; label: string; sub?: string }) {
  return (
    <div className="card-hover rounded-2xl border border-emerald-900/10 bg-white p-5 text-center shadow-sm dark:border-white/10 dark:bg-white/5">
      <p className="text-3xl font-extrabold text-[#064E3B] sm:text-4xl dark:text-[#F5D78E]">{value}</p>
      <p className="mt-1 text-sm font-bold text-emerald-950 dark:text-white">{label}</p>
      {sub && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub}</p>}
    </div>
  );
}

export function ProgressRing({ percent, size = 120, stroke = 10, children }: { percent: number; size?: number; stroke?: number; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={`${Math.round(clamped)}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-200 dark:stroke-white/10" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#D4AF37" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (clamped / 100) * c}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}
