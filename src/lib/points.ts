/**
 * Points engine (client-side DEMO calculation only).
 *
 * Default point rules (master prompt §18):
 *   Fajr 20, Dhuhr 10, Asr 10, Maghrib 10, Isha 10, full-day bonus 10, max 70/day.
 *
 * ⚠️ PRODUCTION RULE: points MUST be calculated server-side (Apps Script
 * backend/Code.gs `calculateDailyPoints()`). Never trust point values supplied
 * by the frontend. This module exists only so the demo dashboard can show the
 * same rules locally; the backend recalculates and is the source of truth.
 * Duplicate submissions of the same prayer award no extra points, and a
 * correction recalculates the whole daily total.
 */

import type { PrayerKey } from './prayer';

export const POINT_RULES: Record<PrayerKey, number> = {
  Fajr: 20,
  Dhuhr: 10,
  Asr: 10,
  Maghrib: 10,
  Isha: 10,
};
export const FULL_DAY_BONUS = 10;
export const MAX_DAILY_POINTS = 70;
export const POINT_RULE_VERSION = 'v1';

export type PrayerStatus = 'prayed' | 'congregation' | 'not_recorded' | 'excused';

export interface DayRecord {
  date: string; // YYYY-MM-DD (Asia/Dhaka)
  statuses: Record<PrayerKey, PrayerStatus>;
  points: number;
  bonus: number;
  completed: number;
}

export function emptyDay(date: string): DayRecord {
  return {
    date,
    statuses: { Fajr: 'not_recorded', Dhuhr: 'not_recorded', Asr: 'not_recorded', Maghrib: 'not_recorded', Isha: 'not_recorded' },
    points: 0,
    bonus: 0,
    completed: 0,
  };
}

/** Recalculate a whole day from its statuses (idempotent — re-submitting changes nothing). */
export function recalcDay(day: DayRecord): DayRecord {
  let points = 0;
  let completed = 0;
  (Object.keys(POINT_RULES) as PrayerKey[]).forEach((k) => {
    const s = day.statuses[k];
    if (s === 'prayed' || s === 'congregation') {
      points += POINT_RULES[k];
      completed += 1;
    }
  });
  const bonus = completed === 5 ? FULL_DAY_BONUS : 0;
  return { ...day, points: points + bonus, bonus, completed };
}

export function todayDhaka(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
}

// ---------------------------------------------------------------------------
// Demo store (localStorage only — NOT a database). Keys are per demo profile.
// ---------------------------------------------------------------------------
const PROFILE_KEY = 'rafbd-demo-profile-v1';
const DAYS_KEY = 'rafbd-demo-days-v1';
const SEQ_KEY = 'rafbd-demo-seq-v1';

export interface DemoProfile {
  id: string;
  name: string;
  category: string;
  division: string;
  district: string;
  upazila: string;
  locality: string;
  mosque: string;
  language: string;
  guardianName: string;
  guardianConsent: boolean;
  startDate: string;
}

export function loadProfile(): DemoProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? (JSON.parse(raw) as DemoProfile) : null;
  } catch {
    return null;
  }
}

export function saveProfile(p: DemoProfile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}

/** Demo-only ID generation. Production IDs are issued by the Apps Script backend. */
export function nextDemoId(): string {
  const n = Number(localStorage.getItem(SEQ_KEY) ?? '0') + 1;
  localStorage.setItem(SEQ_KEY, String(n));
  return `RAF-BD-${String(n).padStart(6, '0')}`;
}

export function loadDays(): Record<string, DayRecord> {
  try {
    const raw = localStorage.getItem(DAYS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, DayRecord>) : {};
  } catch {
    return {};
  }
}

export function saveDay(day: DayRecord): void {
  const days = loadDays();
  days[day.date] = recalcDay(day);
  localStorage.setItem(DAYS_KEY, JSON.stringify(days));
}

export function totalPoints(days: Record<string, DayRecord>): number {
  return Object.values(days).reduce((sum, d) => sum + d.points, 0);
}

export interface Badge {
  id: string;
  bn: string;
  en: string;
  earned: boolean;
}

export function computeBadges(days: Record<string, DayRecord>): Badge[] {
  const list = Object.values(days).sort((a, b) => a.date.localeCompare(b.date));
  const fullDays = list.filter((d) => d.completed === 5).length;
  const fajrDays = list.filter((d) => d.statuses.Fajr === 'prayed' || d.statuses.Fajr === 'congregation').length;
  const recordedDays = list.filter((d) => d.completed > 0).length;
  // Longest consecutive-day streak (dates are YYYY-MM-DD, so lexical order works).
  let streak = 0;
  let best = 0;
  let prev: string | null = null;
  list.forEach((d) => {
    if (d.completed === 0) return;
    if (prev) {
      const diff = (new Date(d.date).getTime() - new Date(prev).getTime()) / 86_400_000;
      streak = diff === 1 ? streak + 1 : 1;
    } else {
      streak = 1;
    }
    prev = d.date;
    best = Math.max(best, streak);
  });
  return [
    { id: 'first-fajr', bn: 'প্রথম ফজর', en: 'First Fajr Recorded', earned: fajrDays >= 1 },
    { id: 'first-full', bn: 'প্রথম পূর্ণ দিন', en: 'First Complete Day', earned: fullDays >= 1 },
    { id: '7-day', bn: '৭ দিনের অংশগ্রহণ', en: '7-Day Participation', earned: best >= 7 },
    { id: '15-day', bn: '১৫ দিনের অংশগ্রহণ', en: '15-Day Participation', earned: best >= 15 },
    { id: '30-day', bn: '৩০ দিনের অংশগ্রহণ', en: '30-Day Participation', earned: best >= 30 },
    { id: '40-day', bn: '৪০ দিনের চ্যালেঞ্জ সম্পূর্ণ', en: '40-Day Challenge Completion', earned: recordedDays >= 40 },
  ];
}
