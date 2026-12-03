'use client';

// Production sync: app search and favorites belong inside each app's batch directory.

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { learningApps as apps } from '@/data/apps';
import { ArrowUpRight, Bell, BookOpen, GraduationCap, Sparkles, X, SlidersHorizontal } from 'lucide-react';



const MOTION_KEY = 'beat-verse-motion-mode';
type MotionMode = 'smooth' | 'balanced' | 'lite';

export default function HomePage() {
  const [showNotifications, setShowNotifications] = useState(false);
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

  function changeMotionMode(mode: MotionMode) {
    setMotionMode(mode);
    document.documentElement.dataset.motion = mode;
    try { window.localStorage.setItem(MOTION_KEY, mode); } catch { /* setting applies for this visit */ }
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="Beat Verse home">
          <span className="brand-symbol"><BookOpen size={20} strokeWidth={2.2} /></span>
          <span className="brand-name">BEAT <b>VERSE</b><small>YOUR LEARNING UNIVERSE</small></span>
        </a>
        <nav className="top-actions" aria-label="Main navigation">
          <a className="nav-link active" href="#apps">Explore</a>
          <a className="nav-link" href="#about">About</a>
          <button className="icon-button" aria-label="Animation settings" aria-expanded={showMotionSettings} onClick={() => setShowMotionSettings((open) => !open)}><SlidersHorizontal size={17} /></button><button className="icon-button" aria-label="Notifications" aria-expanded={showNotifications} onClick={() => setShowNotifications((open) => !open)}><Bell size={18} /></button>
        </nav>
        {showMotionSettings && <div className="motion-popover"><div className="popover-heading"><strong>Motion settings</strong><button aria-label="Close motion settings" onClick={() => setShowMotionSettings(false)}><X size={15} /></button></div><p>Choose animation intensity.</p><div className="motion-options">{(['smooth', 'balanced', 'lite'] as MotionMode[]).map((mode) => <button key={mode} className={motionMode === mode ? 'motion-option selected' : 'motion-option'} onClick={() => changeMotionMode(mode)}>{mode === 'smooth' ? 'Full Smooth' : mode === 'balanced' ? 'Balanced' : 'Lite'}</button>)}</div><small>System reduced-motion preference is always respected.</small></div>}
        {showNotifications && (
          <div className="notification-popover" role="status">
            <div className="popover-heading"><strong>Notifications</strong><button aria-label="Close notifications" onClick={() => setShowNotifications(false)}><X size={15} /></button></div>
            <p>No new notifications yet.</p>
          </div>
        )}
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> ONE PLACE. MANY POSSIBILITIES.</div>
          <h1>Your next chapter<br /><span>starts here.</span></h1>
          <p>Discover learning apps, courses and study resources—<br className="desktop-break" />all gathered in one learning universe.</p>
          <a className="hero-cta" href="#apps">Explore learning apps <ArrowUpRight size={17} /></a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="book-glow" />
          <div className="hero-book"><div className="book-spine" /><div className="book-cover"><span>BEAT</span><strong>VERSE</strong><small>LEARN • GROW • ACHIEVE</small><div className="cover-lines" /></div></div>
          <span className="floating-note note-top">LEARN <b>✦</b></span><span className="floating-note note-bottom">GROW EVERY DAY</span>
        </div>
      </section>

      <section className="apps-section" id="apps">
        <div className="section-heading"><div><span className="section-kicker">THE DIRECTORY</span><h2>Find your <span>learning space.</span></h2></div></div>
        <div className="app-grid">
          {apps.map((app) => (
            <article className="app-card" key={app.name}>
              <Link className="app-card-link" href={`/apps/${app.slug}`} aria-label={`Open ${app.name}`} />
              <div className={`app-mark ${app.tone}`}>{app.mark}</div>
              <div className="app-info"><h3>{app.name}</h3><span className="app-tag">{app.tag}</span></div>
              <span className="card-arrow" aria-hidden="true"><ArrowUpRight size={18} /></span>
            </article>
          ))}
        </div>
      </section>
      {telegramUrl && <a className="telegram-join-banner" href={telegramUrl} target="_blank" rel="noreferrer"><span className="telegram-join-icon">✈</span><span><strong>Join our Telegram community</strong><small>Get updates and learning announcements.</small></span><ArrowUpRight size={18} /></a>}
      <section className="join-banner" id="about"><div className="join-icon"><GraduationCap size={25} /></div><div><h3>Your learning journey, all in one place.</h3><p>Choose an app and start exploring.</p></div><span className="banner-spark">✦</span></section>
    </main>
  );
}
