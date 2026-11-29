import { createContext, useContext } from 'react';

export type Lang = 'bn' | 'en';

export const LanguageContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: 'bn',
  setLang: () => undefined,
});

export function useLang(): { lang: Lang; setLang: (l: Lang) => void } {
  return useContext(LanguageContext);
}

export type DictKey =
  | 'home' | 'about' | 'prayerTimes' | 'challenge' | 'inspiration' | 'faq'
  | 'login' | 'register' | 'dashboard' | 'guardian' | 'admin'
  | 'heroTitle' | 'heroSub' | 'ctaStart' | 'ctaTimes'
  | 'nextPrayer' | 'currentPrayer' | 'countdownTo'
  | 'demoBanner' | 'demoNote';

const STRINGS: Record<DictKey, { bn: string; en: string }> = {
  home: { bn: 'হোম', en: 'Home' },
  about: { bn: 'আমাদের সম্পর্কে', en: 'About' },
  prayerTimes: { bn: 'নামাজের সময়সূচি', en: 'Prayer Times' },
  challenge: { bn: '৪০ দিনের চ্যালেঞ্জ', en: '40 Days Challenge' },
  inspiration: { bn: 'ইসলামি অনুপ্রেরণা', en: 'Islamic Inspiration' },
  faq: { bn: 'জিজ্ঞাসা', en: 'FAQ' },
  login: { bn: 'লগইন', en: 'Login' },
  register: { bn: 'নিবন্ধন', en: 'Register' },
  dashboard: { bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
  guardian: { bn: 'অভিভাবক', en: 'Guardian' },
  admin: { bn: 'অ্যাডমিন', en: 'Admin' },
  heroTitle: { bn: 'ফজরের আলোয় জেগে উঠুক নতুন প্রজন্ম', en: 'Let a New Generation Rise in the Light of Fajr' },
  heroSub: { bn: '৪০ দিনের নামাজের অভ্যাস, সুন্দর জীবনের পথে একটি নতুন যাত্রা।', en: 'A 40-day prayer habit — a new journey towards a beautiful life.' },
  ctaStart: { bn: '৪০ দিনের চ্যালেঞ্জ শুরু করুন', en: 'Start the 40 Days Challenge' },
  ctaTimes: { bn: 'নামাজের সময়সূচি দেখুন', en: 'View Prayer Times' },
  nextPrayer: { bn: 'পরবর্তী নামাজ', en: 'Next Prayer' },
  currentPrayer: { bn: 'বর্তমান নামাজ', en: 'Current Prayer' },
  countdownTo: { bn: 'পরবর্তী নামাজের বাকি সময়', en: 'Time until next prayer' },
  demoBanner: {
    bn: 'ডেমো মোড — এখনো ব্যাকএন্ড সংযুক্ত হয়নি। এখানে জমা দেওয়া তথ্য শুধু আপনার ব্রাউজারে সংরক্ষিত হবে, ডাটাবেসে যাবে না।',
    en: 'DEMO MODE — backend not connected yet. Anything saved here stays only in your browser and is not written to a database.',
  },
  demoNote: {
    bn: 'ডেমো ডেটা — আসল অংশগ্রহণকারীর তথ্য নয়।',
    en: 'Demo data — not real participant information.',
  },
};

export function t(key: DictKey, lang: Lang): string {
  return STRINGS[key][lang];
}

/** Prayer names in both languages. */
export const PRAYER_NAMES: Record<string, { bn: string; en: string }> = {
  Fajr: { bn: 'ফজর', en: 'Fajr' },
  Sunrise: { bn: 'সূর্যোদয়', en: 'Sunrise' },
  Dhuhr: { bn: 'যোহর', en: 'Dhuhr' },
  Asr: { bn: 'আসর', en: 'Asr' },
  Maghrib: { bn: 'মাগরিব', en: 'Maghrib' },
  Isha: { bn: 'ইশা', en: 'Isha' },
};

export function prayerName(key: string, lang: Lang): string {
  return PRAYER_NAMES[key]?.[lang] ?? key;
}
