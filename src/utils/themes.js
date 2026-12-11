export const THEMES = [
  { id: 'aqua', tr: 'Güneşli Bahçe', de: 'Sonnengarten' },
  { id: 'dark', tr: 'Gece Bahçesi', de: 'Nachtgarten' },
];
// Existing light/sepia preferences migrate cleanly to the Güneşli Bahçe (aqua) theme.
export const normalizeTheme = value => THEMES.some(t => t.id === value) ? value : 'aqua';
