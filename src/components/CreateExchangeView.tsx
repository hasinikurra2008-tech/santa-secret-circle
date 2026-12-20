import React, { useState } from 'react';
import { CheckCircle2, PlusCircle, Sparkles, Trash2 } from 'lucide-react';
import { CurrencySymbol, ExchangeGroup, Participant } from '../types/exchange';
import { generateId, generatePin } from '../utils/storage';
import { ResilientImage } from './Illustrations';

interface CreateExchangeViewProps {
  exchanges: ExchangeGroup[];
  activeExchangeId: string;
  onCreateExchange: (newExchange: ExchangeGroup) => void;
  onDeleteExchange: (exchangeId: string) => void;
  onSelectExchange: (exchangeId: string) => void;
}

const ORNAMENT_IMG = '/src/assets/images/empty_circle_ornament_1797528089535.jpg';

export const CreateExchangeView: React.FC<CreateExchangeViewProps> = ({
  exchanges,
  activeExchangeId,
  onCreateExchange,
  onDeleteExchange,
  onSelectExchange,
}) => {
  const [name, setName] = useState('');
  const [organizerName, setOrganizerName] = useState('');
  const [exchangeDate, setExchangeDate] = useState('2026-12-24');
  const [location, setLocation] = useState('');
  const [currency, setCurrency] = useState<CurrencySymbol>('$');
  const [minBudget, setMinBudget] = useState('20');
  const [maxBudget, setMaxBudget] = useState('45');
  const [giftTheme, setGiftTheme] = useState('');
  const [requirePinForReveal, setRequirePinForReveal] = useState(true);
  const [starterNames, setStarterNames] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [createdBanner, setCreatedBanner] = useState<string | null>(null);

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 3) {
      nextErrors.name = 'Enter an exchange name (at least 3 characters).';
    }
    if (!organizerName.trim()) {
      nextErrors.organizerName = 'Enter the organizer’s name.';
    }
    if (!exchangeDate) {
      nextErrors.exchangeDate = 'Select an exchange date.';
    }

    const minVal = Number(minBudget);
    const maxVal = Number(maxBudget);
    if (Number.isNaN(minVal) || minVal < 0) {
      nextErrors.minBudget = 'Minimum budget must be 0 or higher.';
    }
    if (Number.isNaN(maxVal) || maxVal <= 0) {
      nextErrors.maxBudget = 'Maximum budget must be greater than 0.';
    } else if (!Number.isNaN(minVal) && maxVal < minVal) {
      nextErrors.maxBudget = 'Maximum budget cannot be lower than minimum budget.';
    }

    if (starterNames.trim()) {
      const parsed = starterNames
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      const lowerSet = new Set<string>();
      for (const pName of parsed) {
        const lower = pName.toLowerCase();
        if (lowerSet.has(lower)) {
          nextErrors.starterNames = `Duplicate participant name found: "${pName}".`;
          break;
        }
        lowerSet.add(lower);
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const parsedNames = starterNames
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const initialParticipants: Participant[] = parsedNames.map((pName) => ({
      id: generateId('p'),
      name: pName,
      email: '',
      roleNote:
        pName.toLowerCase() === organizerName.trim().toLowerCase()
          ? 'Organizer'
          : 'Participant',
      pin: generatePin(),
      status: 'active',
      wishlist: [],
      avoidNotes: '',
      hasViewedMatch: false,
    }));

    const newExchange: ExchangeGroup = {
      id: generateId('ex'),
      name: name.trim(),
      organizerName: organizerName.trim(),
      exchangeDate,
      location: location.trim() || 'To be announced',
      currency,
      minBudget: Number(minBudget),
      maxBudget: Number(maxBudget),
      giftTheme: giftTheme.trim(),
      requirePinForReveal,
      createdAt: new Date().toISOString(),
      participants: initialParticipants,
      restrictions: [],
      draw: null,
    };

    onCreateExchange(newExchange);
    setCreatedBanner(
      `"${newExchange.name}" created with ${initialParticipants.length} participant(s).`
    );
    setName('');
    setOrganizerName('');
    setLocation('');
    setGiftTheme('');
    setStarterNames('');
    setErrors({});
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#0D1B2A]">
            Create New Exchange
          </h1>
          <p className="mt-1 text-sm text-[#43505C]">
            Launch a fresh gift circle with custom budget limits, reveal security, and an optional starter roster.
          </p>
        </div>
      </div>

      {createdBanner && (
        <div
          role="status"
          className="rounded-xl bg-[#ECFDF5] border border-[#15803D]/25 px-4 py-3 text-sm text-[#0B2822] flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>{createdBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-8 rounded-2xl bg-white border border-[#0D1B2A]/10 p-6 sm:p-8 shadow-xs space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="ex-name"
                className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
              >
                Exchange Name *
              </label>
              <input
                id="ex-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Robotics Lab Winter Exchange"
                className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] placeholder:text-[#6C7884] focus:outline-none focus:border-[#0B2822] focus:bg-white"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-[#B91C1C]">{errors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="ex-organizer"
                className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
              >
                Organizer Name *
              </label>
              <input
                id="ex-organizer"
                type="text"
                value={organizerName}
                onChange={(e) => setOrganizerName(e.target.value)}
                placeholder="e.g., Jordan Lee"
                className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] placeholder:text-[#6C7884] focus:outline-none focus:border-[#0B2822] focus:bg-white"
              />
              {errors.organizerName && (
                <p className="mt-1 text-xs text-[#B91C1C]">
                  {errors.organizerName}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="ex-date"
                className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
              >
                Exchange Date *
              </label>
              <input
                id="ex-date"
                type="date"
                value={exchangeDate}
                onChange={(e) => setExchangeDate(e.target.value)}
                className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
              />
              {errors.exchangeDate && (
                <p className="mt-1 text-xs text-[#B91C1C]">
                  {errors.exchangeDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="ex-location"
                className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
              >
                Venue or Format
              </label>
              <input
                id="ex-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Student Union Lounge · 6:30 PM"
                className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] placeholder:text-[#6C7884] focus:outline-none focus:border-[#0B2822] focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label
                htmlFor="ex-currency"
                className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
              >
                Currency
              </label>
              <select
                id="ex-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencySymbol)}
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
                htmlFor="ex-min-budget"
                className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
              >
                Minimum Budget *
              </label>
              <input
                id="ex-min-budget"
                type="number"
                min={0}
                value={minBudget}
                onChange={(e) => setMinBudget(e.target.value)}
                className="w-full font-mono-num rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
              />
              {errors.minBudget && (
                <p className="mt-1 text-xs text-[#B91C1C]">
                  {errors.minBudget}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="ex-max-budget"
                className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
              >
                Maximum Budget *
              </label>
              <input
                id="ex-max-budget"
                type="number"
                min={1}
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                className="w-full font-mono-num rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
              />
              {errors.maxBudget && (
                <p className="mt-1 text-xs text-[#B91C1C]">
                  {errors.maxBudget}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="ex-theme"
              className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
            >
              Gift Theme &amp; Guidelines
            </label>
            <input
              id="ex-theme"
              type="text"
              value={giftTheme}
              onChange={(e) => setGiftTheme(e.target.value)}
              placeholder="e.g., Cozy winter reads, handmade crafts, or desk essentials"
              className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] placeholder:text-[#6C7884] focus:outline-none focus:border-[#0B2822] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="ex-starter-names"
              className="block text-sm font-medium text-[#0D1B2A] mb-1.5"
            >
              Initial Participants (Optional, comma or line separated)
            </label>
            <textarea
              id="ex-starter-names"
              rows={3}
              value={starterNames}
              onChange={(e) => setStarterNames(e.target.value)}
              placeholder="Alex Morgan, Priya Nair, Sam Chen, Hannah Brooks"
              className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] placeholder:text-[#6C7884] focus:outline-none focus:border-[#0B2822] focus:bg-white"
            />
            {errors.starterNames && (
              <p className="mt-1 text-xs text-[#B91C1C]">
                {errors.starterNames}
              </p>
            )}
          </div>

          <label className="flex items-start gap-3 rounded-xl border border-[#0D1B2A]/10 bg-[#FAF7F0]/60 p-4 cursor-pointer">
            <input
              type="checkbox"
              checked={requirePinForReveal}
              onChange={(e) => setRequirePinForReveal(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-[#0B2822]"
            />
            <div>
              <span className="block text-sm font-medium text-[#0D1B2A]">
                Protect individual reveals with a 4-digit PIN
              </span>
              <span className="block text-xs text-[#43505C] mt-0.5">
                Recommended for shared devices: each participant enters their private PIN before breaking their envelope seal.
              </span>
            </div>
          </label>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B2822] px-5 py-3 text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-[#C8A253]" />
              <span>Create Exchange Circle</span>
            </button>
          </div>
        </form>

        {/* Saved Circles List + Illustration */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 overflow-hidden shadow-xs">
            <div className="aspect-square max-h-56 w-full overflow-hidden">
              <ResilientImage
                src={ORNAMENT_IMG}
                alt="Navy wrapped gift box with champagne gold bow and brass pine ornament"
                fallbackTitle="Saved Circles"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5">
              <h2 className="font-display text-lg font-semibold text-[#0D1B2A]">
                Saved Exchange Circles ({exchanges.length})
              </h2>
              <p className="mt-1 text-xs text-[#43505C]">
                All circles and sealed assignments persist reliably in your browser.
              </p>

              <div className="mt-4 divide-y divide-[#0D1B2A]/8">
                {exchanges.map((ex) => {
                  const isCurrent = ex.id === activeExchangeId;
                  return (
                    <div
                      key={ex.id}
                      className="py-3 flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectExchange(ex.id)}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <p
                          className={`text-sm truncate ${
                            isCurrent
                              ? 'font-semibold text-[#0B2822]'
                              : 'font-medium text-[#0D1B2A] hover:underline'
                          }`}
                        >
                          {ex.name}
                        </p>
                        <p className="text-xs text-[#6C7884] font-mono-num">
                          {ex.participants.filter((p) => p.status === 'active').length}{' '}
                          members · {ex.currency}
                          {ex.minBudget}–{ex.maxBudget}
                        </p>
                      </button>

                      {exchanges.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteExchange(ex.id)}
                          aria-label={`Delete ${ex.name}`}
                          className="p-2 rounded-lg text-[#6C7884] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0B2822] text-[#FAF7F0] p-5">
            <div className="flex items-center gap-2 text-xs font-medium text-[#C8A253]">
              <Sparkles className="w-4 h-4" />
              <span>Hackathon Ready</span>
            </div>
            <p className="mt-2 text-xs text-[#FAF7F0]/80 leading-relaxed">
              Need to quickly test a 4-person or 8-person scenario? Add comma-separated names above and jump straight to Restrictions and Secret Draw.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
