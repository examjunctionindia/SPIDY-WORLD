'use client';

// Beat Verse Home — Study Bee-inspired layout, with the 3D book effect kept on the logo.

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { learningApps as apps } from '@/data/apps';
import { Bell, BookOpen, Sparkles, X, SlidersHorizontal, ShieldCheck, ChevronRight } from 'lucide-react';

const MOTION_KEY = 'beat-verse-motion-mode';
type MotionMode = 'smooth' | 'balanced' | 'lite';

export default function HomePage() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showOwnerPanel, setShowOwnerPanel] = useState(false);
  const [showMotionSettings, setShowMotionSettings] = useState(false);
  const [motionMode, setMotionMode] = useState<MotionMode>('balanced');
  const telegramUrl = process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL;

  useEffect(() => {
    try {
      const savedMotion = window.localStorage.getItem(MOTION_KEY) as MotionMode | null;
      if (savedMotion === 'smooth' || savedMotion === 'balanced' || savedMotion === 'lite') {
        setMotionMode(savedMotion);
        document.documentElement.dataset.motion = savedMotion;
      }
    } catch { /* use balanced motion by default */ }
  }, []);

  useEffect(() => {
    if (!showOwnerPanel) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowOwnerPanel(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [showOwnerPanel]);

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
          <span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span>
        </a>
        <nav className="top-actions" aria-label="Main navigation">
          <a className="nav-link" href="#about">About</a>
          <button className="icon-button" aria-label="Animation settings" aria-expanded={showMotionSettings} onClick={() => setShowMotionSettings((open) => !open)}><SlidersHorizontal size={17} /></button>
          <button className="icon-button" aria-label="Notifications" aria-expanded={showNotifications} onClick={() => setShowNotifications((open) => !open)}><Bell size={18} /></button>
        </nav>
        {showMotionSettings && <div className="motion-popover"><div className="popover-heading"><strong>Motion settings</strong><button aria-label="Close motion settings" onClick={() => setShowMotionSettings(false)}><X size={15} /></button></div><p>Choose animation intensity.</p><div className="motion-options">{(['smooth', 'balanced', 'lite'] as MotionMode[]).map((mode) => <button key={mode} className={motionMode === mode ? 'motion-option selected' : 'motion-option'} onClick={() => changeMotionMode(mode)}>{mode === 'smooth' ? 'Full Smooth' : mode === 'balanced' ? 'Balanced' : 'Lite'}</button>)}</div><small>System reduced-motion preference is always respected.</small></div>}
        {showNotifications && <div className="notification-popover" role="status"><div className="popover-heading"><strong>Notifications</strong><button aria-label="Close notifications" onClick={() => setShowNotifications(false)}><X size={15} /></button></div><p>No new notifications yet.</p></div>}
      </header>

      <section className="hero studybee-hero" id="home">
        <div className="studybee-hero-inner">
          <div className="hero-logo-wrap" aria-label="Beat Verse logo">
            <span className="hero-logo-book logo-book-3d"><BookOpen size={42} strokeWidth={1.7} /></span>
            <div className="hero-logo-wordmark">BEAT <b>VERSE</b></div>
            <span className="hero-logo-tagline">YOUR LEARNING UNIVERSE</span>
          </div>
          <div className="eyebrow studybee-welcome"><Sparkles size={13} /> WELCOME TO BEAT VERSE</div>
          <h1>Your learning<br /><span>universe.</span></h1>
          <p>One place. Many possibilities.<br />Learn, grow and achieve—at your own pace.</p>
        </div>
      </section>

      {telegramUrl && <a className="telegram-join-banner" href={telegramUrl} target="_blank" rel="noreferrer"><span className="telegram-join-icon">✈</span><span><strong>Join our Telegram community</strong><small>Get updates and learning announcements.</small></span></a>}

      <section className="apps-section studybee-apps" id="apps">
        <div className="section-heading"><div><span className="section-kicker">LEARNING DIRECTORY</span><h2>Explore <span>your apps.</span></h2></div></div>
        <div className="app-grid">
          {apps.map((app) => (
            <article className="app-card studybee-app-card" key={app.name}>
              <Link className="app-card-link" href={`/apps/${app.slug}`} aria-label={`Open ${app.name}`} />
              <div className={`app-mark ${app.tone}`}>{app.mark}</div>
              <div className="app-info"><h3>{app.name}</h3></div>
            </article>
          ))}
        </div>
        <div className="owner-panel-entry">
          <button type="button" className="owner-panel-open-button" onClick={() => setShowOwnerPanel(true)} aria-haspopup="dialog" aria-expanded={showOwnerPanel}>
            <ShieldCheck size={16} /><span>Owner Panel</span><ChevronRight size={16} />
          </button>
        </div>
      </section>

      {showOwnerPanel && <div className="owner-sheet-backdrop" onClick={() => setShowOwnerPanel(false)}>
        <section className="owner-bottom-sheet" role="dialog" aria-modal="true" aria-labelledby="owner-sheet-title" onClick={event => event.stopPropagation()}>
          <div className="owner-sheet-grabber" aria-hidden="true" />
          <div className="owner-sheet-header"><div><span className="section-kicker">BEAT VERSE MANAGEMENT</span><h2 id="owner-sheet-title">Owner Panel</h2></div><button type="button" className="owner-sheet-close" aria-label="Close Owner Panel" onClick={() => setShowOwnerPanel(false)}><X size={18} /></button></div>
          <p className="owner-sheet-description">Manage the Main Website, individual App Websites, and learning content.</p>
          <Link className="owner-sheet-link" href="/owner/website" onClick={() => setShowOwnerPanel(false)}><span className="owner-sheet-link-icon"><SlidersHorizontal size={17} /></span><span><strong>Website Management</strong><small>Main Website and App Website settings</small></span><ChevronRight size={17} /></Link>
          <Link className="owner-sheet-link" href="/owner" onClick={() => setShowOwnerPanel(false)}><span className="owner-sheet-link-icon"><BookOpen size={17} /></span><span><strong>App & Content Management</strong><small>Apps, batches, categories, teachers and learning content</small></span><ChevronRight size={17} /></Link>
          <div className="owner-sheet-note"><ShieldCheck size={14} /><span>Management currently runs in browser preview mode. Secure Owner sign-in and shared database saving are not connected.</span></div>
        </section>
      </div>}

      <section className="join-banner studybee-about" id="about"><div className="join-icon"><BookOpen size={23} /></div><div><h3>One place. Many possibilities.</h3><p>Find your learning space with Beat Verse.</p></div><span className="banner-spark">✦</span></section>
    </main>
  );
}
