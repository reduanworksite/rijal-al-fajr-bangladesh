import { HeartHandshake, LayoutDashboard, ShieldAlert, Users } from 'lucide-react';
import { DemoBanner } from '../components/ui';
import { useLang, t } from '../lib/i18n';

function ShellCard({ title, body, items }: { title: string; body: string; items: string[] }) {
  return (
    <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5">
      <h2 className="text-lg font-bold text-emerald-950 dark:text-white">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{body}</p>
      <ul className="mt-4 space-y-2">
        {items.map((it) => (
          <li key={it} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D4AF37]" aria-hidden /> {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GuardianPage() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
      <DemoBanner />
      <h1 className="mt-6 flex items-center gap-2 text-2xl font-bold text-emerald-950 sm:text-3xl dark:text-white">
        <HeartHandshake className="h-7 w-7 text-[#059669]" aria-hidden /> {t('guardian', lang)} {bn ? 'ড্যাশবোর্ড' : 'Dashboard'}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {bn
          ? 'এটি একটি UI শেল — ডেমো ডেটা দিয়ে সাজানো। ব্যাকএন্ড সংযুক্ত হলে অভিভাবক শুধু নিজের সন্তানের তথ্য দেখতে পাবেন; অন্য কোনো শিশুর তথ্য কখনো দেখা যাবে না।'
          : 'This is a UI shell with clearly-labelled demo data. Once the backend is connected, a guardian will see only their own child’s information — never any other child’s.'}
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <ShellCard
          title={bn ? 'আমার সন্তান (ডেমো)' : 'My Child (Demo)'}
          body={bn ? 'ডেমো শিশুর প্রোফাইল — আসল অংশগ্রহণকারীর তথ্য নয়।' : 'Demo child profile — not a real participant.'}
          items={
            bn
              ? ['নাম: ডেমো শিশু (উদাহরণ)', 'সদস্য আইডি: RAF-BD-000001 (ডেমো)', 'চ্যালেঞ্জের দিন: — (ডেমো)', 'আজকের নামাজ: — (ডেমো)']
              : ['Name: Demo Child (example)', 'Member ID: RAF-BD-000001 (demo)', 'Challenge day: — (demo)', 'Today’s prayers: — (demo)']
          }
        />
        <ShellCard
          title={bn ? 'অভিভাবকের কাজ' : 'Guardian Actions'}
          body={bn ? 'ব্যাকএন্ড সংযুক্ত হলে এখান থেকে করা যাবে:' : 'Once the backend is connected, you will be able to:'}
          items={
            bn
              ? ['সন্তানের নিবন্ধন ও প্রোফাইল পরিচালনা', 'সন্তানের ব্যক্তিগত অগ্রগতি দেখা', 'নামাজের তথ্য নিশ্চিত করা', 'প্রতিবেদন ডাউনলোড করা', 'সম্মতি ও নোটিফিকেশন পরিচালনা', 'তথ্য সংশোধন বা মুছে ফেলার আবেদন']
              : ['Register and manage your child’s profile', 'View your child’s private progress', 'Confirm prayer records', 'Download reports', 'Manage consent and notifications', 'Request correction or deletion of data']
          }
        />
      </div>
      <p className="mt-6 flex items-start gap-2 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        {bn ? 'নিরাপত্তা নোট: ৭ বছরের কম বয়সী শিশুকে একা মসজিদে পাঠাবেন না — অভিভাবক সঙ্গে থাকুন, বিশেষ করে ভোরে।' : 'Safety note: do not send children under 7 to the mosque alone — a guardian should accompany them, especially before dawn.'}
      </p>
    </div>
  );
}

export function AdminPage() {
  const { lang } = useLang();
  const bn = lang === 'bn';
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
      <DemoBanner />
      <h1 className="mt-6 flex items-center gap-2 text-2xl font-bold text-emerald-950 sm:text-3xl dark:text-white">
        <LayoutDashboard className="h-7 w-7 text-[#059669]" aria-hidden /> {t('admin', lang)} {bn ? 'ড্যাশবোর্ড' : 'Dashboard'}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {bn
          ? 'এটি একটি UI শেল — সব সংখ্যা শূন্য/ডেমো লেবেলযুক্ত। ব্যাকএন্ড ও অ্যাডমিন লগইন সংযুক্ত না হওয়া পর্যন্ত কোনো আসল অংশগ্রহণকারীর তথ্য এখানে দেখানো হয় না।'
          : 'This is a UI shell — all numbers are zero/demo-labelled. No real participant data appears here until the backend and admin login are connected.'}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: bn ? 'মোট অংশগ্রহণকারী' : 'Total participants', value: '0' },
          { label: bn ? 'শিশু' : 'Children', value: '0' },
          { label: bn ? 'কিশোর' : 'Teenagers', value: '0' },
          { label: bn ? 'যুবক' : 'Youth', value: '0' },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-emerald-900/10 bg-white p-5 text-center shadow-sm dark:border-white/10 dark:bg-white/5">
            <p className="text-3xl font-extrabold text-[#064E3B] dark:text-[#F5D78E]">{s.value}</p>
            <p className="mt-1 text-sm font-bold text-emerald-950 dark:text-white">{s.label}</p>
            <p className="text-[11px] text-slate-500">{bn ? 'ডেমো — আসল সংখ্যা নয়' : 'Demo — not a real count'}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <ShellCard
          title={bn ? 'অ্যাডমিনের কাজ (ভবিষ্যৎ)' : 'Admin Features (Future)'}
          body={bn ? 'ব্যাকএন্ড সংযুক্ত হলে উপলব্ধ হবে:' : 'Available once the backend is connected:'}
          items={
            bn
              ? ['অংশগ্রহণকারী অনুসন্ধান (নাম/আইডি)', 'জেলাভিত্তিক পরিসংখ্যান', 'মসজিদ ব্যবস্থাপনা', 'পয়েন্ট নিয়ম কনফিগারেশন', 'ইসলামি কনটেন্ট ও ঘোষণা ব্যবস্থাপনা', 'সার্টিফিকেট তৈরি', 'অডিট লগ ও ডাটাবেস ব্যাকআপ']
              : ['Participant search (name/ID)', 'District-wise statistics', 'Mosque management', 'Point-rule configuration', 'Islamic content & announcement management', 'Certificate generation', 'Audit logs & database backup']
          }
        />
        <ShellCard
          title={bn ? 'ভূমিকা' : 'Roles'}
          body={bn ? 'দুটি অ্যাডমিন ভূমিকা পরিকল্পিত:' : 'Two admin roles are planned:'}
          items={
            bn
              ? ['সুপার অ্যাডমিন — পূর্ণ প্ল্যাটফর্ম ব্যবস্থাপনা', 'মসজিদ অ্যাডমিন — শুধু নিজ মসজিদের অংশগ্রহণকারী (সম্মতি সাপেক্ষে)', 'সব অনুমতি ব্যাকএন্ডে যাচাই হবে — ফ্রন্টএন্ডে নয়']
              : ['Super Admin — full platform management', 'Mosque Admin — only their mosque’s participants (with consent)', 'All permissions are enforced on the backend — never in the frontend']
          }
        />
      </div>
      <p className="mt-6 flex items-start gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
        <Users className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        {bn ? 'গোপনীয়তা: অ্যাডমিন ড্যাশবোর্ডে কখনো শিশুদের ব্যক্তিগত নামাজের র‍্যাংকিং প্রকাশ করা হবে না।' : 'Privacy: children’s private prayer rankings will never be published in the admin dashboard.'}
      </p>
    </div>
  );
}
