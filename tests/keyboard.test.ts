import { describe, expect, it } from 'vitest';
import { isModifierKey, labelForKey, labelForKeyCombo } from '../src/lib/keyboard';

describe('keyboard labels', () => {
  it('renders canonical Windows key IDs', () => {
    expect(labelForKey('win')).toBe('Win');
    expect(labelForKey('ctrl')).toBe('Ctrl');
    expect(labelForKey('alt')).toBe('Alt');
    expect(labelForKey('shift')).toBe('Shift');
    expect(labelForKey('left')).toBe('←');
    expect(labelForKey('prtscn')).toBe('PrtScn');
    expect(labelForKey('pageup')).toBe('Page Up');
    expect(labelForKey('question')).toBe('?');
    expect(labelForKey('backtick')).toBe('`');
  });

  it('keeps letters, digits, and function keys intact', () => {
    expect(labelForKey('e')).toBe('E');
    expect(labelForKey('3')).toBe('3');
    expect(labelForKey('f5')).toBe('F5');
    expect(labelForKey('f10')).toBe('F10');
  });

  it('renders alternate combinations written as canonical IDs', () => {
    expect(labelForKeyCombo('ctrl insert')).toBe('Ctrl Insert');
    expect(labelForKeyCombo('win shift s')).toBe('Win Shift S');
    expect(labelForKeyCombo('ctrl+shift+esc')).toBe('Ctrl Shift Esc');
  });

  it('detects modifier keys', () => {
    expect(isModifierKey('win')).toBe(true);
    expect(isModifierKey('ctrl')).toBe(true);
    expect(isModifierKey('alt')).toBe(true);
    expect(isModifierKey('shift')).toBe(true);
    expect(isModifierKey('click')).toBe(false);
    expect(isModifierKey('left')).toBe(false);
  });
});
