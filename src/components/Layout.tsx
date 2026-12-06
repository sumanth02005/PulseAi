import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/', label: 'Overview' },
  { to: '/models', label: 'AI Models' },
  { to: '/github', label: 'GitHub Trends' },
  { to: '/news', label: 'News & Research' },
  { to: '/brief', label: 'Daily Brief' },
  { to: '/observatory', label: 'Agent Observatory' },
  { to: '/about', label: 'About' },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(true);
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  const cls = ({ isActive }: { isActive: boolean }) =>
    `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-violet-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`;
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <a href="#main" className="skip-link bg-violet-600 text-white px-3 py-2 rounded">Skip to content</a>
      <header className="border-b border-slate-800 bg-[#0d1220]/90 lg:border-r lg:border-b-0 lg:sticky lg:top-0 lg:h-screen">
        <div className="flex items-center justify-between px-4 py-3 lg:block lg:px-5 lg:py-6">
          <div>
            <div className="text-xl font-extrabold tracking-tight text-white">Pulse<span className="text-violet-400">AI</span></div>
            <div className="text-[11px] text-slate-400">Built by an AI. Maintained by an AI. All about AI.</div>
          </div>
          <div className="flex gap-2 lg:mt-4">
            <button onClick={() => setDark(!dark)} aria-label="Toggle theme" className="rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs text-slate-300 hover:border-violet-400">{dark ? '☀ Light' : '☾ Dark'}</button>
            <button className="lg:hidden rounded-lg border border-slate-700 px-2.5 py-1.5 text-xs" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
          </div>
        </div>
        <nav aria-label="Primary" className={`${open ? 'block' : 'hidden'} lg:block px-3 pb-4 space-y-1`}>
          {links.map(l => <NavLink key={l.to} to={l.to} end={l.to === '/'} className={cls} onClick={() => setOpen(false)}>{l.label}</NavLink>)}
          <p className="pt-4 px-3 text-[11px] leading-relaxed text-slate-500">Static-first. Last verified snapshot keeps serving even if the agent is offline.</p>
        </nav>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <Outlet />
      </main>
    </div>
  );
}
export const Panel = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <section className={`rounded-2xl border border-slate-800 bg-[#0d1220] p-5 ${className}`}>{children}</section>
);
export const Empty = ({ title, body }: { title: string; body: string }) => (
  <Panel><h3 className="font-semibold text-slate-100">{title}</h3><p className="mt-1 text-sm text-slate-400">{body}</p></Panel>
);
