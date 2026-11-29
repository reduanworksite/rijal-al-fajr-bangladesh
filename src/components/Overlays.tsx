import { useEffect, useState } from 'react';
import { Moon, Sunrise, X } from 'lucide-react';

/** Animated splash screen (~1.5s), respects reduced motion. */
export function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 1600);
    return () => window.clearTimeout(t);
  }, [onDone]);
  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#071D29] via-[#064E3B] to-[#059669] text-white"
      role="status"
      aria-label="Rijal Al Fajr Bangladesh — loading"
    >
      <div className="animate-splash-fade flex flex-col items-center px-6 text-center">
        <div className="animate-float-slow relative mb-4">
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="Rijal Al Fajr BD logo" className="h-28 w-28 rounded-full object-cover ring-4 ring-[#D4AF37]/70 sm:h-32 sm:w-32" />
          <Sunrise className="absolute -top-2 -right-2 h-8 w-8 text-[#F5D78E]" aria-hidden />
          <Moon className="absolute -bottom-1 -left-2 h-6 w-6 text-[#F5D78E]" aria-hidden />
        </div>
        <p className="animate-sunrise text-2xl font-extrabold tracking-wide sm:text-3xl">RIJAL AL-FAJR BANGLADESH</p>
        <p className="mt-1 text-sm font-semibold tracking-[0.25em] text-[#F5D78E]">40 DAYS SALAH CHALLENGE</p>
        <p className="mt-4 text-base font-medium text-white/90 sm:text-lg">“ফজরের আলোয় জেগে উঠুক নতুন প্রজন্ম।”</p>
        <div className="mt-8 h-1.5 w-48 overflow-hidden rounded-full bg-white/20">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#D4AF37]" />
        </div>
      </div>
      {/* Mosque silhouette (CSS/SVG, no photo) */}
      <svg viewBox="0 0 800 120" className="absolute bottom-0 w-full text-[#071D29]/70" aria-hidden>
        <path fill="currentColor" d="M0 120 V70 Q60 40 120 70 T240 70 Q300 20 360 55 Q400 10 440 55 Q500 20 560 70 T680 70 Q740 40 800 70 V120 Z" />
      </svg>
    </div>
  );
}

const WELCOME_KEY = 'rafbd-welcome-dismissed-v1';

/** Welcome popup with the exact Bengali text from master prompt §08. */
export function WelcomePopup() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem(WELCOME_KEY) === '1';
    } catch {
      dismissed = false;
    }
    if (!dismissed) {
      const t = window.setTimeout(() => setShow(true), 1700);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, []);

  if (!show) return null;
  const dismiss = () => {
    try {
      localStorage.setItem(WELCOME_KEY, '1');
    } catch {
      // ignore
    }
    setShow(false);
  };
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-black/50 p-4 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="pattern-arch w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-[#0b2f3f]">
        <div className="bg-gradient-to-r from-[#064E3B] to-[#059669] px-6 py-5 text-center text-white">
          <img src={`${import.meta.env.BASE_URL}logo.png`} alt="" className="mx-auto mb-3 h-16 w-16 rounded-full object-cover ring-2 ring-[#D4AF37]" />
          <h2 id="welcome-title" className="text-xl font-bold sm:text-2xl">আসসালামু আলাইকুম ওয়া রহমাতুল্লাহ</h2>
        </div>
        <div className="px-6 py-6 text-center">
          <p className="text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
            রিজাল আল-ফজরের সুন্দর যাত্রায় আপনাকে স্বাগতম। আসুন, নিয়মিত পাঁচ ওয়াক্ত নামাজ আদায়ের অভ্যাস গড়ে তুলি। আগামী ৪০ দিন হোক আত্মশুদ্ধি, নিয়মানুবর্তিতা ও সুন্দর জীবন গঠনের একটি নতুন অধ্যায়।
          </p>
          <p className="mt-3 font-semibold text-[#064E3B] dark:text-[#F5D78E]">আপনার সুন্দর যাত্রা শুরু হোক আজ থেকেই।</p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <a href="#/register" onClick={dismiss} className="flex-1 rounded-full bg-[#064E3B] px-5 py-3 text-sm font-bold text-white hover:bg-[#059669]">
              বিসমিল্লাহ, শুরু করি
            </a>
            <button type="button" onClick={dismiss} className="flex-1 rounded-full border border-emerald-900/20 px-5 py-3 text-sm font-bold text-emerald-900 dark:border-white/20 dark:text-white">
              পরবর্তীতে দেখব
            </button>
          </div>
          <button type="button" onClick={dismiss} className="mt-4 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400" aria-label="Close">
            <X className="h-4 w-4" aria-hidden /> বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
}
