export const THEMES = [
  { id: 'aqua', tr: 'Bahçe', de: 'Garten', swatch: '#16805c', isDark: false },
  { id: 'sky', tr: 'Gökyüzü', de: 'Himmel', swatch: '#0284c7', isDark: false },
  { id: 'rose', tr: 'Gül', de: 'Rose', swatch: '#d9467a', isDark: false },
  { id: 'lavender', tr: 'Lavanta', de: 'Lavendel', swatch: '#7c3aed', isDark: false },
  { id: 'dark', tr: 'Zümrüt', de: 'Smaragd', swatch: '#185c45', isDark: true },
  { id: 'midnight', tr: 'Yıldızlı', de: 'Sternennacht', swatch: '#1e3a5f', isDark: true },
  { id: 'candle', tr: 'Kandil', de: 'Laterne', swatch: '#784414', isDark: true },
  { id: 'plum-dark', tr: 'Mürdüm', de: 'Pflaume', swatch: '#4c287a', isDark: true },
];

// Existing light/sepia preferences migrate cleanly to the Güneşli Bahçe (aqua) theme.
export const normalizeTheme = (value) => (THEMES.some((t) => t.id === value) ? value : 'aqua');
export const isDarkTheme = (value) => Boolean(THEMES.find((t) => t.id === value)?.isDark);
