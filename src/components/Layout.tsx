import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LayoutDashboard, Boxes, GitFork, Newspaper, ScrollText, Radar, Info, Sun, Moon, Menu, X, Activity } from 'lucide-react';

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/models', label: 'AI Models', icon: Boxes },
  { to: '/github', label: 'GitHub Trends', icon: GitFork },
  { to: '/news', label: 'News & Research', icon: Newspaper },
  { to: '/brief', label: 'Daily Brief', icon: ScrollText },
  { to: '/observatory', label: 'Observatory', icon: Radar },
  { to: '/about', label: 'About', icon: Info },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(true);
  const loc = useLocation();
  const reduce = useReducedMotion();
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [loc.pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const nav = (
    <nav aria-label="Primary" className="space-y-1">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) =>
          `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
            isActive
              ? 'border border-accent/30 bg-accent/10 text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]'
              : 'border border-transparent text-muted hover:bg-panel2/70 hover:text-fg'}`}
        >
          {({ isActive }) => (<><Icon size={17} className={isActive ? 'text-accent' : 'text-faint group-hover:text-muted'} aria-hidden />{label}</>)}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen">
      <div className="aurora" aria-hidden /><div className="noise" aria-hidden />
      <a href="#main" className="skip-link rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-white">Skip to content</a>

      <header className="fixed inset-x-0 top-0 z-40 border-b border-line/70 bg-ink/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-shell items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <NavLink to="/" className="flex items-center gap-2.5">
            <span className="relative grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-accent to-accent2 shadow-lg shadow-accent/25">
              <Activity size={17} className="text-white" aria-hidden />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-fg">Pulse<span className="text-accent">AI</span></span>
          </NavLink>
          <div className="hidden items-center gap-1.5 lg:flex">
            {links.slice(0, 5).map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${isActive ? 'bg-panel2 text-fg' : 'text-muted hover:text-fg'}`}>{label}</NavLink>
            ))}
            <NavLink to="/observatory" className={({ isActive }) => `rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${isActive ? 'bg-panel2 text-fg' : 'text-muted hover:text-fg'}`}>Observatory</NavLink>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-panel/60 text-muted transition hover:border-accent/50 hover:text-fg">
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}
              className="grid h-9 w-9 place-items-center rounded-xl border border-line bg-panel/60 text-muted lg:hidden">
              {open ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-30 lg:hidden" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div className="absolute inset-x-3 top-[4.5rem] rounded-2xl border border-line bg-panel p-3 shadow-2xl" role="dialog" aria-label="Navigation menu"
              initial={reduce ? false : { y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} transition={{ duration: .2 }}>
              {nav}
              <p className="faint px-3 pb-2 pt-3 text-[11px] leading-relaxed">Static-first. The last verified snapshot keeps serving even if the agent is offline.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main id="main" className="mx-auto w-full max-w-shell px-4 pb-20 pt-24 sm:px-6 lg:px-8 lg:pt-28">
        <AnimatePresence mode="wait">
          <motion.div key={loc.pathname} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: .28, ease: [0.22, 1, 0.36, 1] }}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="border-t border-line/60">
        <div className="mx-auto flex max-w-shell flex-col gap-2 px-4 py-6 text-xs text-faint sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>Pulse AI — built by an AI, maintained by an AI. All about AI.</p>
          <p className="font-mono">Static-first · verified snapshots · no fabricated metrics</p>
        </div>
      </footer>
    </div>
  );
}
