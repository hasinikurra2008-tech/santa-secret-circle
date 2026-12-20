import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  LockKeyhole,
  MapPin,
  PlusCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import { ActiveSection, ExchangeGroup } from '../types/exchange';
import { diagnoseMatchingFeasibility } from '../utils/secretSantaEngine';
import { ResilientImage } from './Illustrations';

interface HomeDashboardProps {
  exchange: ExchangeGroup;
  onNavigate: (section: ActiveSection) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_gift_circle_1797528089704.jpg';

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  exchange,
  onNavigate,
}) => {
  const activeParticipants = exchange.participants.filter(
    (p) => p.status === 'active'
  );
  const droppedCount = exchange.participants.length - activeParticipants.length;
  const wishlistsReady = activeParticipants.filter(
    (p) => p.wishlist.length > 0
  ).length;
  const revealedCount = activeParticipants.filter(
    (p) => p.hasViewedMatch
  ).length;

  const diagnostic = diagnoseMatchingFeasibility(
    exchange.participants,
    exchange.restrictions
  );

  const formattedDate = (() => {
    try {
      return new Date(`${exchange.exchangeDate}T12:00:00`).toLocaleDateString(
        'en-US',
        { month: 'long', day: 'numeric', year: 'numeric' }
      );
    } catch {
      return exchange.exchangeDate;
    }
  })();

  return (
    <div className="space-y-7">
      {/* Hero Overview Split */}
      <section className="rounded-2xl bg-white border border-[#0D1B2A]/10 shadow-[0_12px_32px_-16px_rgba(13,27,42,0.14)] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#43505C]">
                <span className="text-[#0B2822] font-semibold">
                  Welcome to Santa&apos;s Secret Circle
                </span>
                <span aria-hidden="true">·</span>
                <span>Hosted by {exchange.organizerName}</span>
                <span aria-hidden="true">·</span>
                <span>{formattedDate}</span>
              </div>

              <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-[#0D1B2A] tracking-tight leading-[1.15] text-balance">
                {exchange.name}
              </h1>

              <p className="mt-3.5 text-[15px] leading-relaxed text-[#43505C] max-w-2xl">
                {exchange.giftTheme
                  ? `Gift theme: ${exchange.giftTheme}.`
                  : 'Organize your gift exchange with pairing rules, personal wishlists, private wax-seal reveals, and safe dropout handling.'}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#43505C]">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-[#C8A253]" />
                  <span>{formattedDate}</span>
                </span>
                {exchange.location && (
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#C8A253]" />
                    <span>{exchange.location}</span>
                  </span>
                )}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {exchange.draw ? (
                <button
                  type="button"
                  onClick={() => onNavigate('reveal')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B2822] px-5 py-3 text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LockKeyhole className="w-4 h-4 text-[#C8A253]" />
                  <span>Open My Secret Santa</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate('draw')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B2822] px-5 py-3 text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4 text-[#C8A253]" />
                  <span>Run Secret Draw</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onNavigate('participants')}
                className="inline-flex items-center gap-2 rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0] px-4 py-3 text-sm font-medium text-[#0D1B2A] hover:bg-[#F1ECE0] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Users className="w-4 h-4 text-[#0B2822]" />
                <span>Manage Participants</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('create')}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-[#43505C] hover:text-[#0D1B2A] hover:bg-[#FAF7F0] transition-colors cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-4 h-4 text-[#C8A253]" />
                <span>New Circle</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-[#0B2822]">
            <ResilientImage
              src={HERO_IMAGE}
              alt="Midnight green and navy wrapped gifts tied with champagne gold ribbons alongside ivory envelopes"
              fallbackTitle={exchange.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4-Column Key Exchange Overview Metrics */}
      <section
        aria-label="Exchange overview metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-5 shadow-xs">
          <p className="text-xs font-medium text-[#6C7884]">Participants</p>
          <p className="mt-2 font-mono-num text-3xl font-semibold text-[#0D1B2A]">
            {activeParticipants.length}
          </p>
          <p className="mt-1.5 text-xs text-[#43505C]">
            {droppedCount > 0
              ? `${droppedCount} dropped out · Safe redraw ready`
              : 'All members active in circle'}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-5 shadow-xs">
          <p className="text-xs font-medium text-[#6C7884]">Gift Budget</p>
          <p className="mt-2 font-mono-num text-3xl font-semibold text-[#0D1B2A]">
            {exchange.currency}
            {exchange.minBudget}–{exchange.currency}
            {exchange.maxBudget}
          </p>
          <p className="mt-1.5 text-xs text-[#43505C]">
            <button
              type="button"
              onClick={() => onNavigate('budget')}
              className="hover:underline text-[#0B2822] font-medium cursor-pointer"
            >
              Adjust budget limits
            </button>
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-5 shadow-xs">
          <p className="text-xs font-medium text-[#6C7884]">Wishlists Added</p>
          <p className="mt-2 font-mono-num text-3xl font-semibold text-[#0D1B2A]">
            {wishlistsReady}/{activeParticipants.length}
          </p>
          <p className="mt-1.5 text-xs text-[#43505C]">
            <button
              type="button"
              onClick={() => onNavigate('wishlist')}
              className="hover:underline text-[#0B2822] font-medium cursor-pointer"
            >
              Update gift preferences
            </button>
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-5 shadow-xs">
          <p className="text-xs font-medium text-[#6C7884]">Draw Status</p>
          <p className="mt-2 font-display text-2xl font-semibold text-[#0D1B2A]">
            {exchange.draw ? 'Assignments Sealed' : 'Pending Draw'}
          </p>
          <p className="mt-1.5 text-xs text-[#43505C]">
            {exchange.draw
              ? `${revealedCount} of ${activeParticipants.length} envelopes opened`
              : `${exchange.restrictions.length} pairing rule(s) active`}
          </p>
        </div>
      </section>

      {/* Two-Column Actionable Status & Workflow Guide */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Matching Readiness Card */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#0D1B2A]/10 p-6 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#0D1B2A]">
                Circle Readiness &amp; Pairing Health
              </h2>
              <p className="mt-1 text-sm text-[#43505C]">
                Live verification of self-draw prevention, one-to-one pairing, and restrictions.
              </p>
            </div>
            {diagnostic.isPossible ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B2822] shrink-0">
                <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                <span>Solvable</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A3412] shrink-0">
                <AlertTriangle className="w-4 h-4 text-[#C2410C]" />
                <span>Needs Attention</span>
              </span>
            )}
          </div>

          <div className="mt-5 pt-5 border-t border-[#0D1B2A]/8 space-y-3">
            <p className="text-sm font-medium text-[#0D1B2A]">
              {diagnostic.summary}
            </p>

            {!diagnostic.isPossible && (
              <div className="rounded-xl bg-[#FFF7ED] border border-[#FDBA74]/60 p-4 space-y-2 text-sm text-[#7C2D12]">
                {diagnostic.reasons.map((reason, idx) => (
                  <p key={idx}>{reason}</p>
                ))}
                <div className="pt-2 border-t border-[#FDBA74]/40">
                  <p className="font-semibold text-xs text-[#9A3412] mb-1">
                    How to fix:
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-xs">
                    {diagnostic.suggestedFixes.map((fix, idx) => (
                      <li key={idx}>{fix}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {diagnostic.isPossible && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('wishlist')}
                  className="flex items-center justify-between rounded-xl border border-[#0D1B2A]/10 bg-[#FAF7F0]/70 px-4 py-3 text-left text-sm font-medium text-[#0D1B2A] hover:border-[#C8A253] transition-colors cursor-pointer"
                >
                  <span>Wishlists</span>
                  <ArrowRight className="w-4 h-4 text-[#C8A253]" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('restrictions')}
                  className="flex items-center justify-between rounded-xl border border-[#0D1B2A]/10 bg-[#FAF7F0]/70 px-4 py-3 text-left text-sm font-medium text-[#0D1B2A] hover:border-[#C8A253] transition-colors cursor-pointer"
                >
                  <span>Restrictions</span>
                  <ArrowRight className="w-4 h-4 text-[#C8A253]" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(exchange.draw ? 'redraw' : 'draw')}
                  className="flex items-center justify-between rounded-xl border border-[#0D1B2A]/10 bg-[#FAF7F0]/70 px-4 py-3 text-left text-sm font-medium text-[#0D1B2A] hover:border-[#C8A253] transition-colors cursor-pointer"
                >
                  <span>{exchange.draw ? 'Safe Redraw' : 'Secret Draw'}</span>
                  <ArrowRight className="w-4 h-4 text-[#C8A253]" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Privacy & Quick Roster Preview */}
        <div className="lg:col-span-5 rounded-2xl bg-[#0D1B2A] text-[#FAF7F0] p-6 shadow-xs flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#C8A253]">
              Privacy-First Guarantee
            </p>
            <h2 className="mt-1.5 font-display text-xl font-semibold text-[#FAF7F0]">
              Zero Global Match Leaks
            </h2>
            <p className="mt-2 text-sm text-[#FAF7F0]/75 leading-relaxed">
              Ordinary participants never see the full list of pairings. Each person opens only their own sealed envelope using their personal 4-digit PIN.
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#FAF7F0]/60">Reveal Lock</p>
              <p className="text-sm font-medium text-[#FAF7F0]">
                {exchange.requirePinForReveal
                  ? '4-Digit PIN Required'
                  : 'One-Tap Envelope Open'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('reveal')}
              className="rounded-xl bg-[#C8A253] px-4 py-2.5 text-sm font-semibold text-[#0D1B2A] hover:bg-[#D5B267] transition-colors cursor-pointer whitespace-nowrap"
            >
              View My Match
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
