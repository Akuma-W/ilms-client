import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { RandomSpinRecord, RandomWheelItem, RandomWheelState } from '@/types/random-wheel';
import { createWheelItem, normalizeWeight, shuffleItems } from '../utils/wheel-geometry.util';

export const RANDOM_WHEEL_STORAGE_KEY = 'ilms_random_wheel_v2';
export const RANDOM_WHEEL_TTL_MS = 2 * 60 * 60 * 1000;

function createDefaultItems(): RandomWheelItem[] {
  return [
    { id: 'def-1', label: 'Nhóm 1', weight: 1 },
    { id: 'def-2', label: 'Nhóm 2', weight: 1 },
    { id: 'def-3', label: 'Nhóm 3', weight: 1 },
    { id: 'def-4', label: 'Nhóm 4', weight: 1 },
  ];
}

function nextExpiry(): number {
  return Date.now() + RANDOM_WHEEL_TTL_MS;
}

export interface RandomWheelStore extends RandomWheelState {
  replaceItems: (items: RandomWheelItem[], saveBackup?: boolean) => void;
  addItem: (label: string, weight?: number) => void;
  removeItemById: (id: string) => void;
  updateItemWeight: (id: string, weight: number) => void;
  shuffle: () => void;
  deduplicate: () => void;
  restoreBackup: () => void;
  resetToDefault: () => void;
  toggleRemoveWinner: (val: boolean) => void;
  toggleSound: () => void;
  toggleWeightMode: (val: boolean) => void;
  recordSpin: (winnerLabel: string, removedId?: string) => void;
  clearHistory: () => void;
  purgeIfExpired: () => void;
}

// Zustand store persisted in localStorage with automatic 2-hour TTL expiration
export const useRandomWheelStore = create<RandomWheelStore>()(
  persist(
    (set, get) => ({
      items: createDefaultItems(),
      backupItems: [],
      history: [],
      removeWinnerAfterSpin: false,
      soundEnabled: true,
      weightModeEnabled: false,
      expiresAt: nextExpiry(),

      replaceItems: (items, saveBackup = false) =>
        set((state) => ({
          items,
          backupItems: saveBackup ? state.items : state.backupItems,
          expiresAt: nextExpiry(),
        })),

      addItem: (label, weight = 1) =>
        set((state) => ({
          items: [...state.items, createWheelItem(label, weight)],
          expiresAt: nextExpiry(),
        })),

      removeItemById: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
          expiresAt: nextExpiry(),
        })),

      updateItemWeight: (id, weight) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, weight: normalizeWeight(weight) } : item,
          ),
          expiresAt: nextExpiry(),
        })),

      shuffle: () =>
        set((state) => ({
          items: shuffleItems(state.items),
          expiresAt: nextExpiry(),
        })),

      deduplicate: () =>
        set((state) => {
          const seen = new Set<string>();
          const unique = state.items.filter((item) => {
            const key = item.label.trim().toLowerCase();
            if (!key || seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          return { items: unique, expiresAt: nextExpiry() };
        }),

      restoreBackup: () =>
        set((state) => ({
          items: state.backupItems.length > 0 ? state.backupItems : state.items,
          expiresAt: nextExpiry(),
        })),

      resetToDefault: () =>
        set({
          items: createDefaultItems(),
          backupItems: [],
          history: [],
          expiresAt: nextExpiry(),
        }),

      toggleRemoveWinner: (val) => set({ removeWinnerAfterSpin: val, expiresAt: nextExpiry() }),

      toggleSound: () =>
        set((state) => ({ soundEnabled: !state.soundEnabled, expiresAt: nextExpiry() })),

      toggleWeightMode: (val) => set({ weightModeEnabled: val, expiresAt: nextExpiry() }),

      recordSpin: (winnerLabel, removedId) =>
        set((state) => {
          const entry: RandomSpinRecord = {
            id: String(Date.now()),
            winner: winnerLabel,
            spunAt: new Date().toISOString(),
            removedAfterSpin: Boolean(removedId),
          };
          const nextItems = removedId
            ? state.items.filter((item) => item.id !== removedId)
            : state.items;
          return {
            items: nextItems,
            backupItems: removedId ? state.items : state.backupItems,
            history: [entry, ...state.history].slice(0, 20),
            expiresAt: nextExpiry(),
          };
        }),

      clearHistory: () => set({ history: [], expiresAt: nextExpiry() }),

      purgeIfExpired: () => {
        const { expiresAt, resetToDefault } = get();
        if (expiresAt && Date.now() > expiresAt) {
          resetToDefault();
        }
      },
    }),
    {
      name: RANDOM_WHEEL_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (state && state.expiresAt && Date.now() > state.expiresAt) {
          state.resetToDefault();
        }
      },
    },
  ),
);
