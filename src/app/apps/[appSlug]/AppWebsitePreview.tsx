'use client';

import { useEffect, useState } from 'react';
import { dbRequest } from '@/lib/beatverse-db';

type AppHomeSettings = {
  bannerUrl?: string;
  tagline?: string;
  intro?: string;
  sections?: { id: string; title: string; visible: boolean; order: number }[];
  footerLinks?: { id: string; title: string; url: string; visible: boolean; order: number }[];
  officialLinks?: { id: string; title: string; url: string }[];
};

type AppLinkRow = { opening_link: string | null };

export default function AppWebsitePreview({ appId, appName }: { appId: string; appName: string }) {
  const [settings, setSettings] = useState<AppHomeSettings>({});
  const [externalAppLink, setExternalAppLink] = useState('');

  useEffect(() => {
    try {
      const all = JSON.parse(localStorage.getItem('beat-verse-app-website-settings-v1') || '{}') as Record<string, AppHomeSettings>;
      setSettings(all[appId] || {});
    } catch {
      setSettings({});
    }
  }, [appId]);

  // Futurekul is the only app allowed to show an external app destination.
  // All app cards continue to open their own BEAT VERSE internal home.
  useEffect(() => {
    let active = true;
    setExternalAppLink('');

    if (appId !== 'futurekul') {
      return () => { active = false; };
    }

    if (appId !== 'futurekul') return () => { active = false; };
    dbRequest<AppLinkRow[]>(`beat_verse_apps?select=opening_link&slug=eq.futurekul&active=eq.true`)
      .then(rows => {
        const candidate = rows[0]?.opening_link?.trim() || '';
        if (active && (candidate.startsWith('https://') || candidate.startsWith('http://'))) setExternalAppLink(candidate);
      })
      .catch(() => {
        // Keep the app's own home page usable if Supabase is temporarily unavailable.
      });
    return () => { active = false; };
  }, [appId]);

  const footerLinks = (settings.footerLinks || [])
    .filter(link => link.visible && link.title.trim() && link.url.trim())
    .sort((a, b) => a.order - b.order);
  const links = (settings.officialLinks || [])
    .filter(link => link.title.trim() && (link.url.startsWith('https://') || link.url.startsWith('http://')));
  const visibleSections = (settings.sections || [])
    .filter(section => section.visible && section.title.trim())
    .sort((a, b) => a.order - b.order);

  return (
    <>
      {externalAppLink && (
        <section className="managed-app-official-links">
          <h2>Official App</h2>
          <a className="owner-primary app-external-launch" href={externalAppLink} target="_blank" rel="noopener noreferrer">
            Open {appName} App ↗
          </a>
        </section>
      )}
      {settings.bannerUrl && <div className="managed-app-banner"><img src={settings.bannerUrl} alt={appName} /></div>}
      {(settings.tagline || settings.intro) && (
        <section className="managed-app-intro">
          <span className="section-kicker">{appName.toUpperCase()}</span>
          {settings.tagline && <h1>{settings.tagline}</h1>}
          {settings.intro && <p>{settings.intro}</p>}
        </section>
      )}
      {visibleSections.length > 0 && (
        <section className="managed-app-sections">
          {visibleSections.map(section => <article key={section.id}><h2>{section.title}</h2></article>)}
        </section>
      )}
      {links.length > 0 && (
        <section className="managed-app-official-links">
          <h2>Official Links</h2>
          <div>{links.map(link => <a key={link.id} href={link.url} target="_blank" rel="noreferrer">{link.title}</a>)}</div>
        </section>
      )}
      <footer className="managed-app-footer">
        <strong>{appName}</strong>
        <small>© {new Date().getFullYear()} {appName}. All rights reserved.</small>
        {footerLinks.length > 0 && <nav aria-label={`${appName} footer links`}>{footerLinks.map(link => <a key={link.id} href={link.url}>{link.title}</a>)}</nav>}
      </footer>
    </>
  );
}
