'use client';

// Beat Verse Home — Study Bee-inspired layout, with the 3D book effect kept on the logo.

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { learningApps as fallbackApps } from '@/data/apps';
import { dbRequest } from '@/lib/beatverse-db';
import { Bell, BookOpen, Sparkles, X, SlidersHorizontal, ShieldCheck } from 'lucide-react';

const MOTION_KEY = 'beat-verse-motion-mode';
const MAIN_SETTINGS_KEY = 'beat-verse-main-website-settings-v1';
type MainPreviewSettings = { siteName?: string; tagline?: string; theme?: 'light'|'dark'|'system'; telegramUrl?: string; heroVisible?: boolean; heroTitle?: string; heroDescription?: string; heroBannerUrl?: string; aboutVisible?: boolean; aboutTitle?: string; aboutDescription?: string; appOrder?: string[]; appVisibility?:Record<string,boolean>; appCardMarks?:Record<string,string>; notifications?: {id:string;title:string;body:string;active:boolean}[] };
type MotionMode = 'smooth' | 'balanced' | 'lite';

export default function HomePage() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMotionSettings, setShowMotionSettings] = useState(false);
  const [motionMode, setMotionMode] = useState<MotionMode>('balanced');
  const [mainSettings, setMainSettings] = useState<MainPreviewSettings>({});
  const telegramUrl = mainSettings.telegramUrl;
  // App directory is a static source asset. Visitors never fetch app cards from Supabase.
  const orderedApps = fallbackApps.filter(app => mainSettings.appVisibility?.[app.slug] !== false);

  useEffect(() => {
    dbRequest<{telegram_url:string;notifications:{id:string;title:string;body:string;active:boolean}[];app_visibility:Record<string,boolean>}[]>('beat_verse_main_settings?select=telegram_url,notifications,app_visibility&singleton=eq.true')
      .then(rows => { const row=rows[0]; if(row) setMainSettings(current=>({...current,telegramUrl:row.telegram_url,notifications:row.notifications||[],appVisibility:row.app_visibility||{}})); })
      .catch(() => {});
    try {
      const savedMain = window.localStorage.getItem(MAIN_SETTINGS_KEY);
      if (savedMain) {
        const parsed = JSON.parse(savedMain) as MainPreviewSettings;
        delete parsed.telegramUrl;
        setMainSettings(current => ({ ...current, ...parsed }));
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
          <button className="icon-button" aria-label="Notifications" aria-expanded={showNotifications} onClick={() => setShowNotifications((open) => !open)}><Bell size={18} /></button>
        </nav>
        {showMotionSettings && <div className="motion-popover"><div className="popover-heading"><strong>Motion settings</strong><button aria-label="Close motion settings" onClick={() => setShowMotionSettings(false)}><X size={15} /></button></div><p>Choose animation intensity.</p><div className="motion-options">{(['smooth', 'balanced', 'lite'] as MotionMode[]).map((mode) => <button key={mode} className={motionMode === mode ? 'motion-option selected' : 'motion-option'} onClick={() => changeMotionMode(mode)}>{mode === 'smooth' ? 'Full Smooth' : mode === 'balanced' ? 'Balanced' : 'Lite'}</button>)}</div><small>System reduced-motion preference is always respected.</small></div>}
        {showNotifications && <div className="notification-popover" role="status"><div className="popover-heading"><strong>Notifications</strong><button aria-label="Close notifications" onClick={() => setShowNotifications(false)}><X size={15} /></button></div>{(mainSettings.notifications || []).filter(item => item.active).length ? (mainSettings.notifications || []).filter(item => item.active).map(item => <article className="main-notification-item" key={item.id}><strong>{item.title}</strong><p>{item.body}</p></article>) : <p>No new notifications yet.</p>}</div>}
      </header>

      {mainSettings.heroVisible !== false && <section className="hero studybee-hero" id="home" style={mainSettings.heroBannerUrl?{backgroundImage:`linear-gradient(90deg,rgba(8,8,8,.88),rgba(8,8,8,.45)),url(${mainSettings.heroBannerUrl})`,backgroundSize:'cover',backgroundPosition:'center'}:undefined}>
        <div className="studybee-hero-inner">
          <div className="hero-logo-wrap" aria-label="Beat Verse logo">
            <span className="hero-logo-book logo-book-3d"><BookOpen size={42} strokeWidth={1.7} /></span>
            <div className="hero-logo-wordmark">{mainSettings.siteName || 'BEAT VERSE'}</div>
            <span className="hero-logo-tagline">{mainSettings.tagline || 'YOUR LEARNING UNIVERSE'}</span>
          </div>
          <div className="eyebrow studybee-welcome"><Sparkles size={13} /> WELCOME TO {mainSettings.siteName || 'BEAT VERSE'}</div>
          <h1>{mainSettings.heroTitle || mainSettings.tagline || 'Your learning universe.'}</h1>
          <p>{mainSettings.heroDescription || 'One place. Many possibilities. Learn, grow and achieve—at your own pace.'}</p>
        </div>
      </section>}

      {telegramUrl && <a className="telegram-join-banner" href={telegramUrl} target="_blank" rel="noreferrer"><span className="telegram-join-icon">✈</span><span><strong>Join our Telegram community</strong><small>Get updates and learning announcements.</small></span></a>}

      <section className="apps-section studybee-apps" id="apps">
        <div className="section-heading"><div><span className="section-kicker">LEARNING DIRECTORY</span><h2>Explore <span>your apps.</span></h2></div></div>
        <div className="app-grid">
          {orderedApps.map((app) => (
            <article className="app-card studybee-app-card" key={app.name}>
              <Link className="app-card-link" href={`/apps/${app.slug}`} aria-label={`Open ${app.name}`} />
              <div className={`app-mark ${app.tone}`}>{app.mark}</div>
              <div className="app-info"><h3>{app.name}</h3></div>
            </article>
          ))}
        </div>
        <div className="owner-panel-entry">
          <Link className="owner-panel-open-button" href="/owner">
            <ShieldCheck size={16} /><span>Open Owner Panel</span>
          </Link>
        </div>
      </section>

      {mainSettings.aboutVisible !== false && <section className="join-banner studybee-about" id="about"><div className="join-icon"><BookOpen size={23} /></div><div><h3>{mainSettings.aboutTitle || 'One place. Many possibilities.'}</h3><p>{mainSettings.aboutDescription || 'Find your learning space with Beat Verse.'}</p></div><span className="banner-spark">✦</span></section>}
    </main>
  );
}
