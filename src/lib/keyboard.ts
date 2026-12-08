const LABELS: Record<string, string> = {
  win: 'Win',
  ctrl: 'Ctrl',
  alt: 'Alt',
  shift: 'Shift',
  esc: 'Esc',
  escape: 'Esc',
  tab: 'Tab',
  enter: 'Enter',
  backspace: 'Backspace',
  delete: 'Del',
  del: 'Del',
  space: 'Space',
  up: '↑',
  down: '↓',
  left: '←',
  right: '→',
  prtscn: 'PrtScn',
  printscreen: 'PrtScn',
  home: 'Home',
  end: 'End',
  pageup: 'Page Up',
  pagedown: 'Page Down',
  insert: 'Insert',
  capslock: 'Caps',
  pause: 'Pause',
  comma: ',',
  period: '.',
  semicolon: ';',
  slash: '/',
  backslash: '\\',
  minus: '-',
  plus: '+',
  equals: '=',
  leftbracket: '[',
  rightbracket: ']',
  backtick: '`',
  quote: "'",
  question: '?',
};

export function labelForKey(key: string): string {
  const k = key.toLowerCase();
  if (LABELS[k]) return LABELS[k];
  // F1..F12, letters, digits etc.
  if (/^f\d{1,2}$/u.test(k)) return k.toUpperCase();
  return key.length === 1 ? key.toUpperCase() : key;
}

export function isModifierKey(key: string): boolean {
  const k = key.toLowerCase();
  return k === 'win' || k === 'ctrl' || k === 'alt' || k === 'shift';
}

/** Render a combination written as canonical IDs, e.g. "ctrl insert". */
export function labelForKeyCombo(combo: string): string {
  return combo
    .split(/[\s+]+/u)
    .filter(Boolean)
    .map(labelForKey)
    .join(' ');
}
