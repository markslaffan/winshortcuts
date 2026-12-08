import { browser } from 'wxt/browser';
import type { Category, Shortcut, ShortcutData } from '../types';
import { isModifierKey, labelForKey, labelForKeyCombo } from './keyboard';
import { pickRandomShortcut } from './random';
import { createShortcutSearch, filterShortcuts } from './search';
import { getLastRandomId, getShowPowerToys, setLastRandomId, setShowPowerToys } from './storage';

interface MountOptions {
  mode: 'popup' | 'reference';
  initialQuery?: string;
}

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function keycaps(keys: string[]): DocumentFragment {
  const fragment = document.createDocumentFragment();
  for (const key of keys) {
    fragment.append(element('kbd', isModifierKey(key) ? 'kbd kbd-mod' : 'kbd', labelForKey(key)));
  }
  return fragment;
}

async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // Fall back for contexts where the async Clipboard API is unavailable.
    const textarea = element('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.append(textarea);
    textarea.select();
    document.execCommand('copy');
    textarea.remove();
  }
}

export function mountApp(root: HTMLElement, data: ShortcutData, options: MountOptions): void {
  let showPowerToys = true;
  let visibleData = data;
  let search = createShortcutSearch(visibleData);
  let query = options.initialQuery ?? '';
  let category: Category | 'all' = 'all';
  let results: Shortcut[] = [];
  let activeIndex = -1;
  let currentRandom: Shortcut | undefined;

  const app = element('div', `app ${options.mode}`);

  const header = element('header', 'app-header');
  const brand = element('div', 'brand');
  const brandMark = element('span', 'brand-mark', '⊞');
  brandMark.setAttribute('aria-hidden', 'true');
  const brandText = element('div');
  brandText.append(
    element('h1', undefined, 'Win Keys'),
    element('p', undefined, `Windows ${data.meta.windows} shortcuts`),
  );
  brand.append(brandMark, brandText);

  const headerActions = element('div', 'header-actions');
  const powerToysToggle = element('label', 'pt-toggle');
  powerToysToggle.title = 'Show Microsoft PowerToys shortcuts';
  const powerToysLabel = element('span', 'pt-toggle-label', 'PowerToys');
  const powerToysInput = element('input', 'pt-toggle-input');
  powerToysInput.type = 'checkbox';
  powerToysInput.id = 'show-powertoys';
  powerToysInput.checked = showPowerToys;
  powerToysInput.setAttribute('aria-label', 'Show PowerToys shortcuts');
  powerToysToggle.append(powerToysLabel, powerToysInput);
  headerActions.append(powerToysToggle);

  if (options.mode === 'popup') {
    const expand = element('button', 'expand-btn', 'Expand ⤢');
    expand.type = 'button';
    expand.title = 'Open the full reference in a new tab';
    headerActions.append(expand);
  }
  header.append(brand, headerActions);

  const randomCardEl = element('section', 'random-card');
  randomCardEl.id = 'random-card';
  randomCardEl.setAttribute('aria-live', 'polite');
  const randomLabel = element('div', 'random-label');
  const spark = element('span', 'spark', '✦');
  spark.setAttribute('aria-hidden', 'true');
  randomLabel.append(spark, document.createTextNode(' Shortcut of the moment'));
  const randomMain = element('div', 'random-main');
  const randomKeysEl = element('div', 'random-keys');
  randomKeysEl.id = 'random-keys';
  const randomText = element('div', 'random-text');
  const randomActionEl = element('div', 'random-action');
  randomActionEl.id = 'random-action';
  const randomDescEl = element('div', 'random-desc');
  randomDescEl.id = 'random-desc';
  randomText.append(randomActionEl, randomDescEl);
  const rerollBtn = element('button', 'reroll-btn', '↻');
  rerollBtn.id = 'reroll';
  rerollBtn.type = 'button';
  rerollBtn.title = 'Show another shortcut';
  rerollBtn.setAttribute('aria-label', 'Show another shortcut');
  randomMain.append(randomKeysEl, randomText, rerollBtn);
  randomCardEl.append(randomLabel, randomMain);

  const searchWrap = element('div', 'search-wrap');
  const searchGlyph = element('span', 'search-glyph', '⌕');
  searchGlyph.setAttribute('aria-hidden', 'true');
  const searchInput = element('input');
  searchInput.id = 'search';
  searchInput.type = 'search';
  searchInput.placeholder = 'Search Windows 11 shortcuts or keys…';
  searchInput.autocomplete = 'off';
  searchInput.spellcheck = false;
  searchInput.setAttribute('aria-label', 'Search Windows 11 shortcuts');
  const searchHint = element('kbd', 'search-hint', '/');
  searchHint.setAttribute('aria-hidden', 'true');
  const clearBtn = element('button', 'clear-btn', '✕');
  clearBtn.id = 'clear';
  clearBtn.type = 'button';
  clearBtn.title = 'Clear search';
  clearBtn.setAttribute('aria-label', 'Clear search');
  clearBtn.hidden = true;
  searchWrap.append(searchGlyph, searchInput, searchHint, clearBtn);

  const chipsEl = element('div', 'chips');
  chipsEl.id = 'chips';
  chipsEl.setAttribute('role', 'tablist');
  chipsEl.setAttribute('aria-label', 'Shortcut categories');

  const metaEl = element('div', 'result-meta');
  metaEl.id = 'result-meta';

  const resultsList = element('div', 'results');
  resultsList.id = 'results';
  resultsList.setAttribute('role', 'listbox');
  resultsList.setAttribute('aria-label', 'Shortcuts');

  const footer = element('footer', 'app-footer');
  const footerCount = element('span');
  footer.append(footerCount);
  const sourceLink = element('a', undefined, 'Microsoft reference ↗');
  sourceLink.href = data.meta.source;
  sourceLink.target = '_blank';
  sourceLink.rel = 'noreferrer';
  footer.append(sourceLink);

  const toastEl = element('div', 'toast');
  toastEl.id = 'toast';
  toastEl.setAttribute('role', 'status');

  app.append(header, randomCardEl, searchWrap, chipsEl, metaEl, resultsList, footer, toastEl);
  root.replaceChildren(app);

  const byId = <T extends HTMLElement>(id: string): T => {
    const node = root.querySelector<T>(`#${id}`);
    if (!node) throw new Error(`Missing element #${id}`);
    return node;
  };

  const input = byId<HTMLInputElement>('search');
  const clear = byId<HTMLButtonElement>('clear');
  const chips = byId<HTMLDivElement>('chips');
  const meta = byId<HTMLDivElement>('result-meta');
  const resultsEl = byId<HTMLDivElement>('results');
  const randomCard = byId<HTMLElement>('random-card');
  const randomKeys = byId<HTMLDivElement>('random-keys');
  const randomAction = byId<HTMLDivElement>('random-action');
  const randomDesc = byId<HTMLDivElement>('random-desc');
  const reroll = byId<HTMLButtonElement>('reroll');
  const toast = byId<HTMLDivElement>('toast');
  const showPowerToysInput = powerToysInput;
  input.value = query;
  clear.hidden = query.length === 0;

  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  function showToast(message: string): void {
    toast.textContent = message;
    toast.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 1300);
  }

  function descriptionNodes(shortcut: Shortcut): Node[] {
    const nodes: Node[] = [];
    if (shortcut.app) {
      nodes.push(element('span', 'app-label', `${shortcut.app} · `));
    }
    nodes.push(element('span', 'context-label', `${shortcut.context} · `));
    nodes.push(document.createTextNode(shortcut.description));
    return nodes;
  }

  function renderRandom(): void {
    if (!currentRandom) return;
    randomKeys.replaceChildren(keycaps(currentRandom.keys));
    randomAction.replaceChildren(document.createTextNode(currentRandom.action));
    randomDesc.replaceChildren(...descriptionNodes(currentRandom));
  }

  async function chooseRandom(previousId?: string): Promise<void> {
    const chosen = pickRandomShortcut(visibleData.shortcuts, previousId);
    if (!chosen) return;
    currentRandom = chosen;
    renderRandom();
    await setLastRandomId(chosen.id);
  }

  function createResultRow(shortcut: Shortcut, index: number): HTMLElement {
    const row = element('div', 'result');
    row.dataset.id = shortcut.id;
    row.dataset.index = String(index);
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', 'false');

    const keys = element('div', 'result-keys');
    keys.append(keycaps(shortcut.keys));
    if (shortcut.also) keys.append(element('span', 'also', labelForKeyCombo(shortcut.also)));

    const copy = element('div', 'result-copy');
    const action = element('div', 'result-action', shortcut.action);
    const description = element('div', 'result-desc');
    description.append(...descriptionNodes(shortcut));
    copy.append(action, description);

    row.append(keys, copy, element('span', 'copy-icon', '⧉'));
    return row;
  }

  function updateActive(): void {
    const rows = resultsEl.querySelectorAll<HTMLElement>('.result');
    rows.forEach((row, index) => {
      const active = index === activeIndex;
      row.classList.toggle('is-active', active);
      row.setAttribute('aria-selected', String(active));
      if (active) row.scrollIntoView({ block: 'nearest' });
    });
  }

  function renderResults(): void {
    const matched = search.search(query, category).map((result) => result.shortcut);
    results = matched;
    activeIndex = matched.length > 0 ? 0 : -1;

    clear.hidden = query.length === 0;
    meta.textContent = query
      ? `${matched.length} result${matched.length === 1 ? '' : 's'} for “${query}”`
      : '';

    resultsEl.replaceChildren();
    if (matched.length === 0) {
      const empty = element('div', 'empty');
      empty.append(
        element('div', 'empty-icon', '⌕'),
        element('div', 'empty-title', 'No shortcuts found'),
        element('div', 'empty-desc', 'Try an action, a key like Win, or a category.'),
      );
      resultsEl.append(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    matched.forEach((shortcut, index) => fragment.append(createResultRow(shortcut, index)));
    resultsEl.append(fragment);
    updateActive();
  }

  function setQuery(next: string): void {
    query = next;
    input.value = next;
    renderResults();
  }

  function renderChips(): void {
    chips.replaceChildren();
    const all = element('button', 'chip', 'All');
    all.type = 'button';
    all.dataset.category = 'all';
    chips.append(all);
    for (const info of visibleData.categories) {
      const chip = element('button', 'chip', info.label);
      chip.type = 'button';
      chip.dataset.category = info.id;
      chips.append(chip);
    }
    updateChips();
  }

  function updateChips(): void {
    chips.querySelectorAll<HTMLButtonElement>('.chip').forEach((chip) => {
      const active = chip.dataset.category === category;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-selected', String(active));
    });
  }

  function updateFooter(): void {
    footerCount.textContent = `${visibleData.shortcuts.length} shortcuts · Windows ${data.meta.windows}`;
  }

  function applyVisibility(): void {
    visibleData = filterShortcuts(data, showPowerToys);
    search = createShortcutSearch(visibleData);
    if (category === 'powertoys' && !showPowerToys) category = 'all';
    if (currentRandom && !showPowerToys && currentRandom.category === 'powertoys') {
      currentRandom = undefined;
    }
    showPowerToysInput.checked = showPowerToys;
    updateFooter();
    renderChips();
    renderResults();
  }

  async function copyShortcut(shortcut: Shortcut): Promise<void> {
    const text = shortcut.keys.map(labelForKey).join(' ');
    await copyText(text);
    showToast(`Copied ${text}`);
  }

  input.addEventListener('input', () => setQuery(input.value));
  clear.addEventListener('click', () => {
    setQuery('');
    input.focus();
  });
  chips.addEventListener('click', (event) => {
    const chip = (event.target as HTMLElement).closest<HTMLButtonElement>('.chip');
    if (!chip?.dataset.category) return;
    category = chip.dataset.category as Category | 'all';
    updateChips();
    renderResults();
  });
  resultsEl.addEventListener('click', (event) => {
    const row = (event.target as HTMLElement).closest<HTMLElement>('.result');
    if (!row?.dataset.id) return;
    const shortcut = results.find((item) => item.id === row.dataset.id);
    if (shortcut) void copyShortcut(shortcut);
  });
  reroll.addEventListener('click', () => void chooseRandom(currentRandom?.id));
  randomCard.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('button')) return;
    if (currentRandom) void copyShortcut(currentRandom);
  });
  root.querySelector<HTMLButtonElement>('.expand-btn')?.addEventListener('click', async () => {
    const url = browser.runtime.getURL('/reference.html');
    try {
      await browser.tabs.create({ url });
    } catch {
      window.open(url, '_blank');
    }
    if (options.mode === 'popup') window.close();
  });

  showPowerToysInput.addEventListener('change', () => {
    showPowerToys = showPowerToysInput.checked;
    void setShowPowerToys(showPowerToys);
    applyVisibility();
    if (!currentRandom) void chooseRandom();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && document.activeElement !== input) {
      event.preventDefault();
      input.focus();
      input.select();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (activeIndex < results.length - 1) activeIndex += 1;
      updateActive();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (activeIndex > 0) activeIndex -= 1;
      updateActive();
    } else if (event.key === 'Enter') {
      const active = results[activeIndex];
      if (active) {
        event.preventDefault();
        void copyShortcut(active);
      }
    } else if (event.key === 'Escape') {
      if (query) {
        setQuery('');
      } else if (options.mode === 'popup') {
        window.close();
      }
    }
  });

  applyVisibility();
  void (async () => {
    showPowerToys = await getShowPowerToys();
    applyVisibility();
    const previousId = await getLastRandomId();
    const previous = visibleData.shortcuts.find((shortcut) => shortcut.id === previousId);
    await chooseRandom(previous?.id);
  })();

  if (options.mode === 'popup') {
    requestAnimationFrame(() => input.focus());
  }
}
