import { useEffect, useState } from 'react';
import { Footer, Navbar } from './components/ui';
import { Splash, WelcomePopup } from './components/Overlays';
import HomePage from './pages/Home';
import RegisterPage from './pages/Register';
import DashboardPage from './pages/Dashboard';
import { AdminPage, GuardianPage } from './pages/Shells';
import { LanguageContext, type Lang } from './lib/i18n';

function parseHash(): string {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  return raw.split('?')[0].split('/').filter(Boolean)[0] ?? '';
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return (localStorage.getItem('rafbd-lang') as Lang) || 'bn';
    } catch {
      return 'bn';
    }
  });
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('rafbd-theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [showSplash, setShowSplash] = useState(true);
  const [, setHash] = useState(window.location.hash);

  useEffect(() => {
    try {
      localStorage.setItem('rafbd-lang', lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('rafbd-theme', dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [dark]);

  useEffect(() => {
    const onChange = () => {
      setHash(window.location.hash);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  // Register the service worker (caches public prayer schedules only — see public/sw.js).
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
    }
  }, []);

  const route = parseHash();

  let content: React.ReactNode;
  if (route === '') {
    content = <HomePage />;
  } else if (route === 'register') {
    content = <RegisterPage />;
  } else if (route === 'dashboard') {
    content = <DashboardPage />;
  } else if (route === 'guardian') {
    content = <GuardianPage />;
  } else if (route === 'admin') {
    content = <AdminPage />;
  } else {
    content = (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-emerald-950 dark:text-white">পাতাটি পাওয়া যায়নি</h1>
        <a href="#/" className="mt-4 inline-block font-bold text-emerald-700 hover:underline">
          ← হোমপেজে ফিরুন
        </a>
      </div>
    );
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      <div className="flex min-h-screen flex-col bg-[#F8F5ED] text-slate-900 dark:bg-[#071D29] dark:text-slate-100">
        {showSplash && <Splash onDone={() => setShowSplash(false)} />}
        {!showSplash && <WelcomePopup />}
        <Navbar dark={dark} onToggleDark={() => setDark(!dark)} />
        <main className="flex-1 pb-16 lg:pb-0">{content}</main>
        <Footer />
      </div>
    </LanguageContext.Provider>
  );
}
