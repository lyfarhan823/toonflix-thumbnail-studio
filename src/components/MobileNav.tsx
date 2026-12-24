import {
  Search,
  LayoutTemplate,
  SlidersHorizontal,
  Send,
  LayoutDashboard,
} from 'lucide-react';
import type { NavSection } from '../types/studio';

const MOBILE_TABS: Array<{ id: NavSection; label: string; icon: typeof Search }> = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'editor', label: 'Editor', icon: SlidersHorizontal },
  { id: 'telegram', label: 'Telegram', icon: Send },
];

export function MobileNav({
  active,
  onSelect,
}: {
  active: NavSection;
  onSelect: (s: NavSection) => void;
}) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-white/[0.08] bg-studio-950/95 px-1 py-1.5 backdrop-blur-xl lg:hidden">
      {MOBILE_TABS.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        return (
          <button
            key={id}
            onClick={() => onSelect(id)}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition ${
              isActive ? 'text-cyan-300' : 'text-slate-500'
            }`}
          >
            <Icon className={`h-5 w-5 ${isActive ? 'text-cyan-400' : ''}`} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
