import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowRight,
  Ban,
  CheckCircle2,
  Plus,
  Trash2,
} from 'lucide-react';
import { ExchangeGroup, PairingRestriction } from '../types/exchange';
import {
  buildAllowedGraph,
  diagnoseMatchingFeasibility,
} from '../utils/secretSantaEngine';
import { generateId } from '../utils/storage';

interface RestrictionsViewProps {
  exchange: ExchangeGroup;
  onAddRestriction: (rule: PairingRestriction) => void;
  onRemoveRestriction: (ruleId: string) => void;
}

export const RestrictionsView: React.FC<RestrictionsViewProps> = ({
  exchange,
  onAddRestriction,
  onRemoveRestriction,
}) => {
  const activeParticipants = exchange.participants.filter(
    (p) => p.status === 'active'
  );
  const [giverId, setGiverId] = useState(activeParticipants[0]?.id ?? '');
  const [blockedId, setBlockedId] = useState(activeParticipants[1]?.id ?? '');
  const [isMutual, setIsMutual] = useState(true);
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeParticipants.some((p) => p.id === giverId)) {
      setGiverId(activeParticipants[0]?.id ?? '');
    }
    if (!activeParticipants.some((p) => p.id === blockedId)) {
      setBlockedId(activeParticipants[1]?.id ?? activeParticipants[0]?.id ?? '');
    }
  }, [exchange.id, activeParticipants, giverId, blockedId]);

  const diagnostic = diagnoseMatchingFeasibility(
    exchange.participants,
    exchange.restrictions
  );
  const { allowedRecipients } = buildAllowedGraph(
    exchange.participants,
    exchange.restrictions
  );

  const nameById = new Map(exchange.participants.map((p) => [p.id, p.name]));

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!giverId || !blockedId) {
      setFormError('Select two participants to add a pairing restriction.');
      return;
    }
    if (giverId === blockedId) {
      setFormError(
        'Participants are already automatically blocked from drawing themselves.'
      );
      return;
    }

    const exists = exchange.restrictions.some(
      (r) =>
        (r.giverId === giverId && r.blockedRecipientId === blockedId) ||
        (r.isMutual &&
          r.giverId === blockedId &&
          r.blockedRecipientId === giverId) ||
        (isMutual &&
          r.giverId === blockedId &&
          r.blockedRecipientId === giverId)
    );
    if (exists) {
      setFormError('This pairing restriction already exists.');
      return;
    }

    setFormError(null);
    onAddRestriction({
      id: generateId('rule'),
      giverId,
      blockedRecipientId: blockedId,
      isMutual,
      reason: reason.trim() || undefined,
    });
    setReason('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#0D1B2A]">
          Pairing Restrictions
        </h1>
        <p className="mt-1 text-sm text-[#43505C]">
          Prevent partners, roommates, or repeat matches from drawing each other. Self-matching is always blocked automatically.
        </p>
      </div>

      {/* Live Feasibility Banner */}
      {diagnostic.isPossible ? (
        <div className="rounded-2xl bg-[#ECFDF5] border border-[#15803D]/25 p-5 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#0B2822]">
              {diagnostic.summary}
            </p>
            <p className="mt-0.5 text-xs text-[#166534]">
              Every active participant can give and receive exactly one gift without violating any rule.
            </p>
          </div>
        </div>
      ) : (
        <div
          role="alert"
          className="rounded-2xl bg-[#FFF7ED] border border-[#EA580C]/35 p-5 space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#7C2D12]">
                Impossible Matching Condition Detected
              </p>
              <p className="mt-0.5 text-sm text-[#9A3412]">
                {diagnostic.summary}
              </p>
            </div>
          </div>

          <div className="pl-8 space-y-2 text-xs text-[#7C2D12]">
            <div>
              <p className="font-semibold mb-1">Why matching fails:</p>
              <ul className="list-disc pl-4 space-y-1">
                {diagnostic.reasons.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="pt-1">
              <p className="font-semibold mb-1">How to fix this:</p>
              <ul className="list-disc pl-4 space-y-1">
                {diagnostic.suggestedFixes.map((fix, i) => (
                  <li key={i}>{fix}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Add Restriction Form */}
      <form
        onSubmit={handleAddRule}
        noValidate
        className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-6 shadow-xs space-y-4"
      >
        <h2 className="font-display text-lg font-semibold text-[#0D1B2A]">
          Add Exclusion Rule
        </h2>

        {formError && (
          <p
            role="alert"
            className="rounded-xl bg-[#FEF2F2] border border-[#FCA5A5] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
          >
            {formError}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-3">
            <label
              htmlFor="rule-giver"
              className="block text-xs font-medium text-[#43505C] mb-1.5"
            >
              Participant
            </label>
            <select
              id="rule-giver"
              value={giverId}
              onChange={(e) => setGiverId(e.target.value)}
              disabled={activeParticipants.length < 2}
              className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
            >
              {activeParticipants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label
              htmlFor="rule-blocked"
              className="block text-xs font-medium text-[#43505C] mb-1.5"
            >
              Cannot Draw
            </label>
            <select
              id="rule-blocked"
              value={blockedId}
              onChange={(e) => setBlockedId(e.target.value)}
              disabled={activeParticipants.length < 2}
              className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
            >
              {activeParticipants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4">
            <label
              htmlFor="rule-reason"
              className="block text-xs font-medium text-[#43505C] mb-1.5"
            >
              Reason (Optional)
            </label>
            <input
              id="rule-reason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Partners, Matched last year"
              className="w-full rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0]/50 px-3.5 py-2.5 text-sm text-[#0D1B2A] focus:outline-none focus:border-[#0B2822] focus:bg-white"
            />
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              disabled={activeParticipants.length < 2}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B2822] px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 text-[#C8A253]" />
              <span>Add Rule</span>
            </button>
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm text-[#0D1B2A] cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={isMutual}
            onChange={(e) => setIsMutual(e.target.checked)}
            className="h-4 w-4 rounded accent-[#0B2822]"
          />
          <span>
            Mutual exclusion (neither person can draw the other)
          </span>
        </label>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Active Rules List */}
        <div className="lg:col-span-7 rounded-2xl bg-white border border-[#0D1B2A]/10 p-6 shadow-xs">
          <h2 className="font-display text-lg font-semibold text-[#0D1B2A]">
            Active Restrictions ({exchange.restrictions.length})
          </h2>

          {exchange.restrictions.length === 0 ? (
            <div className="py-8 text-center">
              <Ban className="w-7 h-7 text-[#6C7884] mx-auto mb-2" />
              <p className="text-sm text-[#43505C]">
                No custom restrictions set. Only self-draw prevention is active.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#0D1B2A]/8">
              {exchange.restrictions.map((rule) => {
                const gName = nameById.get(rule.giverId) ?? 'Unknown';
                const rName = nameById.get(rule.blockedRecipientId) ?? 'Unknown';
                return (
                  <div
                    key={rule.id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#0D1B2A]">
                        <span>{gName}</span>
                        {rule.isMutual ? (
                          <ArrowLeftRight className="w-3.5 h-3.5 text-[#C8A253]" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5 text-[#C8A253]" />
                        )}
                        <span>{rName}</span>
                      </div>
                      <p className="text-xs text-[#6C7884] mt-0.5">
                        {rule.isMutual ? 'Mutual exclusion' : 'One-way exclusion'}
                        {rule.reason ? ` · ${rule.reason}` : ''}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveRestriction(rule.id)}
                      aria-label={`Remove restriction between ${gName} and ${rName}`}
                      className="p-2 rounded-lg text-[#6C7884] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Eligible Recipient Capacity */}
        <div className="lg:col-span-5 rounded-2xl bg-white border border-[#0D1B2A]/10 p-6 shadow-xs">
          <h2 className="font-display text-lg font-semibold text-[#0D1B2A]">
            Eligible Recipients per Person
          </h2>
          <p className="mt-1 text-xs text-[#43505C]">
            If any member drops to 0 eligible recipients, a draw becomes impossible.
          </p>

          <div className="mt-4 divide-y divide-[#0D1B2A]/8">
            {activeParticipants.map((p) => {
              const count = allowedRecipients.get(p.id)?.length ?? 0;
              return (
                <div
                  key={p.id}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <span className="text-[#0D1B2A] truncate pr-3">{p.name}</span>
                  <span
                    className={`font-mono-num text-xs font-semibold ${
                      count === 0 ? 'text-[#B91C1C]' : 'text-[#0B2822]'
                    }`}
                  >
                    {count} eligible
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
