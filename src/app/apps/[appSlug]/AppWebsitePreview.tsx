'use client';

import { useEffect, useState } from 'react';

type AppHomeSettings = {
  bannerUrl?: string;
  tagline?: string;
  intro?: string;
  sections?: { id: string; title: string; visible: boolean; order: number }[];
  footerLinks?: { id: string; title: string; url: string; visible: boolean; order: number }[];
  officialLinks?: { id: string; title: string; url: string }[];
};

export default function AppWebsitePreview({ appId, appName }: { appId: string; appName: string }) {
  const [settings, setSettings] = useState<AppHomeSettings>({});
  useEffect(() => {
    try {
      const all = JSON.parse(localStorage.getItem('beat-verse-app-website-settings-v1') || '{}') as Record<string, AppHomeSettings>;
      setSettings(all[appId] || {});
    } catch {
      setSettings({});
    }
  }, [appId]);

  const footerLinks = (settings.footerLinks || [])
    .filter(link => link.visible && link.title.trim() && link.url.trim())
    .sort((a, b) => a.order - b.order);
  const links = (settings.officialLinks || [])
    .filter(link => link.title.trim() && /^https?:\/\//i.test(link.url));
  const visibleSections = (settings.sections || [])
    .filter(section => section.visible && section.title.trim())
    .sort((a, b) => a.order - b.order);

  return (
    <>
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
