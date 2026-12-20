import { createSampleExchanges } from '../data/sampleExchange';
import { ExchangeGroup } from '../types/exchange';

const STORAGE_KEY = 'santas_secret_circle_v1_exchanges';
const ACTIVE_EXCHANGE_KEY = 'santas_secret_circle_v1_active_id';

export interface StoredState {
  exchanges: ExchangeGroup[];
  activeExchangeId: string;
}

export function loadStoredState(): StoredState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const activeId = window.localStorage.getItem(ACTIVE_EXCHANGE_KEY);

    if (raw) {
      const parsed = JSON.parse(raw) as ExchangeGroup[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const resolvedActiveId =
          activeId && parsed.some((ex) => ex.id === activeId)
            ? activeId
            : parsed[0].id;
        return {
          exchanges: parsed,
          activeExchangeId: resolvedActiveId,
        };
      }
    }
  } catch {
    // Fallback cleanly to sample exchanges if storage is unavailable or corrupted
  }

  const samples = createSampleExchanges();
  return {
    exchanges: samples,
    activeExchangeId: samples[0].id,
  };
}

export function saveStoredState(
  exchanges: ExchangeGroup[],
  activeExchangeId: string
): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(exchanges));
    window.localStorage.setItem(ACTIVE_EXCHANGE_KEY, activeExchangeId);
    return true;
  } catch {
    return false;
  }
}

export function generatePin(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}
