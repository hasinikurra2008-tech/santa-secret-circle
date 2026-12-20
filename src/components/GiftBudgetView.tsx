import React, { useEffect, useState } from 'react';
import { CheckCircle2, CircleDollarSign, ShieldCheck } from 'lucide-react';
import { CurrencySymbol, ExchangeGroup } from '../types/exchange';

interface GiftBudgetViewProps {
  exchange: ExchangeGroup;
  onUpdateBudgetSettings: (updates: {
    currency: CurrencySymbol;
    minBudget: number;
    maxBudget: number;
    giftTheme: string;
    requirePinForReveal: boolean;
  }) => void;
}

const PRESETS: Array<{ label: string; min: number; max: number }> = [
  { label: 'Token Gift', min: 10, max: 20 },
  { label: 'Classic Circle', min: 20, max: 45 },
  { label: 'Artisan Tier', min: 35, max: 65 },
  { label: 'Generous Exchange', min: 50, max: 100 },
];

export const GiftBudgetView: React.FC<GiftBudgetViewProps> = ({
  exchange,
  onUpdateBudgetSettings,
}) => {
  const [currency, setCurrency] = useState<CurrencySymbol>(exchange.currency);
  const [minBudget, setMinBudget] = useState(String(exchange.minBudget));
  const [maxBudget, setMaxBudget] = useState(String(exchange.maxBudget));
  const [giftTheme, setGiftTheme] = useState(exchange.giftTheme);
  const [requirePinForReveal, setRequirePinForReveal] = useState(
    exchange.requirePinForReveal
  );
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  useEffect(() => {
    setCurrency(exchange.currency);
    setMinBudget(String(exchange.minBudget));
    setMaxBudget(String(exchange.maxBudget));
    setGiftTheme(exchange.giftTheme);
    setRequirePinForReveal(exchange.requirePinForReveal);
    setError(null);
    setSavedMessage(null);
  }, [exchange.id, exchange.currency, exchange.minBudget, exchange.maxBudget, exchange.giftTheme, exchange.requirePinForReveal]);

  const allWishlistPrices = exchange.participants
    .filter((p) => p.status === 'active')
    .flatMap((p) => p.wishlist)
    .filter((item) => typeof item.estimatedPrice === 'number');

  const currentMin = Number(minBudget) || 0;
  const currentMax = Number(maxBudget) || 0;
  const withinBudgetCount = allWishlistPrices.filter(
    (item) =>
      (item.estimatedPrice ?? 0) >= currentMin &&
      (item.estimatedPrice ?? 0) <= currentMax
  ).length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const minVal = Number(minBudget);
    const maxVal = Number(maxBudget);

    if (Number.isNaN(minVal) || minVal < 0) {
      setError('Minimum gift amount must be 0 or greater.');
      return;
    }
    if (Number.isNaN(maxVal) || maxVal <= 0) {
      setError('Maximum gift amount must be greater than 0.');
      return;
    }
    if (maxVal < minVal) {
      setError('Maximum gift amount must be greater than or equal to the minimum.');
      return;
    }

    setError(null);
    onUpdateBudgetSettings({
      currency,
      minBudget: minVal,
      maxBudget: maxVal,
      giftTheme: giftTheme.trim(),
      requirePinForReveal,
    });
    setSavedMessage('Gift budget and exchange guidelines saved.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#0D1B2A]">
          Gift Budget &amp; Guidelines
        </h1>
        <p className="mt-1 text-sm text-[#43505C]">
          Set clear minimum and maximum spending limits so every gift feels fair and thoughtful.
        </p>
      </div>

      {savedMessage && (
        <div
          role="status"
          className="rounded-xl bg-[#ECFDF5] border border-[#15803D]/25 px-4 py-3 text-sm text-[#0B2822] flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>{savedMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSave}
          noValidate
          className="lg:col-span-7 rounded-2xl bg-white border border-[#0D1B2A]/10 p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div>
            <p className="text-xs font-medium text-[#6C7884] mb-2.5">
              Quick Budget Tiers
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setMinBudget(String(preset.min));
                    setMaxBudget(String(preset.max));
                    setSavedMessage(null);
                  }}
                  className="rounded-xl border border-[#0D1B2A]/12 bg-[#FAF7F0]/70 px-3 py-2.5 text-left hover:border-[#C8A253] transition-colors cursor-pointer"
                >
                  <p className="text-xs font-semibold text-[#0D1B2A]">
                    {preset.label}
                  </p>
                  <p className="font-mono-num text-xs text-[#43505C] mt-0.5">
                    {currency}
                    {preset.min}–{currency}
                    {preset.max}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
            >
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="budget-currency"
                className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
              >
                Currency
              </label>
              <select
                id="budget-currency"
                value={currency}
                onChange={(e) => {
                  setCurrency(e.target.value as CurrencySymbol);
                  setSavedMessage(null);
                }}
                className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
              >
                <option value="$">USD ($)</option>
                <option value="€">EUR (€)</option>
                <option value="£">GBP (£)</option>
                <option value="₹">INR (₹)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="budget-min"
                className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
              >
                Minimum Amount *
              </label>
              <input
                id="budget-min"
                type="number"
                min={0}
                value={minBudget}
                onChange={(e) => {
                  setMinBudget(e.target.value);
                  setSavedMessage(null);
                }}
                className="w-full font-mono-num rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="budget-max"
                className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
              >
                Maximum Amount *
              </label>
              <input
                id="budget-max"
                type="number"
                min={1}
                value={maxBudget}
                onChange={(e) => {
                  setMaxBudget(e.target.value);
                  setSavedMessage(null);
                }}
                className="w-full font-mono-num rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="budget-theme"
              className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
            >
              Gift Theme &amp; Etiquette Note
            </label>
            <textarea
              id="budget-theme"
              rows={3}
              value={giftTheme}
              onChange={(e) => {
                setGiftTheme(e.target.value);
                setSavedMessage(null);
              }}
              placeholder="Share optional guidance (e.g., handmade gifts encouraged, include a signed card on exchange night)."
              className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
            />
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-[#0D1B2A]/10 bg-[#FAF7F0]/60 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={requirePinForReveal}
              onChange={(e) => {
                setRequirePinForReveal(e.target.checked);
                setSavedMessage(null);
              }}
              className="mt-0.5 h-4 w-4 rounded accent-[#0B2822]"
            />
            <div>
              <span className="block text-sm font-medium text-[#0D1B2A]">
                Require 4-digit PIN to open My Secret Santa
              </span>
              <span className="block text-xs text-[#43505C] mt-0.5">
                Disable only if every participant is testing on their own private session.
              </span>
            </div>
          </label>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B2822] px-5 py-3 text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] transition-colors cursor-pointer"
          >
            <CircleDollarSign className="w-4 h-4 text-[#C8A253]" />
            <span>Save Budget &amp; Guidelines</span>
          </button>
        </form>

        {/* Budget Summary Card */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-[#0D1B2A] text-[#FAF7F0] p-6">
            <p className="text-xs font-medium text-[#C8A253]">Active Window</p>
            <p className="mt-2 font-mono-num text-4xl font-semibold text-[#FAF7F0]">
              {currency}
              {currentMin} – {currency}
              {currentMax}
            </p>
            <p className="mt-3 text-sm text-[#FAF7F0]/75 leading-relaxed">
              Displayed inside every participant&apos;s private Secret Santa envelope and checked against wishlist price estimates.
            </p>

            <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-xs">
              <span className="text-[#FAF7F0]/65">
                Priced Wishlist Items in Range
              </span>
              <span className="font-mono-num font-semibold text-[#C8A253]">
                {withinBudgetCount} / {allWishlistPrices.length}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0D1B2A]">
              <ShieldCheck className="w-4 h-4 text-[#0B2822]" />
              <span>Why set a minimum?</span>
            </div>
            <p className="mt-2 text-xs text-[#43505C] leading-relaxed">
              A minimum alongside a maximum prevents awkward mismatches in gift effort while keeping the exchange inclusive for students and colleagues.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
