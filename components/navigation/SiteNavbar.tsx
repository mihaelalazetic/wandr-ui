import Link from 'next/link';
import type { ReactNode } from 'react';

type NavItem = {
  href: string;
  label: string;
};

type SiteNavbarProps = {
  navItems?: NavItem[];
  rightSlot?: ReactNode;
  className?: string;
  tone?: 'dark' | 'light';
};

export function SiteNavbar({
  navItems = [],
  rightSlot,
  className = '',
  tone = 'dark',
}: SiteNavbarProps) {
  const navLinkClass =
    tone === 'light'
      ? 'text-text-muted hover:bg-surface-raised hover:text-text-base focus-visible:ring-accent-soft'
      : 'text-white/72 hover:bg-white/10 hover:text-white focus-visible:ring-accent-soft/30';

  return (
    <header
      className={`grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 ${className}`}
    >
      <Link
        href="/"
        className="text-2xl font-bold tracking-tight text-accent-base"
      >
        wandr
      </Link>

      <div className="flex min-w-0 justify-center">
        {navItems.length > 0 ? (
          <nav aria-label="Primary navigation" className="hidden md:block">
            <ul className="flex items-center gap-2">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`rounded-full px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 ${navLinkClass}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>

      <div className="flex min-w-0 items-center justify-end">{rightSlot}</div>
    </header>
  );
}
