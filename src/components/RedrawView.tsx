import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  UserX,
} from 'lucide-react';
import { ActiveSection, ExchangeGroup } from '../types/exchange';
import {
  diagnoseMatchingFeasibility,
  performSafeDropoutRedraw,
} from '../utils/secretSantaEngine';

interface RedrawViewProps {
  exchange: ExchangeGroup;
  onApplyDropoutRedraw: (
    droppedId: string,
    preferFullReshuffle: boolean
  ) => {
    success: boolean;
    message: string;
    changedCount: number;
    preservedCount: number;
  };
  onReinstateParticipant: (participantId: string) => void;
  onNavigate: (section: ActiveSection) => void;
}

export const RedrawView: React.FC<RedrawViewProps> = ({
  exchange,
  onApplyDropoutRedraw,
  onReinstateParticipant,
  onNavigate,
}) => {
  const [preferFullReshuffle, setPreferFullReshuffle] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const activeParticipants = exchange.participants.filter(
    (p) => p.status === 'active'
  );
  const droppedParticipants = exchange.participants.filter(
    (p) => p.status === 'dropped'
  );

  const handleDropout = (participantId: string, participantName: string) => {
    const result = onApplyDropoutRedraw(participantId, preferFullReshuffle);
    setFeedback({
      type: result.success ? 'success' : 'error',
      message: result.success
        ? `${participantName} removed from draw. ${result.message}`
        : result.message,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#0D1B2A]">
          Safe Redraw &amp; Dropouts
        </h1>
        <p className="mt-1 text-sm text-[#43505C]">
          Handle participant dropouts without spoiling the surprise or forcing everyone else to buy new gifts.
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-2xl p-4 border flex items-start gap-3 text-sm ${
            feedback.type === 'success'
              ? 'bg-[#ECFDF5] border-[#15803D]/25 text-[#0B2822]'
              : 'bg-[#FFF7ED] border-[#EA580C]/35 text-[#7C2D12]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {!exchange.draw ? (
        <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-8 text-center">
          <RefreshCw className="w-8 h-8 text-[#C8A253] mx-auto mb-3" />
          <h2 className="font-display text-xl font-semibold text-[#0D1B2A]">
            No Active Draw to Patch Yet
          </h2>
          <p className="mt-1.5 text-sm text-[#43505C] max-w-md mx-auto">
            Before a draw is generated, you can freely add or remove members in Participants. Once a draw is sealed, return here to safely handle dropouts.
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('draw')}
              className="rounded-xl bg-[#0B2822] px-4 py-2.5 text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] cursor-pointer"
            >
              Go to Secret Draw
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Strategy Selector */}
          <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[#0B2822]">
              <ShieldCheck className="w-4 h-4 text-[#C8A253]" />
              <span>Redraw Strategy</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPreferFullReshuffle(false)}
                className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  !preferFullReshuffle
                    ? 'border-[#0B2822] bg-[#FAF7F0]'
                    : 'border-[#0D1B2A]/12 hover:border-[#C8A253]'
                }`}
              >
                <p className="text-sm font-semibold text-[#0D1B2A]">
                  Minimal-Disruption Patch (Recommended)
                </p>
                <p className="mt-1 text-xs text-[#43505C] leading-relaxed">
                  Bridges the gap left by the dropped participant (re-routing their giver to their recipient). Only 1–2 members receive an updated match; everyone else keeps their original recipient.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPreferFullReshuffle(true)}
                className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  preferFullReshuffle
                    ? 'border-[#0B2822] bg-[#FAF7F0]'
                    : 'border-[#0D1B2A]/12 hover:border-[#C8A253]'
                }`}
              >
                <p className="text-sm font-semibold text-[#0D1B2A]">
                  Full Fresh Redraw
                </p>
                <p className="mt-1 text-xs text-[#43505C] leading-relaxed">
                  Generates a brand-new randomized assignment for all remaining active participants and resets envelope view status.
                </p>
              </button>
            </div>

            {exchange.draw.lastRedrawNote && (
              <p className="text-xs text-[#43505C] pt-2 border-t border-[#0D1B2A]/8">
                Last redraw log: {exchange.draw.lastRedrawNote}
              </p>
            )}
          </div>

          {/* Active Roster Dropout Controls */}
          <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 overflow-hidden shadow-xs">
            <div className="p-5 sm:p-6 border-b border-[#0D1B2A]/8">
              <h2 className="font-display text-lg font-semibold text-[#0D1B2A]">
                Active Circle Members ({activeParticipants.length})
              </h2>
              <p className="text-xs text-[#43505C] mt-0.5">
                Preview whether removing a participant can be safely patched without exposing anyone&apos;s match.
              </p>
            </div>

            <div className="divide-y divide-[#0D1B2A]/8">
              {activeParticipants.map((p) => {
                const simulatedParticipants = exchange.participants.map((item) =>
                  item.id === p.id
                    ? { ...item, status: 'dropped' as const }
                    : item
                );
                const feasibilityAfterDrop = diagnoseMatchingFeasibility(
                  simulatedParticipants,
                  exchange.restrictions
                );
                const dryRun =
                  feasibilityAfterDrop.isPossible && exchange.draw
                    ? performSafeDropoutRedraw(
                        exchange.participants,
                        exchange.restrictions,
                        exchange.draw,
                        p.id,
                        preferFullReshuffle
                      )
                    : null;

                return (
                  <div
                    key={p.id}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAF7F0]/50"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0D1B2A]">
                        {p.name}
                      </p>
                      <p className="text-xs text-[#43505C] mt-0.5">
                        {feasibilityAfterDrop.isPossible && dryRun
                          ? `If dropped: ${dryRun.changedGiverIds.length} match(es) change · ${dryRun.preservedCount} preserved`
                          : `Cannot drop safely: ${feasibilityAfterDrop.summary}`}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!feasibilityAfterDrop.isPossible}
                      onClick={() => handleDropout(p.id, p.name)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-2 text-xs font-semibold text-[#991B1B] hover:bg-[#FEE2E2] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <UserX className="w-3.5 h-3.5" />
                      <span>Drop &amp; Safe Redraw</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dropped Participants Section */}
          {droppedParticipants.length > 0 && (
            <div className="rounded-2xl bg-white border border-[#0D1B2A]/10 overflow-hidden shadow-xs">
              <div className="p-5 sm:p-6 border-b border-[#0D1B2A]/8">
                <h2 className="font-display text-lg font-semibold text-[#0D1B2A]">
                  Dropped Out Members ({droppedParticipants.length})
                </h2>
                <p className="text-xs text-[#43505C] mt-0.5">
                  Reinstating a member adds them back as active and generates an updated valid draw.
                </p>
              </div>
              <div className="divide-y divide-[#0D1B2A]/8">
                {droppedParticipants.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 sm:px-6 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#43505C]">
                        {p.name}
                      </p>
                      <p className="text-xs text-[#6C7884]">
                        Currently excluded from gift circle
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onReinstateParticipant(p.id);
                        setFeedback({
                          type: 'success',
                          message: `${p.name} reinstated into the circle and pairings were updated for all active members.`,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#0D1B2A]/15 bg-[#FAF7F0] px-3.5 py-2 text-xs font-semibold text-[#0D1B2A] hover:border-[#C8A253] cursor-pointer whitespace-nowrap"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-[#0B2822]" />
                      <span>Reinstate</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
