'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { LearningApp } from '@/data/apps';

const menuItems = ['About App', 'Contact Us', 'Help & Support', 'Privacy Policy', 'Terms & Conditions'];

export default function AppMenuHeader({ app }: { app: LearningApp }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="topbar app-topbar app-home-header">
      <Link className="app-brand" href="/" aria-label="Back to Beat Verse">
        <span className={`app-brand-mark app-mark ${app.tone}`}>{app.mark}</span>
        <span className="app-brand-name">{app.name}<small>BEAT VERSE APP</small></span>
      </Link>
      <button className="app-menu-trigger" type="button" aria-label={open ? 'Close app menu' : 'Open app menu'} aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
      {open && (
        <>
          <button className="app-menu-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />
          <nav className="app-menu-panel" aria-label={`${app.name} menu`}>
            <div className="app-menu-heading"><strong>{app.name}</strong><button type="button" aria-label="Close menu" onClick={() => setOpen(false)}><X size={17} /></button></div>
            {menuItems.map((item) => (
              <button className="app-menu-item" key={item} type="button" onClick={() => setOpen(false)}>{item}</button>
            ))}
          </nav>
        </>
      )}
    </header>
  );
}
