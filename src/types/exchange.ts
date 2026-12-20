export type CurrencySymbol = '$' | '€' | '£' | '₹';

export type ParticipantStatus = 'active' | 'dropped';

export interface WishlistItem {
  id: string;
  title: string;
  category: string;
  estimatedPrice?: number;
  note?: string;
  link?: string;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  roleNote: string;
  pin: string;
  status: ParticipantStatus;
  wishlist: WishlistItem[];
  avoidNotes: string;
  hasViewedMatch: boolean;
}

export interface PairingRestriction {
  id: string;
  giverId: string;
  blockedRecipientId: string;
  isMutual: boolean;
  reason?: string;
}

export interface DrawRecord {
  drawnAt: string;
  /** Map of giverId -> recipientId */
  assignments: Record<string, string>;
  /** Number of times draw was generated or patched */
  revision: number;
  lastRedrawNote?: string;
  lastImpactedCount?: number;
}

export interface ExchangeGroup {
  id: string;
  name: string;
  organizerName: string;
  exchangeDate: string;
  location: string;
  currency: CurrencySymbol;
  minBudget: number;
  maxBudget: number;
  giftTheme: string;
  requirePinForReveal: boolean;
  createdAt: string;
  participants: Participant[];
  restrictions: PairingRestriction[];
  draw: DrawRecord | null;
}

export type ActiveSection =
  | 'dashboard'
  | 'create'
  | 'participants'
  | 'budget'
  | 'wishlist'
  | 'restrictions'
  | 'draw'
  | 'reveal'
  | 'redraw';

export interface FeasibilityDiagnostic {
  isPossible: boolean;
  activeCount: number;
  summary: string;
  reasons: string[];
  suggestedFixes: string[];
}

export interface RedrawResult {
  success: boolean;
  strategyUsed: 'direct-patch' | 'minimal-swap' | 'full-redraw' | 'impossible';
  assignments: Record<string, string> | null;
  changedGiverIds: string[];
  preservedCount: number;
  message: string;
  diagnostic?: FeasibilityDiagnostic;
}
