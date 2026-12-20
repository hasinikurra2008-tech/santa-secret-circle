import React from 'react';
import {
  Ban,
  CheckCircle2,
  CircleDollarSign,
  Gift,
  HeartHandshake,
  Home,
  LockKeyhole,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { ActiveSection, ExchangeGroup } from '../types/exchange';
import { CircleCrestLogo } from './Illustrations';
import { SnowfallOverlay } from './SnowfallOverlay';

interface SidebarProps {
  activeSection: ActiveSection;
  onSelectSection: (section: ActiveSection) => void;
  exchanges: ExchangeGroup[];
  activeExchange: ExchangeGroup;
  onSelectExchange: (id: string) => void;
  snowEnabled: boolean;
  onToggleSnow: () => void;
  onResetSamples: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: ActiveSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  meta?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  exchanges,
  activeExchange,
  onSelectExchange,
  snowEnabled,
  onToggleSnow,
  onResetSamples,
  mobileOpen,
  onCloseMobile,
}) => {
  const activeCount = activeExchange.participants.filter(
    (p) => p.status === 'active'
  ).length;
  const wishlistCount = activeExchange.participants.filter(
    (p) => p.status === 'active' && p.wishlist.length > 0
  ).length;

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Home Dashboard', icon: Home },
    { id: 'create', label: 'Create Exchange', icon: PlusCircle },
    {
      id: 'participants',
      label: 'Participants',
      icon: Users,
      meta: String(activeCount),
    },
    {
      id: 'budget',
      label: 'Gift Budget',
      icon: CircleDollarSign,
      meta: `${activeExchange.currency}${activeExchange.minBudget}–${activeExchange.maxBudget}`,
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      icon: Gift,
      meta: `${wishlistCount}/${activeCount}`,
    },
    {
      id: 'restrictions',
      label: 'Restrictions',
      icon: Ban,
      meta: String(activeExchange.restrictions.length),
    },
    {
      id: 'draw',
      label: 'Secret Draw',
      icon: Sparkles,
      meta: activeExchange.draw ? 'Drawn' : 'Ready',
    },
    {
      id: 'reveal',
      label: 'My Secret Santa',
      icon: LockKeyhole,
    },
    {
      id: 'redraw',
      label: 'Redraw & Dropouts',
      icon: RefreshCw,
    },
  ];

  const handleNav = (id: ActiveSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <aside className="relative flex h-full w-[272px] flex-col bg-gradient-to-b from-[#0B2822] via-[#09211D] to-[#0D1B2A] text-[#FAF7F0] border-r border-[#C8A253]/20 select-none overflow-hidden">
      <SnowfallOverlay enabled={snowEnabled} variant="sidebar" />

      {/* Brand Header */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-6 pb-5 border-b border-[#FAF7F0]/10">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A253] rounded-lg"
        >
          <CircleCrestLogo className="w-10 h-10 shrink-0" />
          <div className="min-w-0">
            <p className="font-display text-[17px] font-semibold leading-tight tracking-tight text-[#FAF7F0]">
              Santa&apos;s Secret Circle
            </p>
            <p className="text-[11px] text-[#C8A253] mt-0.5 tracking-wide">
              Private Gift Exchange
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-[#FAF7F0]/70 hover:text-[#FAF7F0] hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Active Exchange Switcher */}
      <div className="relative z-10 px-4 pt-4 pb-3 border-b border-[#FAF7F0]/10">
        <label
          htmlFor="sidebar-exchange-select"
          className="block text-[11px] font-medium text-[#FAF7F0]/60 mb-1.5 px-1"
        >
          Active Circle
        </label>
        <select
          id="sidebar-exchange-select"
          value={activeExchange.id}
          onChange={(e) => onSelectExchange(e.target.value)}
          className="w-full rounded-xl bg-[#071A16]/90 border border-[#C8A253]/30 px-3 py-2.5 text-sm font-medium text-[#FAF7F0] focus:outline-none focus:border-[#C8A253] transition-colors cursor-pointer"
        >
          {exchanges.map((ex) => (
            <option key={ex.id} value={ex.id} className="bg-[#0D1B2A] text-[#FAF7F0]">
              {ex.name}
            </option>
          ))}
        </select>
        <div className="mt-2 px-1 flex items-center justify-between text-xs text-[#FAF7F0]/65">
          <span className="truncate">{activeExchange.exchangeDate}</span>
          <span className="font-mono-num shrink-0 text-[#C8A253]">
            {activeExchange.draw ? 'Sealed' : 'Planning'}
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Primary sections"
        className="relative z-10 flex-1 overflow-y-auto px-3 py-4 space-y-1"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8A253] ${
                isActive
                  ? 'bg-[#C8A253] text-[#0D1B2A] shadow-sm font-semibold'
                  : 'text-[#FAF7F0]/80 hover:bg-white/[0.07] hover:text-[#FAF7F0]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#0D1B2A]' : 'text-[#C8A253]/85'
                  }`}
                />
                <span className="truncate whitespace-nowrap">{item.label}</span>
              </span>
              {item.meta && (
                <span
                  className={`font-mono-num text-[11px] shrink-0 ${
                    isActive ? 'text-[#0D1B2A]/80' : 'text-[#FAF7F0]/55'
                  }`}
                >
                  {item.meta}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Privacy & Utilities Footer */}
      <div className="relative z-10 px-4 py-4 border-t border-[#FAF7F0]/10 space-y-2.5 bg-[#07161B]/60">
        <div className="flex items-center gap-2 text-xs text-[#FAF7F0]/70 px-1">
          <ShieldCheck className="w-4 h-4 text-[#C8A253] shrink-0" />
          <span className="truncate">Matches stay private per person</span>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onToggleSnow}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-[#FAF7F0]/15 px-2.5 py-2 text-xs font-medium text-[#FAF7F0]/80 hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            {snowEnabled ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C8A253]" />
            ) : (
              <HeartHandshake className="w-3.5 h-3.5 text-[#FAF7F0]/50" />
            )}
            <span>Snow {snowEnabled ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={onResetSamples}
            title="Restore sample hackathon circle"
            className="flex items-center justify-center gap-1.5 rounded-lg border border-[#FAF7F0]/15 px-2.5 py-2 text-xs font-medium text-[#FAF7F0]/80 hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C8A253]" />
            <span>Sample Data</span>
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <div className="hidden lg:block shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </div>

      {/* Mobile Drawer Backdrop + Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0D1B2A]/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
