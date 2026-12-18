import type { ReactNode } from 'react';

type SurfaceShellProps = {
  applicationName: string;
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
};

export function SurfaceShell({
  applicationName,
  eyebrow,
  title,
  description,
  children,
}: SurfaceShellProps) {
  return (
    <main className="hop-page">
      <header className="hop-topbar">
        <a className="hop-brand" href="/" aria-label="HOP Donesi početna stranica">
          <span className="hop-brand-mark">H</span>
          <span>HOP CLUB</span>
        </a>
        <span className="hop-app-label">{applicationName}</span>
      </header>
      <section className="hop-hero">
        <div className="hop-hero-copy">
          <p className="hop-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="hop-description">{description}</p>
          {children}
        </div>
        <aside className="hop-status-card">
          <span className="hop-status-dot" />
          <div>
            <strong>Platforma u izgradnji</strong>
            <p>Ovo je početna razvojna verzija interfejsa.</p>
          </div>
        </aside>
      </section>
      <footer className="hop-footer">HOP Donesi · Jedna platforma. Lokalna dostava.</footer>
    </main>
  );
}
