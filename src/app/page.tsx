'use client';

// Beat Verse Home — Study Bee-inspired app directory with logo-first cards.

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { learningApps as fallbackApps } from '@/data/apps';
import { dbRequest } from '@/lib/beatverse-db';
import { Bell, BookOpen, Sparkles, X, SlidersHorizontal, ShieldCheck, GraduationCap, Atom, Target, Brain, Trophy, Landmark, FlaskConical, BookMarked, LibraryBig, Bug, BadgeCheck, BriefcaseBusiness, FileText, Mountain, Building2, Send, ArrowRight, Heart } from 'lucide-react';

const MOTION_KEY = 'beat-verse-motion-mode';
const MAIN_SETTINGS_KEY = 'beat-verse-main-website-settings-v1';
const AUTO_NOTIFICATION_COUNT_KEY = 'beat-verse-notification-auto-count-v1';
type MainNotification = { id:string; title:string; body:string; active:boolean; created_at?:string; published_at?:string; likes?:number; likes_count?:number };
type MainPreviewSettings = { siteName?: string; tagline?: string; theme?: 'light'|'dark'|'system'; telegramUrl?: string; limitedOfferUrl?: string; heroVisible?: boolean; heroTitle?: string; heroDescription?: string; heroBannerUrl?: string; aboutVisible?: boolean; aboutTitle?: string; aboutDescription?: string; appOrder?: string[]; appVisibility?:Record<string,boolean>; appCardMarks?:Record<string,string>; notifications?: MainNotification[] };
type MotionMode = 'smooth' | 'balanced' | 'lite';


function BuiltInAppLogo({ slug, mark }: { slug: string; mark: string }) {
  const iconMap: Record<string, typeof GraduationCap> = {
    selectionway: Target, 'physics-wallah': Atom, 'mission-jeet': Trophy,
    'next-topper': GraduationCap, 'bee-books': BookMarked, 'master-sahab': LibraryBig,
    unc: Landmark, futurekul: Brain, 'exam-junction': BookOpen,
    's-and-f': FlaskConical, 'yes-officer': BadgeCheck, 'unc-offline': Building2,
    'rojgar-with-ankit': BriefcaseBusiness, 'selection-bee': FileText,
    'vibrant-academy': Mountain, 'sachin-academy': GraduationCap,
  };
  const Icon = iconMap[slug] || GraduationCap;
  return <span className={`studybee-built-in-logo logo-${slug}`} aria-hidden="true">
    <span className="built-in-logo-glow" />
    <Icon className="built-in-logo-icon" size={43} strokeWidth={1.8} />
    <span className="built-in-logo-mark">{mark}</span>
    <span className="built-in-logo-spark">✦</span>
  </span>;
}

export default function HomePage() {
  const [showMotionSettings, setShowMotionSettings] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showLimitedOffer, setShowLimitedOffer] = useState(false);
  const [motionMode, setMotionMode] = useState<MotionMode>('balanced');
  const [mainSettings, setMainSettings] = useState<MainPreviewSettings>({});
  const [tappedNotificationIds, setTappedNotificationIds] = useState<string[]>([]);
  const [automaticLikeCounts, setAutomaticLikeCounts] = useState<Record<string, number>>({});
  const countedNotificationIds = useRef<Set<string>>(new Set());
  const telegramUrl = mainSettings.telegramUrl;
  // App directory is a static source asset. Visitors never fetch app cards from Supabase.
  const visibleApps = fallbackApps.filter(app => mainSettings.appVisibility?.[app.slug] !== false);
  const visibleNotifications = (mainSettings.notifications || []).filter(item => item.active);
  const offerNotifications = visibleNotifications.filter(item => /offer|limited|discount|admission/i.test(`${item.title} ${item.body}`));
  const displayNotifications: MainNotification[] = [...visibleNotifications, { id: 'study-check-in', title: 'A little check-in', body: 'Kaisa hai mere bachcha? Padhai achhi chal rahi hai na, baby? 💋🤭', active: true }];
  const formatNotificationDate = (item: MainNotification) => {
    if (item.id === 'study-check-in') return '16 SEP, 05:11PM';
    const value = item.published_at || item.created_at;
    if (!value) return 'Date unavailable';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Date unavailable';
    return new Intl.DateTimeFormat('en-IN', { day:'2-digit', month:'short', hour:'2-digit', minute:'2-digit', hour12:true }).format(date);
  };

  const notificationIdsKey = displayNotifications.map(item => item.id).join('|');

  useEffect(() => {
    if (!notificationIdsKey) return;
    const ids = notificationIdsKey.split('|').filter(Boolean);
    try {
      const saved = window.localStorage.getItem(AUTO_NOTIFICATION_COUNT_KEY);
      const counts: Record<string, number> = saved ? JSON.parse(saved) as Record<string, number> : {};
      let changed = false;
      for (const id of ids) {
        if (countedNotificationIds.current.has(id)) continue;
        counts[id] = Math.max(0, Number(counts[id]) || 0) + 1;
        countedNotificationIds.current.add(id);
        changed = true;
      }
      setAutomaticLikeCounts(counts);
      if (changed) window.localStorage.setItem(AUTO_NOTIFICATION_COUNT_KEY, JSON.stringify(counts));
    } catch {
      setAutomaticLikeCounts(current => {
        const next = { ...current };
        for (const id of ids) {
          if (countedNotificationIds.current.has(id)) continue;
          next[id] = (next[id] || 0) + 1;
          countedNotificationIds.current.add(id);
        }
        return next;
      });
    }
  }, [notificationIdsKey]);

  function tapLikeIcon(id: string) {
    setTappedNotificationIds(current => current.includes(id)
      ? current.filter(itemId => itemId !== id)
      : [...current, id]);
  }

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
          <span className="brand-symbol beatverse-bee-logo"><LibraryBig size={23} strokeWidth={2.1} /></span>
          <span className="brand-name">{mainSettings.siteName || 'BEAT VERSE'}<small>{mainSettings.tagline || 'YOUR LEARNING UNIVERSE'}</small></span>
        </a>
        <nav className="top-actions" aria-label="Main navigation">
          <a className="nav-link" href="#about">About</a>
          <button className="icon-button" aria-label="Animation settings" aria-expanded={showMotionSettings} onClick={() => setShowMotionSettings((open) => !open)}><SlidersHorizontal size={17} /></button>
          <button className="notification-bell-button" type="button" aria-label="Open notifications" aria-expanded={showNotifications} onClick={() => setShowNotifications(open => !open)}><Bell className="notification-bell-icon" size={19} strokeWidth={2.1} /><span className="notification-count" aria-hidden="true">{displayNotifications.length}</span></button>
        </nav>
        {showMotionSettings && <div className="motion-popover"><div className="popover-heading"><strong>Motion settings</strong><button aria-label="Close motion settings" onClick={() => setShowMotionSettings(false)}><X size={15} /></button></div><p>Choose animation intensity.</p><div className="motion-options">{(['smooth', 'balanced', 'lite'] as MotionMode[]).map((mode) => <button key={mode} className={motionMode === mode ? 'motion-option selected' : 'motion-option'} onClick={() => changeMotionMode(mode)}>{mode === 'smooth' ? 'Full Smooth' : mode === 'balanced' ? 'Balanced' : 'Lite'}</button>)}</div><small>System reduced-motion preference is always respected.</small></div>}
        {showNotifications && <section className="studybee-notification-panel" aria-label="Beat Verse updates">
          <div className="studybee-notification-heading">
            <span className="studybee-notification-brand"><span className="studybee-notification-logo"><BookOpen size={17} /></span><strong>Beat Verse Updates</strong></span>
            <button type="button" aria-label="Close notifications" onClick={() => setShowNotifications(false)}><X size={19} /></button>
          </div>
          <div className="studybee-notification-list">
            {displayNotifications.map((item, index) => <article className="studybee-notification-card" key={item.id}>
              <div className="studybee-notification-meta"><span className="studybee-notification-avatar" aria-hidden="true"><LibraryBig size={17} strokeWidth={2} /></span><span><strong>BEAT VERSE ADMIN</strong><small>{formatNotificationDate(item)}</small></span></div>
              {item.id !== 'study-check-in' && <h3>{item.title}</h3>}<p>{item.id === 'study-check-in' ? <><strong className="study-check-in-emphasis">Kaisa hai mere bachcha</strong><br />Padhai achhi chal rahi hai na, baby 💋🤭</> : item.body}</p>
              <div className="studybee-notification-likes"><button type="button" className={`studybee-like-button${tappedNotificationIds.includes(item.id) ? ' is-liked' : ''}`} onClick={() => tapLikeIcon(item.id)} aria-label={tappedNotificationIds.includes(item.id) ? 'Heart highlighted' : 'Highlight heart'} aria-pressed={tappedNotificationIds.includes(item.id)}><Heart size={27} strokeWidth={2.1} fill={tappedNotificationIds.includes(item.id) ? 'currentColor' : 'none'} /></button><strong>{(automaticLikeCounts[item.id] ?? (item.likes_count ?? item.likes ?? 0)).toLocaleString('en-IN')}</strong><span>Likes</span></div>
            </article>)}
          </div>
        </section>}
      </header>

      <a className="studybee-chill-zone" href="#chill-zone" onClick={(event) => event.preventDefault()} aria-label="Chill Zone link will be added soon">
        <span className="chill-zone-spark" aria-hidden="true">✦</span>
        <span>Chill Zone</span>
        <span className="chill-zone-arrow" aria-hidden="true">↗</span>
      </a>

      {mainSettings.heroVisible !== false && <section className="hero studybee-hero" id="home" style={mainSettings.heroBannerUrl?{backgroundImage:`linear-gradient(90deg,rgba(8,8,8,.88),rgba(8,8,8,.45)),url(${mainSettings.heroBannerUrl})`,backgroundSize:'cover',backgroundPosition:'center'}:undefined}>
        <div className="studybee-hero-inner">
          <div className="hero-logo-wrap" aria-label="Beat Verse logo">
            <span className="hero-logo-book beatverse-hero-bee"><LibraryBig size={48} strokeWidth={1.7} /></span>
            <div className="hero-logo-wordmark">{mainSettings.siteName || 'BEAT VERSE'}</div>
            <span className="hero-logo-tagline">{mainSettings.tagline || 'YOUR LEARNING UNIVERSE'}</span>
          </div>
          <div className="eyebrow studybee-welcome"><Sparkles size={13} /> WELCOME TO {mainSettings.siteName || 'BEAT VERSE'}</div>
          <h1>{mainSettings.heroTitle || 'Welcome to Beat Verse'}</h1>
          <p>{mainSettings.heroDescription || 'One place. Many possibilities. Learn, grow and achieve—at your own pace.'}</p>
        </div>
      </section>}

      <button className="studybee-limited-offer" type="button" onClick={() => setShowLimitedOffer(true)}
        style={{display:'flex',alignItems:'center',justifyContent:'center',gap:12,width:'max-content',maxWidth:'calc(100% - 32px)',minWidth:220,minHeight:58,margin:'25px auto 28px',padding:'13px 30px',border:'1.5px solid #d99b18',borderRadius:999,background:'linear-gradient(110deg,rgba(41,29,10,.96),rgba(27,21,12,.96))',color:'#f5c94e',fontSize:'clamp(16px,3vw,18px)',fontWeight:700,letterSpacing:'.1px',boxShadow:'0 0 18px rgba(224,159,25,.18),inset 0 1px 0 rgba(255,255,255,.06)',cursor:'pointer'}}>
        <span aria-hidden="true" style={{fontSize:21,lineHeight:1}}>🔥</span> Limited Offer
      </button>

      <a className="telegram-join-banner studybee-telegram-card" href={telegramUrl || '#telegram'} onClick={!telegramUrl ? (event) => event.preventDefault() : undefined} target={telegramUrl ? '_blank' : undefined} rel={telegramUrl ? 'noopener noreferrer' : undefined} aria-label="Join our Telegram community" aria-disabled={!telegramUrl}>
        <span className="telegram-join-icon studybee-telegram-icon"><Send size={25} strokeWidth={1.8} /></span>
        <span className="studybee-telegram-copy"><strong>Join Our Telegram</strong><small><i aria-hidden="true" />86,148 JOINED</small></span>
        <span className="studybee-telegram-arrow"><ArrowRight size={23} /></span>
      </a>

      <section className="apps-section studybee-apps" id="apps">
        <div className="section-heading"><div><span className="section-kicker">LEARNING DIRECTORY</span><h2>Explore <span>your apps.</span></h2></div></div>
        <div className="app-grid studybee-logo-grid">
          {visibleApps.map((app) => (
            <article className="app-card studybee-app-card studybee-logo-card" key={app.name}>
              <Link className="app-card-link" href={`/apps/${app.slug}`} aria-label={`Open ${app.name}`} />
              <div className="studybee-logo-frame">
                <BuiltInAppLogo slug={app.slug} mark={mainSettings.appCardMarks?.[app.slug] || app.mark} />

              </div>
              <div className="studybee-logo-card-title"><h3>{app.name}</h3></div>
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
      {showLimitedOffer && <div role="presentation" onClick={() => setShowLimitedOffer(false)} style={{position:'fixed',inset:0,zIndex:3000,display:'grid',placeItems:'center',padding:18,background:'rgba(0,0,0,.78)',backdropFilter:'blur(7px)'}}>
        <section role="dialog" aria-modal="true" aria-labelledby="limited-offer-title" onClick={event => event.stopPropagation()} style={{position:'relative',width:'min(100%,460px)',maxHeight:'min(78dvh,620px)',overflowY:'auto',padding:'34px 24px 26px',border:'1px solid rgba(217,183,107,.42)',borderRadius:22,background:'radial-gradient(ellipse at top,#302515,#151411 70%)',boxShadow:'0 24px 80px rgba(0,0,0,.55)',color:'#f3ead8',textAlign:'center'}}>
          <button type="button" aria-label="Close Limited Offer" onClick={() => setShowLimitedOffer(false)} style={{position:'absolute',right:14,top:14,width:34,height:34,display:'grid',placeItems:'center',border:'1px solid rgba(255,255,255,.15)',borderRadius:'50%',background:'rgba(255,255,255,.06)',color:'#e8dfcf'}}><X size={18}/></button>
          <span aria-hidden="true" style={{display:'grid',placeItems:'center',width:58,height:58,margin:'0 auto 14px',border:'1px solid rgba(217,183,107,.4)',borderRadius:'50%',background:'rgba(217,183,107,.12)',fontSize:27}}>🔥</span>
          <span style={{display:'block',color:'#d9b76b',fontSize:10,fontWeight:800,letterSpacing:2}}>BEAT VERSE SPECIAL</span>
          <h2 id="limited-offer-title" style={{margin:'10px 0 18px',fontFamily:'Georgia,serif',fontSize:30,color:'#f5e8c8'}}>Limited Offer</h2>
          {offerNotifications.length ? offerNotifications.map(item => <article key={item.id} style={{margin:'10px 0',padding:14,border:'1px solid rgba(217,183,107,.25)',borderRadius:12,background:'rgba(255,255,255,.04)',textAlign:'left'}}>
            <strong style={{color:'#f1d58e',fontSize:14}}>{item.title}</strong><p style={{margin:'7px 0 0',color:'#c5bcad',fontSize:13,lineHeight:1.7,whiteSpace:'pre-wrap'}}>{item.body}</p>
          </article>) : <p style={{margin:0,color:'#aaa397',fontSize:13,lineHeight:1.8}}>There are no active offers right now. Please check back soon.</p>}
        </section>
      </div>}

    </main>
  );
}