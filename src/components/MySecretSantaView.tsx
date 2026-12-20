import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Eye,
  Gift,
  LockKeyhole,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { ActiveSection, ExchangeGroup } from '../types/exchange';
import { GiftRibbonDivider, ResilientImage } from './Illustrations';

interface MySecretSantaViewProps {
  exchange: ExchangeGroup;
  preselectedParticipantId?: string;
  onMarkViewed: (participantId: string) => void;
  onNavigate: (section: ActiveSection) => void;
}

const ENVELOPE_IMG = '/src/assets/images/sealed_envelope_reveal_1797528089107.jpg';

export const MySecretSantaView: React.FC<MySecretSantaViewProps> = ({
  exchange,
  preselectedParticipantId,
  onMarkViewed,
  onNavigate,
}) => {
  const activeParticipants = exchange.participants.filter(
    (p) => p.status === 'active'
  );
  const [selectedGiverId, setSelectedGiverId] = useState<string>(
    preselectedParticipantId &&
      activeParticipants.some((p) => p.id === preselectedParticipantId)
      ? preselectedParticipantId
      : activeParticipants[0]?.id ?? ''
  );
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showDemoPinHint, setShowDemoPinHint] = useState(false);

  useEffect(() => {
    if (
      preselectedParticipantId &&
      activeParticipants.some((p) => p.id === preselectedParticipantId)
    ) {
      setSelectedGiverId(preselectedParticipantId);
      setIsUnlocked(false);
      setPinInput('');
      setPinError(null);
    }
  }, [preselectedParticipantId, activeParticipants]);

  useEffect(() => {
    // Whenever exchange or participant changes, automatically reseal envelope for privacy
    setIsUnlocked(false);
    setPinInput('');
    setPinError(null);
    setShowDemoPinHint(false);
  }, [exchange.id, selectedGiverId]);

  const selectedGiver = activeParticipants.find((p) => p.id === selectedGiverId);
  const assignedRecipientId =
    exchange.draw && selectedGiver
      ? exchange.draw.assignments[selectedGiver.id]
      : undefined;
  const assignedRecipient = assignedRecipientId
    ? exchange.participants.find((p) => p.id === assignedRecipientId)
    : undefined;

  const handleOpenEnvelope = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGiver) return;

    if (exchange.requirePinForReveal && pinInput.trim() !== selectedGiver.pin) {
      setPinError(
        'Incorrect 4-digit PIN. Ask the organizer for your private PIN or verify your selection.'
      );
      return;
    }

    setPinError(null);
    setIsUnlocked(true);
    if (!selectedGiver.hasViewedMatch) {
      onMarkViewed(selectedGiver.id);
    }
  };

  if (!exchange.draw) {
    return (
      <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-8 sm:p-12 text-center max-w-2xl mx-auto">
        <div className="w-12 h-12 rounded-full bg-[#FAF7F0] border border-[#C8A253]/40 flex items-center justify-center mx-auto mb-4">
          <LockKeyhole className="w-5 h-5 text-[#0B2822]" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D1B2A]">
          The Secret Draw Hasn&apos;t Happened Yet
        </h1>
        <p className="mt-2 text-sm text-[#43505C] max-w-md mx-auto">
          Once the organizer runs the Secret Draw, each participant can visit this page to privately break their wax seal and see their recipient.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('draw')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0B2822] px-5 py-3 text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] transition-colors cursor-pointer"
        >
          <span>Go to Secret Draw</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#0D1B2A]">
            My Secret Santa
          </h1>
          <p className="mt-1 text-sm text-[#43505C]">
            Select your own name to privately reveal only your assigned gift recipient.
          </p>
        </div>

        <div className="w-full sm:w-64">
          <label
            htmlFor="reveal-participant-select"
            className="block text-xs font-medium text-[#6C7884] mb-1"
          >
            Who are you?
          </label>
          <select
            id="reveal-participant-select"
            value={selectedGiverId}
            onChange={(e) => setSelectedGiverId(e.target.value)}
            className="w-full rounded-xl border border-[#0D1B2A]/15 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0D1B2A] focus:outline-none focus:border-[#0B2822]"
          >
            {activeParticipants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Sealed State vs Opened State */}
      {!isUnlocked ? (
        <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 shadow-[0_14px_34px_-16px_rgba(13,27,42,0.16)] overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-6 relative min-h-[260px] bg-[#0B2822]">
              <ResilientImage
                src={ENVELOPE_IMG}
                alt="Ivory cotton envelope sealed with a champagne gold wax seal on midnight green velvet"
                fallbackTitle="Sealed Secret Envelope"
                className="w-full h-full object-cover"
              />
            </div>

            <form
              onSubmit={handleOpenEnvelope}
              noValidate
              className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5"
            >
              <div>
                <p className="text-xs font-medium text-[#C8A253]">
                  Confidential Envelope · {exchange.name}
                </p>
                <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#0D1B2A]">
                  Prepared for {selectedGiver?.name}
                </h2>
                <p className="mt-2 text-sm text-[#43505C] leading-relaxed">
                  Make sure nobody else is looking at your screen before breaking the seal.
                </p>

                {exchange.requirePinForReveal && (
                  <div className="mt-5">
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="reveal-pin-input"
                        className="block text-xs font-medium text-[#0D1B2A]"
                      >
                        Enter Your 4-Digit Personal PIN
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowDemoPinHint((v) => !v)}
                        className="text-[11px] font-medium text-[#6C7884] hover:text-[#0B2822] underline cursor-pointer"
                      >
                        {showDemoPinHint ? 'Hide Demo Hint' : 'Demo PIN Hint'}
                      </button>
                    </div>
                    <input
                      id="reveal-pin-input"
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value.replace(/\D/g, ''));
                        setPinError(null);
                      }}
                      placeholder="••••"
                      className="w-full font-mono-num tracking-[0.35em] text-center rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/60 px-4 py-3 text-lg text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
                    />
                    {showDemoPinHint && selectedGiver && (
                      <p className="mt-1.5 text-xs text-[#43505C] font-mono-num">
                        Demo hint for {selectedGiver.name}: {selectedGiver.pin}
                      </p>
                    )}
                    {pinError && (
                      <p
                        role="alert"
                        className="mt-2 flex items-start gap-1.5 text-xs text-[#B91C1C]"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{pinError}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2822] px-5 py-3.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4 text-[#C8A253]" />
                <span>Break Wax Seal &amp; Reveal</span>
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* Unlocked Private Match View */
        <div className="animate-reveal-settle rounded-2xl bg-white border border-[#C8A253]/50 shadow-[0_18px_42px_-16px_rgba(11,40,34,0.2)] overflow-hidden">
          <div className="bg-gradient-to-r from-[#0B2822] to-[#0D1B2A] text-[#FAF7F0] px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#C8A253]">
                {selectedGiver?.name}&apos;s Secret Assignment
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-[#FAF7F0]">
                You are gifting {assignedRecipient?.name ?? '—'}
              </h2>
              {assignedRecipient?.roleNote && (
                <p className="mt-1 text-sm text-[#FAF7F0]/75">
                  {assignedRecipient.roleNote}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsUnlocked(false);
                setPinInput('');
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C8A253]/50 bg-[#071A16]/70 px-4 py-2.5 text-xs font-semibold text-[#FAF7F0] hover:bg-[#071A16] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LockKeyhole className="w-3.5 h-3.5 text-[#C8A253]" />
              <span>Reseal Envelope</span>
            </button>
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Budget & Exchange Reminder */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-[#FAF7F0] border border-[#0D1B2A]/8 p-4 text-sm">
              <div>
                <p className="text-xs text-[#6C7884]">Target Gift Budget</p>
                <p className="mt-0.5 font-mono-num font-semibold text-[#0D1B2A]">
                  {exchange.currency}
                  {exchange.minBudget} – {exchange.currency}
                  {exchange.maxBudget}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6C7884]">Exchange Date</p>
                <p className="mt-0.5 font-medium text-[#0D1B2A] inline-flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-[#C8A253]" />
                  <span>{exchange.exchangeDate}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6C7884]">Location</p>
                <p className="mt-0.5 font-medium text-[#0D1B2A] inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#C8A253]" />
                  <span>{exchange.location}</span>
                </p>
              </div>
            </div>

            <GiftRibbonDivider />

            {/* Recipient Wishlist */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h3 className="font-display text-xl font-semibold text-[#0D1B2A] flex items-center gap-2">
                  <Gift className="w-5 h-5 text-[#C8A253]" />
                  <span>{assignedRecipient?.name}&apos;s Wishlist</span>
                </h3>
              </div>

              {!assignedRecipient || assignedRecipient.wishlist.length === 0 ? (
                <p className="text-sm text-[#43505C] rounded-xl bg-[#FAF7F0]/70 border border-[#0D1B2A]/8 p-4">
                  {assignedRecipient?.name} hasn&apos;t added wishlist items yet. Consider something aligned with the circle theme:{' '}
                  <span className="font-medium text-[#0D1B2A]">
                    {exchange.giftTheme || 'A thoughtful personal gift within budget'}.
                  </span>
                </p>
              ) : (
                <div className="divide-y divide-[#0D1B2A]/8 border border-[#0D1B2A]/10 rounded-xl overflow-hidden">
                  {assignedRecipient.wishlist.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0D1B2A]">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#43505C] mt-0.5">
                          {item.category}
                          {item.note ? ` · ${item.note}` : ''}
                        </p>
                      </div>
                      {typeof item.estimatedPrice === 'number' && (
                        <span className="font-mono-num text-xs font-semibold text-[#0B2822] shrink-0">
                          Est. {exchange.currency}
                          {item.estimatedPrice}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {assignedRecipient?.avoidNotes && (
                <div className="mt-4 rounded-xl bg-[#FFF7ED] border border-[#FDBA74]/60 px-4 py-3 text-xs text-[#9A3412] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Allergies / Avoid: </span>
                    <span>{assignedRecipient.avoidNotes}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between text-xs text-[#6C7884]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                <span>Only you can see this pairing when unlocked with your PIN.</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[#0B2822] font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Marked Viewed</span>
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
