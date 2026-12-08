export type Category =
  | 'essentials'
  | 'window-management'
  | 'virtual-desktops'
  | 'file-explorer'
  | 'taskbar-start'
  | 'system-settings'
  | 'text-editing'
  | 'accessibility'
  | 'screenshots-game-bar'
  | 'security-power'
  | 'powertoys';

export interface Shortcut {
  id: string;
  action: string;
  /** Canonical key IDs, e.g. ["win", "ctrl", "left"]. */
  keys: string[];
  category: Category;
  description: string;
  /** Where the shortcut applies, such as File Explorer, Desktop, Settings, Taskbar, or Any app. */
  context: string;
  /** Associated app or utility name, such as a PowerToys module. */
  app?: string;
  keywords?: string[];
  /** Alternate key combination shown as a small hint. */
  also?: string;
  notes?: string;
  /** Source URLs supporting this shortcut or behavior. */
  sources?: string[];
}

export interface CategoryInfo {
  id: Category;
  label: string;
}

export interface ShortcutData {
  meta: {
    windows: string;
    source: string;
    published: string;
    note: string;
    sources?: string[];
  };
  categories: CategoryInfo[];
  shortcuts: Shortcut[];
}
