import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Download, Gift, Instagram, Cake, Flame, ChevronDown, ChevronRight } from 'lucide-react';
import Sheet from '../components/menu-hub/Sheet';
import StarPicker from '../components/menu-hub/StarPicker';
import MustTryPanel from '../components/menu-hub/MustTryPanel';
import { GOLD, LOGO_URL, INSTAGRAM_URL, REWARD_GOAL, REWARD_TEXT } from '../components/menu-hub/config';
import { getCachedStamps } from '../components/menu-hub/storage';

const RewardsPanel = lazy(() => import('../components/menu-hub/RewardsPanel'));
const RemindersPanel = lazy(() => import('../components/menu-hub/RemindersPanel'));
const ReviewPanel = lazy(() => import('../components/menu-hub/ReviewPanel'));

// Standalone page opened from the table QR code (/#menu, also /menu): a guest hub (rate
// your visit, rewards card, must-try list, Instagram, birthday treats) above the printed
// menu pages, stacked vertically with quick-jump chips. Shows the same printed pages as the
// Menu section, plus the current seasonal posters.
const pageLabels = [
  'Cover',
  'Our Story',
  'Hot Beverages',
  'Cold Beverages',
  'Cold Beverages',
  'Food & Dessert',
  'Food & Dessert',
  'Food & Dessert',
  'Food & Dessert',
  'Visit Us',
  'Signature Collection',
  'Specials',
];

// Seasonal posters lead the stack so guests see them first. They are standalone artwork
// rather than printed menu pages, so they keep their own filenames and aspect ratios.
const seasonalPages = [
  {
    label: 'Winter Special',
    alt: 'Winter Special drinks: hot ube latte, ube shake, ube cold latte, hot saffron latte, tropical shake, saffron shake, cold saffron latte and coconut espresso',
    small: '/menu/winter-drinks-800.webp',
    large: '/menu/winter-drinks-full.webp',
    largeWidth: 1055,
    height: 1131,
  },
  {
    label: 'Winter Special',
    alt: 'Winter Special: Korean French Fries, crispy golden fries with a flavourful Korean-style seasoning',
    small: '/menu/winter-fries-800.webp',
    large: '/menu/winter-fries-full.webp',
    largeWidth: 1087,
    height: 1065,
  },
];

// Printed menu pages are all A4 (800x1131).
const pages = [
  ...seasonalPages,
  ...pageLabels.map((label, i) => {
    const n = String(i + 1).padStart(2, '0');
    return {
      label,
      alt: `Menu page ${i + 1}: ${label}`,
      small: `/menu/page-${n}-800.webp`,
      large: `/menu/page-${n}-1600.webp`,
      largeWidth: 1600,
      height: 1131,
    };
  }),
];

// MUST_TRY and SIGNATURE in config.js point at printed pages by their 0-based printed
// index, which the seasonal posters shift along.
const printedPage = (i) => seasonalPages.length + i;

const categories = [
  'Winter Special',
  'Hot Beverages',
  'Cold Beverages',
  'Food & Dessert',
  'Signature Collection',
  'Specials',
].map((label) => ({ label, page: pages.findIndex((page) => page.label === label) }));

const MENU_PDF = '/menu/three-oclock-menu.pdf';

const sheetTitles = {
  review: 'Rate Your Visit',
  rewards: 'Your Rewards Card',
  reminders: 'Birthday & Anniversary Treats',
  mustTry: 'Must-Try at Three O’Clock',
};

function greeting() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 22) return 'Good evening';
  return 'Late-night cravings?';
}

export default function MenuPage() {
  const [current, setCurrent] = useState(0);
  const [sheet, setSheet] = useState(null); // key of sheetTitles | null
  const [reviewRating, setReviewRating] = useState(0);
  const [stamps, setStamps] = useState(getCachedStamps);
  const pageRefs = useRef([]);
  const chipRefs = useRef({});
  const navRef = useRef(null);

  useEffect(() => {
    document.title = "Menu | Three O'Clock Gandhinagar";
    window.scrollTo(0, 0);
  }, []);

  // Track which page is in view so the matching category chip stays highlighted.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setCurrent(Number(entry.target.dataset.index));
        });
      },
      { rootMargin: '-45% 0px -55% 0px' }
    );
    pageRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const activeLabel = pages[current].label;

  // Center the active chip by scrolling only the chip row. scrollIntoView would
  // also scroll the window, which on mobile jumps the page back to the top
  // because the chips live in a sticky header.
  useEffect(() => {
    const chip = chipRefs.current[activeLabel];
    const nav = navRef.current;
    if (!chip || !nav) return;
    nav.scrollTo({ left: chip.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
  }, [activeLabel]);

  const closeSheet = useCallback(() => setSheet(null), []);

  const jumpTo = (page) => {
    pageRefs.current[page]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openReview = (rating = 0) => {
    setReviewRating(rating);
    setSheet('review');
  };

  return (
    // The site's base CSS sets buttons, labels and small text in Iosevka; keep this page in Montserrat.
    <div className="min-h-screen bg-[#1a1714] text-[#eeebe2] font-sans [&_button]:font-sans [&_label]:font-sans [&_.text-sm]:font-sans [&_.text-xs]:font-sans [&_.tracking-widest]:font-sans">
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[620px] h-[620px] rounded-full opacity-25 blur-3xl"
          style={{ background: `radial-gradient(circle, ${GOLD} 0%, transparent 65%)` }}
        />
        <div className="relative max-w-3xl mx-auto px-4 pt-6 pb-6">
          <div className="flex items-center justify-between">
            <img src={LOGO_URL} alt="Three O'Clock" width={64} height={56} className="h-14 w-auto invert brightness-200" />
            <a
              href={MENU_PDF}
              download
              className="px-4 py-2 rounded-full border border-white/20 flex items-center gap-2 font-bold uppercase text-[10px] tracking-widest"
            >
              <Download size={14} /> Menu PDF
            </a>
          </div>

          <p className="mt-7 text-[11px] font-black tracking-[0.35em] uppercase" style={{ color: GOLD }}>
            {greeting()}
          </p>
          <h1 className="mt-2 text-[34px] sm:text-5xl leading-[1.05] font-serif font-black tracking-tight">
            Welcome to Three O'Clock
          </h1>
          <p className="mt-3 text-[13px] text-[#8f908a] flex items-center gap-2">
            <span className="relative flex w-2 h-2">
              <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
              <span className="relative w-2 h-2 rounded-full bg-emerald-400" />
            </span>
            Koba, Gandhinagar · Brewing till 3 AM
          </p>

          <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] px-4 py-5 text-center">
            <p className="text-[15px] font-bold">How's your visit so far?</p>
            <p className="text-[11px] text-[#8f908a] mt-0.5 mb-2">Tap a star · takes 10 seconds</p>
            <StarPicker value={0} onChange={openReview} size={34} />
          </div>

          <RewardsCard stamps={stamps} onClick={() => setSheet('rewards')} />

          <div className="mt-3 grid grid-cols-3 gap-2">
            <HubTile icon={Flame} label="Must-try" hint="Best sellers" onClick={() => setSheet('mustTry')} />
            <HubTile icon={Instagram} label="Follow" hint="@threeoclock" href={INSTAGRAM_URL} />
            <HubTile icon={Cake} label="Treats" hint="Birthday offers" onClick={() => setSheet('reminders')} />
          </div>

          <button
            type="button"
            onClick={() => jumpTo(0)}
            className="mt-6 mx-auto flex flex-col items-center text-[10px] font-black uppercase tracking-[0.3em] text-[#8f908a]"
          >
            Browse the menu
            <ChevronDown size={18} className="mt-1 animate-bounce" />
          </button>
        </div>
      </section>

      <nav
        ref={navRef}
        aria-label="Menu sections"
        className="sticky top-0 z-20 bg-[#1a1714]/95 backdrop-blur border-y border-white/10 px-4 py-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="w-max mx-auto flex gap-2">
          {categories.map(({ label, page }) => {
            const active = label === activeLabel;
            return (
              <button
                key={label}
                ref={(el) => (chipRefs.current[label] = el)}
                onClick={() => jumpTo(page)}
                className={`shrink-0 whitespace-nowrap px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.15em] border transition-colors duration-300 ${
                  active ? 'text-black border-transparent' : 'text-[#eeebe2] border-white/20'
                }`}
                style={active ? { backgroundColor: GOLD } : undefined}
              >
                {label}
              </button>
            );
          })}
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-2 sm:px-4 py-4 flex flex-col gap-3">
        {pages.map((page, i) => (
          <section
            key={page.small}
            ref={(el) => (pageRefs.current[i] = el)}
            data-index={i}
            className="scroll-mt-20"
          >
            <img
              src={page.small}
              srcSet={`${page.small} 800w, ${page.large} ${page.largeWidth}w`}
              sizes="(min-width: 768px) 768px, 100vw"
              width={800}
              height={page.height}
              alt={page.alt}
              loading={i < 2 ? 'eager' : 'lazy'}
              decoding="async"
              className="w-full h-auto rounded-lg shadow-2xl bg-white/5"
            />
          </section>
        ))}

        <div className="mt-4 mx-2 rounded-3xl border border-white/10 bg-white/[0.04] px-4 py-6 text-center">
          <p className="font-serif font-black text-xl">Enjoyed your time here?</p>
          <p className="text-[12px] text-[#8f908a] mt-1 mb-3">Your review helps other coffee lovers find us.</p>
          <StarPicker value={0} onChange={openReview} size={32} />
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em]"
            style={{ color: GOLD }}
          >
            <Instagram size={14} /> Follow @threeoclock_gandhinagar
          </a>
        </div>
        <p className="text-center text-[10px] font-bold tracking-[0.25em] uppercase text-[#8f908a] py-6">
          Pinch to zoom · Ask our staff for today's specials
        </p>
      </main>

      <Sheet open={sheet !== null} onClose={closeSheet} title={sheetTitles[sheet] ?? ''}>
        <Suspense fallback={<p className="py-10 text-center text-sm text-[#8f908a]">Loading…</p>}>
          {sheet === 'review' && <ReviewPanel key={reviewRating} initialRating={reviewRating} />}
          {sheet === 'rewards' && (
            <RewardsPanel
              onRate={() => openReview(0)}
              onOpenReminders={() => setSheet('reminders')}
              onStampsChange={setStamps}
            />
          )}
          {sheet === 'reminders' && <RemindersPanel />}
          {sheet === 'mustTry' && (
            <MustTryPanel
              onJump={(page) => {
                setSheet(null);
                requestAnimationFrame(() => jumpTo(printedPage(page)));
              }}
            />
          )}
        </Suspense>
      </Sheet>
    </div>
  );
}

function RewardsCard({ stamps, onClick }) {
  const joined = stamps !== null;
  const full = joined && stamps >= REWARD_GOAL;
  const remaining = REWARD_GOAL - (stamps ?? 0);

  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-3 w-full rounded-3xl p-5 text-left text-black relative overflow-hidden active:scale-[0.99] transition-transform"
      style={{ background: 'linear-gradient(135deg, #EDC889 0%, #DBA554 45%, #B4803A 100%)' }}
    >
      <Gift size={88} strokeWidth={1} className="absolute -right-3 -bottom-4 opacity-15" aria-hidden="true" />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-70">Three O'Clock Rewards</p>
      <p className="mt-1 text-xl font-serif font-black leading-tight">
        {!joined ? 'Every visit earns a stamp' : full ? 'Your free drink is ready!' : `${stamps} of ${REWARD_GOAL} stamps`}
      </p>
      <div className="mt-3 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: REWARD_GOAL }, (_, i) => (
          <span
            key={i}
            className={`h-2.5 flex-1 rounded-full ${i < (stamps ?? 0) ? 'bg-black/80' : 'bg-black/15'}`}
          />
        ))}
      </div>
      <p className="mt-3 text-[12px] font-bold flex items-center gap-1">
        {!joined
          ? `Collect ${REWARD_GOAL}, get ${REWARD_TEXT}. No app needed`
          : full
            ? 'Show your card to our staff to redeem'
            : `${remaining} more ${remaining === 1 ? 'visit' : 'visits'} to ${REWARD_TEXT}`}
        <ChevronRight size={14} />
      </p>
    </button>
  );
}

function HubTile({ icon: Icon, label, hint, href, onClick }) {
  const className =
    'flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] px-1 py-4 text-center active:scale-[0.97] transition-transform';
  const content = (
    <>
      <span className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${GOLD}22` }}>
        <Icon size={19} style={{ color: GOLD }} />
      </span>
      <span className="text-[12px] font-black uppercase tracking-[0.12em] leading-none mt-1">{label}</span>
      <span className="text-[10px] leading-none text-[#8f908a]">{hint}</span>
    </>
  );

  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  );
}
