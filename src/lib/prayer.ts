/**
 * Live prayer times via the Aladhan API (free, no key required).
 * https://api.aladhan.com/v1/timingsByCity
 *
 * - Default city: Kishoreganj, Bangladesh; timezone Asia/Dhaka; Hanafi Asr (school=1).
 * - Prayer times are NEVER hardcoded for production. If the API fails, the
 *   caller shows the last fetched timetable (localStorage) with its date and
 *   a warning — see `loadCachedTimings()`.
 * - Times returned by Aladhan are "HH:MM (BST)" style; we strip the suffix.
 * - Clearly distinguish prayer START times from local mosque congregation
 *   (jamaat) times — the UI labels these as "নামাজের শুরুর সময়".
 */

export interface PrayerTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  dateGregorian: string;
  dateHijri: string;
  city: string;
  fetchedAt: string; // ISO timestamp of the fetch
  fromCache: boolean;
}

export type PrayerKey = 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
export const PRAYER_ORDER: PrayerKey[] = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
export const ALL_TIMES_ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

const CACHE_KEY = 'rafbd-timings-cache-v1';
const DEFAULT_METHOD = 2; // University of Islamic Sciences, Karachi (configurable)

/** 64 districts of Bangladesh — Bengali name + English name used for the API city param. */
export const DISTRICTS_EN: { bn: string; en: string }[] = [
  { bn: 'ঢাকা', en: 'Dhaka' }, { bn: 'গাজীপুর', en: 'Gazipur' }, { bn: 'কিশোরগঞ্জ', en: 'Kishoreganj' },
  { bn: 'মানিকগঞ্জ', en: 'Manikganj' }, { bn: 'মুন্সিগঞ্জ', en: 'Munshiganj' }, { bn: 'নারায়ণগঞ্জ', en: 'Narayanganj' },
  { bn: 'নরসিংদী', en: 'Narsingdi' }, { bn: 'টাঙ্গাইল', en: 'Tangail' }, { bn: 'ফরিদপুর', en: 'Faridpur' },
  { bn: 'গোপালগঞ্জ', en: 'Gopalganj' }, { bn: 'মাদারীপুর', en: 'Madaripur' }, { bn: 'রাজবাড়ী', en: 'Rajbari' },
  { bn: 'শরীয়তপুর', en: 'Shariatpur' }, { bn: 'চট্টগ্রাম', en: 'Chattogram' }, { bn: 'কক্সবাজার', en: "Cox's Bazar" },
  { bn: 'কুমিল্লা', en: 'Cumilla' }, { bn: 'ব্রাহ্মণবাড়িয়া', en: 'Brahmanbaria' }, { bn: 'চাঁদপুর', en: 'Chandpur' },
  { bn: 'ফেনী', en: 'Feni' }, { bn: 'খাগড়াছড়ি', en: 'Khagrachhari' }, { bn: 'লক্ষ্মীপুর', en: 'Lakshmipur' },
  { bn: 'নোয়াখালী', en: 'Noakhali' }, { bn: 'রাঙ্গামাটি', en: 'Rangamati' }, { bn: 'বান্দরবান', en: 'Bandarban' },
  { bn: 'খুলনা', en: 'Khulna' }, { bn: 'বাগেরহাট', en: 'Bagerhat' }, { bn: 'চুয়াডাঙ্গা', en: 'Chuadanga' },
  { bn: 'যশোর', en: 'Jashore' }, { bn: 'ঝিনাইদহ', en: 'Jhenaidah' }, { bn: 'কুষ্টিয়া', en: 'Kushtia' },
  { bn: 'মাগুরা', en: 'Magura' }, { bn: 'মেহেরপুর', en: 'Meherpur' }, { bn: 'নড়াইল', en: 'Narail' },
  { bn: 'সাতক্ষীরা', en: 'Satkhira' }, { bn: 'রাজশাহী', en: 'Rajshahi' }, { bn: 'বগুড়া', en: 'Bogura' },
  { bn: 'জয়পুরহাট', en: 'Joypurhat' }, { bn: 'নওগাঁ', en: 'Naogaon' }, { bn: 'নাটোর', en: 'Natore' },
  { bn: 'চাঁপাইনবাবগঞ্জ', en: 'Chapainawabganj' }, { bn: 'পাবনা', en: 'Pabna' }, { bn: 'সিরাজগঞ্জ', en: 'Sirajganj' },
  { bn: 'বরিশাল', en: 'Barishal' }, { bn: 'ভোলা', en: 'Bhola' }, { bn: 'পটুয়াখালী', en: 'Patuakhali' },
  { bn: 'পিরোজপুর', en: 'Pirojpur' }, { bn: 'বরগুনা', en: 'Barguna' }, { bn: 'ঝালকাঠি', en: 'Jhalokati' },
  { bn: 'সিলেট', en: 'Sylhet' }, { bn: 'মৌলভীবাজার', en: 'Moulvibazar' }, { bn: 'হবিগঞ্জ', en: 'Habiganj' },
  { bn: 'সুনামগঞ্জ', en: 'Sunamganj' }, { bn: 'রংপুর', en: 'Rangpur' }, { bn: 'দিনাজপুর', en: 'Dinajpur' },
  { bn: 'কুড়িগ্রাম', en: 'Kurigram' }, { bn: 'গাইবান্ধা', en: 'Gaibandha' }, { bn: 'লালমনিরহাট', en: 'Lalmonirhat' },
  { bn: 'নীলফামারী', en: 'Nilphamari' }, { bn: 'পঞ্চগড়', en: 'Panchagarh' }, { bn: 'ঠাকুরগাঁও', en: 'Thakurgaon' },
  { bn: 'ময়মনসিংহ', en: 'Mymensingh' }, { bn: 'জামালপুর', en: 'Jamalpur' }, { bn: 'নেত্রকোণা', en: 'Netrokona' },
  { bn: 'শেরপুর', en: 'Sherpur' },
];

function stripTz(raw: string): string {
  return raw.split(' ')[0];
}

export async function fetchTimings(cityEn: string, method = DEFAULT_METHOD): Promise<PrayerTimings> {
  const url =
    `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(cityEn)}` +
    `&country=Bangladesh&method=${method}&school=1&timezonestring=Asia/Dhaka`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Aladhan API failed: ${res.status}`);
  const json = await res.json() as {
    data?: {
      timings?: Record<string, string>;
      date?: { readable?: string; hijri?: { day?: string; month?: { en?: string }; year?: string } };
    };
  };
  const data = json.data;
  if (!data?.timings) throw new Error('Aladhan API returned no timings');
  const t = data.timings;
  const hijri = data.date?.hijri;
  const timings: PrayerTimings = {
    Fajr: stripTz(t.Fajr ?? ''),
    Sunrise: stripTz(t.Sunrise ?? ''),
    Dhuhr: stripTz(t.Dhuhr ?? ''),
    Asr: stripTz(t.Asr ?? ''),
    Maghrib: stripTz(t.Maghrib ?? ''),
    Isha: stripTz(t.Isha ?? ''),
    dateGregorian: data.date?.readable ?? '',
    dateHijri: hijri ? `${hijri.day ?? ''} ${hijri.month?.en ?? ''} ${hijri.year ?? ''} হিজরি`.trim() : '',
    city: cityEn,
    fetchedAt: new Date().toISOString(),
    fromCache: false,
  };
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(timings));
  } catch {
    // storage unavailable — ignore
  }
  return timings;
}

export function loadCachedTimings(): PrayerTimings | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PrayerTimings;
    return { ...parsed, fromCache: true };
  } catch {
    return null;
  }
}

/** Minutes since midnight for a "HH:MM" time. */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** Current/next prayer + countdown, computed in Asia/Dhaka local time. */
export function currentAndNext(t: PrayerTimings, now = new Date()): {
  current: PrayerKey | null;
  next: PrayerKey;
  nextInMs: number;
  period: PrayerKey | 'Night';
} {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const times = PRAYER_ORDER.map((k) => ({ key: k, min: toMinutes(t[k]) }));
  let current: PrayerKey | null = null;
  let next: PrayerKey = 'Fajr';
  let nextMin = times[0].min + 24 * 60; // tomorrow's Fajr
  for (let i = 0; i < times.length; i++) {
    if (nowMin >= times[i].min) {
      current = times[i].key;
      if (i + 1 < times.length) {
        next = times[i + 1].key;
        nextMin = times[i + 1].min;
      } else {
        next = 'Fajr';
        nextMin = times[0].min + 24 * 60;
      }
    }
  }
  const nextInMs = Math.max(0, (nextMin - nowMin) * 60_000 - now.getSeconds() * 1000);
  const period: PrayerKey | 'Night' = current ?? 'Night';
  return { current, next, nextInMs, period };
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

/** Visual theme key for the current prayer period (section 14 of the master prompt). */
export function themeFor(period: PrayerKey | 'Night'): {
  labelBn: string;
  gradient: string;
  accent: string;
} {
  switch (period) {
    case 'Fajr':
      return { labelBn: 'ফজর — শান্ত ভোর', gradient: 'from-sky-200 via-amber-100 to-emerald-50', accent: 'text-amber-600' };
    case 'Dhuhr':
      return { labelBn: 'যোহর — উজ্জ্বল দুপুর', gradient: 'from-sky-100 via-white to-amber-50', accent: 'text-sky-600' };
    case 'Asr':
      return { labelBn: 'আসর — সোনালি বিকেল', gradient: 'from-amber-100 via-orange-50 to-emerald-50', accent: 'text-orange-600' };
    case 'Maghrib':
      return { labelBn: 'মাগরিব — সুন্দর সূর্যাস্ত', gradient: 'from-orange-200 via-rose-100 to-amber-50', accent: 'text-orange-700' };
    case 'Isha':
      return { labelBn: 'ইশা — মধ্যরাতের নীল আকাশ', gradient: 'from-[#071D29] via-[#0b2f3f] to-[#064E3B]', accent: 'text-amber-300' };
    default:
      return { labelBn: 'রাত — চাঁদের আলো', gradient: 'from-[#071D29] via-[#0b2f3f] to-[#064E3B]', accent: 'text-amber-300' };
  }
}
