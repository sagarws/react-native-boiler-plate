import { useSyncExternalStore } from 'react';
import { logger } from '@/shared/utils';
import { storage, StorageKeys } from '@/store/mmkv';

/**
 * Which sidebar options the user hid. Edited from the sidebar itself (tap the
 * logo); stored as a list of option keys so a new option shows by default and
 * a removed one is simply ignored.
 */

type Listener = () => void;

const listeners = new Set<Listener>();
let cache: ReadonlySet<string> | undefined;

function load(): ReadonlySet<string> {
  const raw = storage.getString(StorageKeys.SidebarHidden);
  if (!raw) return new Set();
  try {
    const parsed: unknown = JSON.parse(raw);
    return new Set(
      Array.isArray(parsed)
        ? parsed.filter((v): v is string => typeof v === 'string')
        : [],
    );
  } catch (error) {
    // A corrupt value must never hide the sidebar: show everything.
    logger.warn('sidebar: ignoring unreadable hidden-options value', error);
    return new Set();
  }
}

export const sidebarPrefs = {
  /** Same Set instance until something changes (useSyncExternalStore needs that). */
  read(): ReadonlySet<string> {
    cache ??= load();
    return cache;
  },

  setVisible(key: string, visible: boolean): void {
    const next = new Set(sidebarPrefs.read());
    if (visible) next.delete(key);
    else next.add(key);
    cache = next;
    storage.set(StorageKeys.SidebarHidden, JSON.stringify([...next]));
    for (const l of listeners) l();
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Test-only: forget the cached value. */
  resetForTests(): void {
    cache = undefined;
    listeners.clear();
  },
};

/** The hidden option keys; re-renders when they change. */
export function useHiddenSidebarItems(): ReadonlySet<string> {
  return useSyncExternalStore(sidebarPrefs.subscribe, sidebarPrefs.read);
}
