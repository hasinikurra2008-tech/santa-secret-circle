import { useEffect, useState } from 'react';
import { LockKeyhole, Menu, Sparkles } from 'lucide-react';
import { CreateExchangeView } from './components/CreateExchangeView';
import { GiftBudgetView } from './components/GiftBudgetView';
import { HomeDashboard } from './components/HomeDashboard';
import { MySecretSantaView } from './components/MySecretSantaView';
import { ParticipantsView } from './components/ParticipantsView';
import { RedrawView } from './components/RedrawView';
import { RestrictionsView } from './components/RestrictionsView';
import { SecretDrawView } from './components/SecretDrawView';
import { Sidebar } from './components/Sidebar';
import { SnowfallOverlay } from './components/SnowfallOverlay';
import { WishlistView } from './components/WishlistView';
import { createSampleExchanges } from './data/sampleExchange';
import {
  ActiveSection,
  CurrencySymbol,
  ExchangeGroup,
  PairingRestriction,
  Participant,
  WishlistItem,
} from './types/exchange';
import {
  generateSecretSantaAssignments,
  performSafeDropoutRedraw,
} from './utils/secretSantaEngine';
import { loadStoredState, saveStoredState } from './utils/storage';

const SECTION_LABELS: Record<ActiveSection, string> = {
  dashboard: 'Home Dashboard',
  create: 'Create Exchange',
  participants: 'Participants',
  budget: 'Gift Budget',
  wishlist: 'Wishlist',
  restrictions: 'Restrictions',
  draw: 'Secret Draw',
  reveal: 'My Secret Santa',
  redraw: 'Redraw & Dropouts',
};

export default function App() {
  const [initialState] = useState(() => loadStoredState());
  const [exchanges, setExchanges] = useState<ExchangeGroup[]>(
    initialState.exchanges
  );
  const [activeExchangeId, setActiveExchangeId] = useState<string>(
    initialState.activeExchangeId
  );
  const [activeSection, setActiveSection] = useState<ActiveSection>('dashboard');
  const [revealParticipantId, setRevealParticipantId] = useState<
    string | undefined
  >(undefined);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    saveStoredState(exchanges, activeExchangeId);
  }, [exchanges, activeExchangeId]);

  const activeExchange =
    exchanges.find((ex) => ex.id === activeExchangeId) ?? exchanges[0];

  const updateActiveExchange = (
    updater: (current: ExchangeGroup) => ExchangeGroup
  ) => {
    setExchanges((prev) =>
      prev.map((ex) => (ex.id === activeExchange.id ? updater(ex) : ex))
    );
  };

  const handleCreateExchange = (newExchange: ExchangeGroup) => {
    setExchanges((prev) => [...prev, newExchange]);
    setActiveExchangeId(newExchange.id);
    setRevealParticipantId(undefined);
  };

  const handleDeleteExchange = (exchangeId: string) => {
    if (exchanges.length <= 1) return;
    const remaining = exchanges.filter((ex) => ex.id !== exchangeId);
    setExchanges(remaining);
    if (activeExchangeId === exchangeId) {
      setActiveExchangeId(remaining[0].id);
    }
  };

  const handleAddParticipant = (participant: Participant) => {
    updateActiveExchange((ex) => ({
      ...ex,
      participants: [...ex.participants, participant],
      draw: null, // Reset draw if roster changes before draw is finalized
    }));
  };

  const handleUpdateParticipant = (updated: Participant) => {
    updateActiveExchange((ex) => ({
      ...ex,
      participants: ex.participants.map((p) =>
        p.id === updated.id ? updated : p
      ),
    }));
  };

  const handleRemoveParticipant = (participantId: string) => {
    updateActiveExchange((ex) => ({
      ...ex,
      participants: ex.participants.filter((p) => p.id !== participantId),
      restrictions: ex.restrictions.filter(
        (r) =>
          r.giverId !== participantId &&
          r.blockedRecipientId !== participantId
      ),
      draw: null,
    }));
  };

  const handleUpdateBudgetSettings = (updates: {
    currency: CurrencySymbol;
    minBudget: number;
    maxBudget: number;
    giftTheme: string;
    requirePinForReveal: boolean;
  }) => {
    updateActiveExchange((ex) => ({
      ...ex,
      ...updates,
    }));
  };

  const handleUpdateWishlist = (
    participantId: string,
    wishlist: WishlistItem[],
    avoidNotes: string
  ) => {
    updateActiveExchange((ex) => ({
      ...ex,
      participants: ex.participants.map((p) =>
        p.id === participantId ? { ...p, wishlist, avoidNotes } : p
      ),
    }));
  };

  const handleAddRestriction = (rule: PairingRestriction) => {
    updateActiveExchange((ex) => ({
      ...ex,
      restrictions: [...ex.restrictions, rule],
    }));
  };

  const handleRemoveRestriction = (ruleId: string) => {
    updateActiveExchange((ex) => ({
      ...ex,
      restrictions: ex.restrictions.filter((r) => r.id !== ruleId),
    }));
  };

  const handleSaveDraw = (assignments: Record<string, string>) => {
    updateActiveExchange((ex) => ({
      ...ex,
      participants: ex.participants.map((p) => ({
        ...p,
        hasViewedMatch: false,
      })),
      draw: {
        drawnAt: new Date().toISOString(),
        assignments,
        revision: (ex.draw?.revision ?? 0) + 1,
      },
    }));
  };

  const handleClearDraw = () => {
    updateActiveExchange((ex) => ({
      ...ex,
      participants: ex.participants.map((p) => ({
        ...p,
        hasViewedMatch: false,
      })),
      draw: null,
    }));
  };

  const handleMarkViewed = (participantId: string) => {
    updateActiveExchange((ex) => ({
      ...ex,
      participants: ex.participants.map((p) =>
        p.id === participantId ? { ...p, hasViewedMatch: true } : p
      ),
    }));
  };

  const handleApplyDropoutRedraw = (
    droppedId: string,
    preferFullReshuffle: boolean
  ) => {
    if (!activeExchange.draw) {
      return {
        success: false,
        message: 'No active draw exists to redraw.',
        changedCount: 0,
        preservedCount: 0,
      };
    }

    const result = performSafeDropoutRedraw(
      activeExchange.participants,
      activeExchange.restrictions,
      activeExchange.draw,
      droppedId,
      preferFullReshuffle
    );

    if (!result.success || !result.assignments) {
      return {
        success: false,
        message: result.message,
        changedCount: 0,
        preservedCount: 0,
      };
    }

    const changedSet = new Set(result.changedGiverIds);

    updateActiveExchange((ex) => ({
      ...ex,
      participants: ex.participants.map((p) => {
        if (p.id === droppedId) {
          return { ...p, status: 'dropped', hasViewedMatch: false };
        }
        if (changedSet.has(p.id)) {
          return { ...p, hasViewedMatch: false };
        }
        return p;
      }),
      draw: ex.draw
        ? {
            drawnAt: new Date().toISOString(),
            assignments: result.assignments!,
            revision: ex.draw.revision + 1,
            lastRedrawNote: result.message,
            lastImpactedCount: result.changedGiverIds.length,
          }
        : null,
    }));

    return {
      success: true,
      message: result.message,
      changedCount: result.changedGiverIds.length,
      preservedCount: result.preservedCount,
    };
  };

  const handleReinstateParticipant = (participantId: string) => {
    updateActiveExchange((ex) => {
      const updatedParticipants = ex.participants.map((p) =>
        p.id === participantId
          ? { ...p, status: 'active' as const, hasViewedMatch: false }
          : p
      );
      const fresh = generateSecretSantaAssignments(
        updatedParticipants,
        ex.restrictions
      );
      return {
        ...ex,
        participants: updatedParticipants.map((p) => ({
          ...p,
          hasViewedMatch: false,
        })),
        draw: fresh
          ? {
              drawnAt: new Date().toISOString(),
              assignments: fresh,
              revision: (ex.draw?.revision ?? 0) + 1,
              lastRedrawNote:
                'Reinstated participant and generated an updated draw.',
            }
          : null,
      };
    });
  };

  const handleResetSamples = () => {
    const samples = createSampleExchanges();
    setExchanges(samples);
    setActiveExchangeId(samples[0].id);
    setActiveSection('dashboard');
    setRevealParticipantId(undefined);
  };

  return (
    <div className="min-h-screen flex bg-[#FAF7F0] text-[#0D1B2A]">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(section) => {
          setActiveSection(section);
          if (section !== 'reveal') setRevealParticipantId(undefined);
        }}
        exchanges={exchanges}
        activeExchange={activeExchange}
        onSelectExchange={(id) => {
          setActiveExchangeId(id);
          setRevealParticipantId(undefined);
        }}
        snowEnabled={snowEnabled}
        onToggleSnow={() => setSnowEnabled((prev) => !prev)}
        onResetSamples={handleResetSamples}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="relative flex-1 flex flex-col min-w-0">
        <SnowfallOverlay enabled={snowEnabled} variant="backdrop" />

        {/* Clean Top Workspace Header */}
        <header className="sticky top-0 z-30 bg-[#FAF7F0]/90 backdrop-blur-md border-b border-[#0D1B2A]/8 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl border border-[#0D1B2A]/12 bg-white text-[#0D1B2A] hover:bg-[#FAF7F0]"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#6C7884] truncate">
                {activeExchange.name}
              </span>
              <span className="hidden sm:inline text-[#6C7884]" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-[#0D1B2A] truncate">
                {SECTION_LABELS[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {activeExchange.draw ? (
              <button
                type="button"
                onClick={() => setActiveSection('reveal')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B2822] px-4 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] transition-colors cursor-pointer whitespace-nowrap"
              >
                <LockKeyhole className="w-3.5 h-3.5 text-[#C8A253]" />
                <span>My Secret Santa</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveSection('draw')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B2822] px-4 py-2 text-xs sm:text-sm font-semibold text-[#FAF7F0] hover:bg-[#0D332B] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C8A253]" />
                <span>Secret Draw</span>
              </button>
            )}
          </div>
        </header>

        {/* Main Viewport Container */}
        <main className="relative z-10 flex-1 px-4 sm:px-8 py-7 max-w-[1220px] w-full mx-auto">
          {activeSection === 'dashboard' && (
            <HomeDashboard
              exchange={activeExchange}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'create' && (
            <CreateExchangeView
              exchanges={exchanges}
              activeExchangeId={activeExchange.id}
              onCreateExchange={handleCreateExchange}
              onDeleteExchange={handleDeleteExchange}
              onSelectExchange={(id) => {
                setActiveExchangeId(id);
                setActiveSection('dashboard');
              }}
            />
          )}

          {activeSection === 'participants' && (
            <ParticipantsView
              exchange={activeExchange}
              onAddParticipant={handleAddParticipant}
              onUpdateParticipant={handleUpdateParticipant}
              onRemoveParticipant={handleRemoveParticipant}
              onGoToRedraw={() => setActiveSection('redraw')}
            />
          )}

          {activeSection === 'budget' && (
            <GiftBudgetView
              exchange={activeExchange}
              onUpdateBudgetSettings={handleUpdateBudgetSettings}
            />
          )}

          {activeSection === 'wishlist' && (
            <WishlistView
              exchange={activeExchange}
              onUpdateWishlist={handleUpdateWishlist}
            />
          )}

          {activeSection === 'restrictions' && (
            <RestrictionsView
              exchange={activeExchange}
              onAddRestriction={handleAddRestriction}
              onRemoveRestriction={handleRemoveRestriction}
            />
          )}

          {activeSection === 'draw' && (
            <SecretDrawView
              exchange={activeExchange}
              onSaveDraw={handleSaveDraw}
              onClearDraw={handleClearDraw}
              onGoToReveal={(participantId) => {
                setRevealParticipantId(participantId);
                setActiveSection('reveal');
              }}
            />
          )}

          {activeSection === 'reveal' && (
            <MySecretSantaView
              exchange={activeExchange}
              preselectedParticipantId={revealParticipantId}
              onMarkViewed={handleMarkViewed}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'redraw' && (
            <RedrawView
              exchange={activeExchange}
              onApplyDropoutRedraw={handleApplyDropoutRedraw}
              onReinstateParticipant={handleReinstateParticipant}
              onNavigate={setActiveSection}
            />
          )}
        </main>
      </div>
    </div>
  );
}
