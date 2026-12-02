/**
 * Sidebar navigation. NavLink knows whether its route is active, which we
 * use to highlight the current page.
 */
import { NavLink } from 'react-router';
import { BriefcaseBusiness, LayoutDashboard, ListChecks, Plus } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/jobs', label: 'Applications', icon: ListChecks, end: true },
  { to: '/jobs/new', label: 'Add Application', icon: Plus, end: true },
];

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
        <BriefcaseBusiness className="size-5" aria-hidden="true" />
      </div>
      <span className="text-lg font-bold tracking-tight text-slate-900">JobTrack</span>
    </div>
  );
}

export default function Sidebar({ onNavigate }) {
  return (
    <div className="flex h-full flex-col gap-8 px-4 py-6">
      <div className="px-2">
        <Logo />
      </div>

      <nav aria-label="Main navigation">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white">
        <p className="text-sm font-semibold">Keep going! 🚀</p>
        <p className="mt-1 text-xs text-indigo-100">
          Every application brings you one step closer to your next role.
        </p>
      </div>
    </div>
  );
}
