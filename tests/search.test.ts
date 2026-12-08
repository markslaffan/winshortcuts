import { describe, expect, it } from 'vitest';
import shortcutData from '../src/data/shortcuts.json';
import { createShortcutSearch, filterShortcuts, tokenize } from '../src/lib/search';
import type { ShortcutData } from '../src/types';

const data: ShortcutData = {
  meta: { windows: '11', source: 'test', published: '2026', note: '' },
  categories: [
    { id: 'essentials', label: 'Essentials' },
    { id: 'file-explorer', label: 'File Explorer' },
  ],
  shortcuts: [
    {
      id: 'copy',
      action: 'Copy',
      keys: ['ctrl', 'c'],
      category: 'essentials',
      description: 'Copy the selection to the clipboard.',
      context: 'Any app',
      keywords: ['duplicate', 'clipboard'],
    },
    {
      id: 'screenshot',
      action: 'Take a Screenshot',
      keys: ['win', 'shift', 's'],
      category: 'essentials',
      description: 'Capture a region of the screen.',
      context: 'Any app',
      keywords: ['capture', 'image'],
    },
    {
      id: 'new-folder',
      action: 'New Folder',
      keys: ['ctrl', 'shift', 'n'],
      category: 'file-explorer',
      description: 'Create a new folder in File Explorer.',
      context: 'File Explorer',
    },
  ],
};

const search = createShortcutSearch(data);
const ids = (query: string, category?: 'essentials' | 'file-explorer' | 'all') =>
  search.search(query, category).map((result) => result.shortcut.id);

describe('tokenize', () => {
  it('maps Windows key symbols and aliases to canonical words', () => {
    expect(tokenize('⊞ ctrl alt shift backspace Esc')).toEqual([
      'win',
      'ctrl',
      'alt',
      'shift',
      'backspace',
      'esc',
    ]);
    expect(tokenize('windows control alt enter space arrowup')).toEqual([
      'win',
      'ctrl',
      'alt',
      'enter',
      'space',
      'up',
    ]);
  });
});

describe('createShortcutSearch', () => {
  it('returns every shortcut for an empty query', () => {
    expect(ids('')).toEqual(['copy', 'screenshot', 'new-folder']);
  });

  it('finds shortcuts by action, description, keyword, and category', () => {
    expect(ids('copy')).toContain('copy');
    expect(ids('capture')).toContain('screenshot');
    expect(ids('clipboard')).toContain('copy');
    expect(ids('file explorer')).toEqual(['new-folder']);
  });

  it('finds shortcuts by key symbol and by key name', () => {
    expect(ids('win shift s')).toEqual(['screenshot']);
    expect(ids('⊞ shift S')).toEqual(['screenshot']);
    expect(ids('ctrl c')[0]).toBe('copy');
    expect(ids('control c')[0]).toBe('copy');
  });

  it('requires every token to match somewhere', () => {
    expect(ids('copy zebra')).toEqual([]);
  });

  it('ranks an exact action match first', () => {
    expect(ids('new folder')[0]).toBe('new-folder');
  });

  it('filters by category', () => {
    expect(ids('', 'file-explorer')).toEqual(['new-folder']);
    expect(ids('ctrl', 'file-explorer')).toEqual(['new-folder']);
  });
});

const fullData = shortcutData as ShortcutData;
const fullSearch = createShortcutSearch(fullData);
const fullIds = (query: string) => fullSearch.search(query).map((result) => result.shortcut.id);

describe('curated Windows dataset search', () => {
  it('finds common Windows shortcuts by their names', () => {
    expect(fullIds('file explorer')).toContain('win-e');
    expect(fullIds('settings')).toContain('win-i');
    expect(fullIds('snap left')).toContain('win-left');
    expect(fullIds('task view')).toContain('win-tab');
    expect(fullIds('lock')).toContain('win-l');
  });

  it('finds shortcuts by canonical key IDs and symbols', () => {
    expect(fullIds('win e')).toContain('win-e');
    expect(fullIds('⊞ e')).toContain('win-e');
    expect(fullIds('win ctrl d')).toContain('win-ctrl-d');
  });

  it('uses context to narrow app-specific matches', () => {
    expect(fullIds('file explorer new folder')).toContain('ctrl-shift-n');
    expect(fullIds('text editing bold')).toContain('ctrl-b');
  });

  it('finds PowerToys shortcuts by app name', () => {
    expect(fullIds('fancyzones')).toContain('pt-fancyzones-editor');
    expect(fullIds('powertoys run')).toContain('pt-run-open');
    expect(fullIds('zoomit')).toContain('pt-zoomit-zoom');
    expect(fullIds('text extractor')).toContain('pt-text-extractor-activate');
    expect(fullIds('pt')).toContain('pt-always-on-top-toggle');
  });

  it('includes source and context metadata for every shortcut', () => {
    expect(fullData.categories).toContainEqual({
      id: 'window-management',
      label: 'Window Management & Snap',
    });
    expect(fullData.categories).toContainEqual({ id: 'powertoys', label: 'PowerToys' });
    for (const shortcut of fullData.shortcuts) {
      expect(shortcut.sources?.length).toBeGreaterThan(0);
      expect(shortcut.context).toBeTruthy();
      expect(shortcut.keys.length).toBeGreaterThan(0);
      if (shortcut.category === 'powertoys') {
        expect(shortcut.app).toBeTruthy();
        expect(shortcut.description).toBeTruthy();
        expect(shortcut.sources?.some((source) => source.includes('learn.microsoft.com'))).toBe(true);
      }
    }
  });

  it('filters PowerToys shortcuts out when the toggle is off', () => {
    const withoutPowerToys = filterShortcuts(fullData, false);
    expect(withoutPowerToys.shortcuts).toHaveLength(
      fullData.shortcuts.length - fullData.shortcuts.filter((s) => s.category === 'powertoys').length,
    );
    expect(withoutPowerToys.shortcuts.some((s) => s.category === 'powertoys')).toBe(false);
    expect(withoutPowerToys.categories.some((c) => c.id === 'powertoys')).toBe(false);
    expect(filterShortcuts(fullData, true)).toBe(fullData);
  });

  it('uses Windows 11 metadata and canonical key IDs', () => {
    expect(fullData.meta.windows).toBe('11');
    expect(fullData.meta).not.toHaveProperty('macOS');
    for (const shortcut of fullData.shortcuts) {
      expect(shortcut).not.toHaveProperty('since');
      for (const key of shortcut.keys) {
        expect(key).toMatch(/^[a-z0-9]+$/u);
      }
    }
  });
});
