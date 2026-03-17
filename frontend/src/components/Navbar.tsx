import { Link, useLocation } from 'react-router-dom';
import { Globe, Map, BookOpen } from 'lucide-react';
import { useStore } from '../store/useStore';
import clsx from 'clsx';

export default function Navbar() {
  const location = useLocation();
  const { plans, reviews } = useStore();

  const visitedCount = new Set(reviews.map(r => r.country_code)).size;
  const plannedCount = new Set(plans.map(p => p.country_code)).size;

  return (
    <nav className="h-16 bg-gray-900/80 backdrop-blur-xl border-b border-white/10 flex items-center justify-between px-6 fixed top-0 left-0 right-0 z-50">
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <Globe className="w-5 h-5 text-blue-400" />
        <span className="font-bold text-lg text-white tracking-tight">여행 지구본</span>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-1">
        <NavItem to="/" icon={<Globe size={15} />} label="지구본" active={location.pathname === '/'} />
        <NavItem to="/plans" icon={<Map size={15} />} label="여행 계획" active={location.pathname === '/plans'} />
        <NavItem to="/reviews" icon={<BookOpen size={15} />} label="여행 후기" active={location.pathname === '/reviews'} />
      </div>

      {/* Legend / Stats */}
      <div className="flex items-center gap-5 text-sm">
        <div className="flex items-center gap-2 text-gray-400">
          <span className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
          <span>방문 <span className="text-white font-semibold">{visitedCount}</span>개국</span>
        </div>
        <div className="flex items-center gap-2 text-gray-400">
          <span className="w-3 h-3 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.6)]" />
          <span>계획 <span className="text-white font-semibold">{plannedCount}</span>개국</span>
        </div>
      </div>
    </nav>
  );
}

function NavItem({ to, icon, label, active }: { to: string; icon: React.ReactNode; label: string; active: boolean }) {
  return (
    <Link
      to={to}
      className={clsx(
        'flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all',
        active
          ? 'bg-white/10 text-white'
          : 'text-gray-400 hover:text-white hover:bg-white/5'
      )}
    >
      {icon}
      {label}
    </Link>
  );
}
