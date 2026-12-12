import { storage, StorageKeys } from '@/store/mmkv';
import { sidebarPrefs } from '../sidebarPrefs';

beforeEach(() => {
  storage.clearAll();
  sidebarPrefs.resetForTests();
});

describe('sidebarPrefs', () => {
  it('shows every option by default', () => {
    expect(sidebarPrefs.read().size).toBe(0);
  });

  it('saves hidden options and notifies listeners', () => {
    const listener = jest.fn();
    sidebarPrefs.subscribe(listener);

    sidebarPrefs.setVisible('utility', false);
    sidebarPrefs.setVisible('network', false);
    sidebarPrefs.setVisible('utility', true);

    expect([...sidebarPrefs.read()]).toEqual(['network']);
    expect(storage.getString(StorageKeys.SidebarHidden)).toBe('["network"]');
    expect(listener).toHaveBeenCalledTimes(3);
  });

  it('keeps the same set between reads until something changes', () => {
    const first = sidebarPrefs.read();
    expect(sidebarPrefs.read()).toBe(first);
    sidebarPrefs.setVisible('life', false);
    expect(sidebarPrefs.read()).not.toBe(first);
  });

  it('shows everything when the stored value is unreadable', () => {
    storage.set(StorageKeys.SidebarHidden, '{not json');
    expect(sidebarPrefs.read().size).toBe(0);
  });
});
