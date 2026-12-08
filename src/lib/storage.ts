import { browser } from 'wxt/browser';

const LAST_RANDOM_KEY = 'lastRandomId';
const SHOW_POWERTOYS_KEY = 'showPowerToys';

export async function getLastRandomId(): Promise<string | undefined> {
  const stored = await browser.storage.local.get(LAST_RANDOM_KEY);
  return stored[LAST_RANDOM_KEY] as string | undefined;
}

export async function setLastRandomId(id: string): Promise<void> {
  await browser.storage.local.set({ [LAST_RANDOM_KEY]: id });
}

export async function getShowPowerToys(): Promise<boolean> {
  const stored = await browser.storage.local.get(SHOW_POWERTOYS_KEY);
  const value = stored[SHOW_POWERTOYS_KEY];
  return typeof value === 'boolean' ? value : true;
}

export async function setShowPowerToys(value: boolean): Promise<void> {
  await browser.storage.local.set({ [SHOW_POWERTOYS_KEY]: value });
}
