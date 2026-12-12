import React from 'react';
import { Keyboard, X } from 'lucide-react';

const SHORTCUT_GROUPS = [
  {
    titleTr: 'Genel Gezinme',
    titleDe: 'Allgemein',
    items: [
      { keys: 'Ctrl + K', tr: 'Hızlı ders değiştirici (Dinamik Ada)', de: 'Schnellwechsel zwischen Lektionen' },
      { keys: 'H', tr: 'Anasayfaya dön', de: 'Zur Startseite' },
      { keys: 'Esc', tr: 'Sesi durdur / pencereyi kapat', de: 'Audio stoppen / schließen' },
      { keys: '/', tr: 'Anasayfada ders ara', de: 'Lektion suchen' },
      { keys: '?', tr: 'Kısayol rehberini aç / kapat', de: 'Tastenkürzel öffnen' },
      { keys: 'T', tr: 'Gündüz ↔ Gece teması', de: 'Tag ↔ Nacht Design' },
    ],
  },
  {
    titleTr: 'Ders İçi Kontroller',
    titleDe: 'In den Lektionen',
    items: [
      { keys: 'Alt + ← / →', tr: 'Önceki / sonraki adım', de: 'Vorheriger / nächster Schritt' },
      { keys: '1 – 9', tr: 'Satır numarasına atla', de: 'Direkt zu Zeile 1–9' },
      { keys: 'Boşluk', tr: 'Satırı sırayla dinle / durdur', de: 'Zeile anhören / stoppen' },
      { keys: 'K', tr: 'Konu anlatımını dinle', de: 'Erklärung anhören' },
      { keys: 'V', tr: 'Satır Satır ↔ Tam Tablo', de: 'Zeilen- ↔ Tabellenansicht' },
      { keys: 'S', tr: 'Örnekleri karıştır', de: 'Beispiele mischen' },
    ],
  },
];

export default function SiteShortcutsHelp({ open, lang = 'tr', onClose }) {
  if (!open) return null;
  const de = lang === 'de';

  return (
    <div
      className="site-shortcuts-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={de ? 'Tastenkürzel' : 'Klavye Kısayolları'}
      onClick={onClose}
    >
      <div className="site-shortcuts-modal" onClick={(e) => e.stopPropagation()}>
        <div className="site-shortcuts-head">
          <div className="site-shortcuts-title">
            <Keyboard size={18} aria-hidden="true" />
            <h2>{de ? 'Tastenkürzel' : 'Klavye Kısayolları'}</h2>
          </div>
          <button
            type="button"
            className="site-shortcuts-close"
            onClick={onClose}
            aria-label={de ? 'Schließen' : 'Kapat'}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="site-shortcuts-grid">
          {SHORTCUT_GROUPS.map((grp) => (
            <div key={grp.titleTr} className="site-shortcuts-group">
              <h3>{de ? grp.titleDe : grp.titleTr}</h3>
              <ul>
                {grp.items.map((item) => (
                  <li key={item.keys}>
                    <span>{de ? item.de : item.tr}</span>
                    <kbd>{item.keys}</kbd>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
