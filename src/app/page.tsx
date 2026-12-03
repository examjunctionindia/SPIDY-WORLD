'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { learningApps as apps } from '@/data/apps';
import { ArrowRight, Bell, BookOpen, Flame, Send, ShieldCheck, SlidersHorizontal, Sparkles, X } from 'lucide-react';

const MOTION_KEY = 'beat-verse-motion-mode';
const MAIN_SETTINGS_KEY = 'beat-verse-main-website-settings-v1';

type MainPreviewSettings = {
  siteName?: string;
  tagline?: string;
  theme?: 'light' | 'dark' | 'system';
  telegramUrl?: string;
  heroVisible?: boolean;
  heroTitle?: string;
  heroDescription?: string;
  heroBannerUrl?: string;
  aboutVisible?: boolean;
  aboutTitle?: string;
  aboutDescription?: string;
  appOrder?: string[];
  appVisibility?: Record<string, boolean>;
  appCardMarks?: Record<string, string>;
  notifications?: { id: string; title: string; body: string; active: boolean }[];
};
type MotionMode = 'smooth' | 'balanced' | 'lite';

export default function HomePage() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMotionSettings, setShowMotionSettings] = useState(false);
  const [showLimitedOffer, setShowLimitedOffer] = useState(false);
  const [motionMode, setMotionMode] = useState<MotionMode>('balanced');
  const [mainSettings, setMainSettings] = useState<MainPreviewSettings>({});
  const telegramUrl = mainSettings.telegramUrl || process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL;
  const activeNotifications = (mainSettings.notifications || []).filter((item) => item.active);
  const offerNotifications = activeNotifications.filter((item) => /offer|limited|discount|admission/i.test(`${item.title} ${item.body}`));
  const orderedApps = [...apps]
    .filter((app) => mainSettings.appVisibility?.[app.slug] !== false)
    .sort((a, b) => {
      const order = mainSettings.appOrder || [];
      const ai = order.indexOf(a.slug);
      const bi = order.indexOf(b.slug);
      return (ai < 0 ? Number.MAX_SAFE_INTEGER : ai) - (bi < 0 ? Number.MAX_SAFE_INTEGER : bi);
    });

  useEffect(() => {
    try {
      const savedMain = window.localStorage.getItem(MAIN_SETTINGS_KEY);
      if (savedMain) {
        const parsed = JSON.parse(savedMain) as MainPreviewSettings;
        setMainSettings(parsed);
        if (parsed.theme) document.documentElement.dataset.theme = parsed.theme;
      }
    } catch { /* use static public defaults */ }
  }, []);

  useEffect(() => {
    try {
      const savedMotion = window.localStorage.getItem(MOTION_KEY) as MotionMode | null;
      if (savedMotion === 'smooth' || savedMotion === 'balanced' || savedMotion === 'lite') {
        setMotionMode(savedMotion);
        document.documentElement.dataset.motion = savedMotion;
      }
    } catch { /* use balanced motion by default */ }
  }, []);

  function changeMotionMode(mode: MotionMode) {
    setMotionMode(mode);
    document.documentElement.dataset.motion = mode;
    try { window.localStorage.setItem(MOTION_KEY, mode); } catch { /* setting applies for this visit */ }
  }

  return (
    <main className="site-shell studybee-home">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Beat Verse home">
          <span className="brand-symbol logo-book-3d"><BookOpen size={21} strokeWidth={2.2} /></span>
          <span className="brand-name">{mainSettings.siteName || 'BEAT VERSE'}<small>{mainSettings.tagline || 'YOUR LEARNING UNIVERSE'}</small></span>
        </a>
        <nav className="top-actions" aria-label="Main navigation">
          <a className="nav-link" href="#about">About</a>
          <button className="icon-button" aria-label="Animation settings" aria-expanded={showMotionSettings} onClick={() => setShowMotionSettings((open) => !open)}><SlidersHorizontal size={17} /></button>
          <button className="icon-button notification-trigger" aria-label="Notifications" aria-expanded={showNotifications} onClick={() => setShowNotifications((open) => !open)}>
            <Bell size={18} />{activeNotifications.length > 0 && <span className="notification-count">{activeNotifications.length > 9 ? '9+' : activeNotifications.length}</span>}
          </button>
        </nav>
        {showMotionSettings && <div className="motion-popover"><div className="popover-heading"><strong>Motion settings</strong><button aria-label="Close motion settings" onClick={() => setShowMotionSettings(false)}><X size={15} /></button></div><p>Choose animation intensity.</p><div className="motion-options">{(['smooth', 'balanced', 'lite'] as MotionMode[]).map((mode) => <button key={mode} className={motionMode === mode ? 'motion-option selected' : 'motion-option'} onClick={() => changeMotionMode(mode)}>{mode === 'smooth' ? 'Full Smooth' : mode === 'balanced' ? 'Balanced' : 'Lite'}</button>)}</div><small>System reduced-motion preference is always respected.</small></div>}
        {showNotifications && <div className="notification-popover" role="status"><div className="popover-heading"><strong>Notifications</strong><button aria-label="Close notifications" onClick={() => setShowNotifications(false)}><X size={15} /></button></div>{activeNotifications.length ? activeNotifications.map((item) => <article className="main-notification-item" key={item.id}><strong>{item.title}</strong><p>{item.body}</p></article>) : <p>No new notifications yet.</p>}</div>}
      </header>

      {mainSettings.heroVisible !== false && <section className="hero studybee-hero" id="home" style={mainSettings.heroBannerUrl ? { backgroundImage: `linear-gradient(90deg,rgba(8,8,8,.88),rgba(8,8,8,.45)),url(${mainSettings.heroBannerUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}>
        <div className="studybee-hero-inner">
          <div className="hero-logo-wrap" aria-label="Beat Verse logo">
            <span className="hero-logo-book logo-book-3d"><BookOpen size={42} strokeWidth={1.7} /></span>
          </div>
          <h1>{mainSettings.heroTitle || mainSettings.tagline || 'Your learning universe.'}</h1>
          <p>{mainSettings.heroDescription || 'One place. Many possibilities. Learn, grow and achieve—at your own pace.'}</p>
          <button className="limited-offer-button" type="button" onClick={() => setShowLimitedOffer(true)}><Flame size={22} fill="currentColor" /> <span>Limited Offer</span></button>
        </div>
      </section>}

      {telegramUrl && <a className="telegram-join-banner" href={telegramUrl} target="_blank" rel="noreferrer">
        <span className="telegram-join-icon"><Send size={24} /></span>
        <span className="telegram-copy"><strong>Join Our Telegram</strong><small><i /> Get updates and learning announcements.</small></span>
        <span className="telegram-arrow"><ArrowRight size={22} /></span>
      </a>}

      <section className="apps-section studybee-apps" id="apps">
        <div className="section-heading"><div><span className="section-kicker">LEARNING DIRECTORY</span><h2>Explore <span>your apps.</span></h2></div></div>
        <div className="app-grid">
          {orderedApps.map((app) => (
            <article className="app-card studybee-app-card" key={app.name}>
              <Link className="app-card-link" href={`/apps/${app.slug}`} aria-label={`Open ${app.name}`} />
              <div className={`app-mark ${app.tone}`}>{mainSettings.appCardMarks?.[app.slug] || app.mark}</div>
              <div className="app-info"><h3>{app.name}</h3></div>
            </article>
          ))}
        </div>
        <div className="owner-panel-entry">
          <Link className="owner-panel-open-button" href="/owner"><ShieldCheck size={16} /><span>Open Owner Panel</span></Link>
        </div>
      </section>

      {mainSettings.aboutVisible !== false && <section className="join-banner studybee-about" id="about"><div className="join-icon"><BookOpen size={23} /></div><div><h3>{mainSettings.aboutTitle || 'One place. Many possibilities.'}</h3><p>{mainSettings.aboutDescription || 'Find your learning space with Beat Verse.'}</p></div><span className="banner-spark">✦</span></section>}

      {showLimitedOffer && <div className="offer-modal-backdrop" role="presentation" onClick={() => setShowLimitedOffer(false)}>
        <section className="offer-modal" role="dialog" aria-modal="true" aria-labelledby="offer-modal-title" onClick={(event) => event.stopPropagation()}>
          <button className="offer-modal-close" type="button" aria-label="Close limited offers" onClick={() => setShowLimitedOffer(false)}><X size={18} /></button>
          <span className="offer-modal-icon"><Flame size={27} fill="currentColor" /></span>
          <span className="section-kicker">SPECIAL ANNOUNCEMENTS</span>
          <h2 id="offer-modal-title">Limited Offers</h2>
          {offerNotifications.length ? offerNotifications.map((item) => <article className="offer-notice" key={item.id}><strong>{item.title}</strong><p>{item.body}</p></article>) : <p className="offer-empty">There are no active limited offers right now. Please check back for future announcements.</p>}
        </section>
      </div>}
    </main>
  );
}
