import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'src',
  manifestVersion: 3,
  manifest: ({ browser }) => ({
    name: 'Win Keys — Windows 11 Shortcut Guide',
    short_name: 'Win Keys',
    description:
      'Search Windows 11 and PowerToys keyboard shortcuts instantly, with a random pick every time you open the popup.',
    version: '1.2.0',
    permissions: ['storage', 'clipboardWrite'],
    icons: {
      16: 'icons/icon-16.png',
      32: 'icons/icon-32.png',
      48: 'icons/icon-48.png',
      128: 'icons/icon-128.png',
    },
    action: {
      default_title: 'Windows 11 Keyboard Shortcuts',
      default_icon: {
        16: 'icons/icon-16.png',
        32: 'icons/icon-32.png',
        48: 'icons/icon-48.png',
        128: 'icons/icon-128.png',
      },
    },
    ...(browser === 'firefox'
      ? {
          browser_specific_settings: {
            gecko: {
              id: 'win-keys@marklaffan.dev',
              strict_min_version: '142.0',
              data_collection_permissions: { required: ['none'], optional: [] },
            },
          },
        }
      : {}),
  }),
});
