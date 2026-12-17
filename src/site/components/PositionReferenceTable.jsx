import React, { useLayoutEffect, useRef, useState } from 'react';
import { SITE_LETTER_POSITIONS, SPECIAL_PAGE17_ROWS } from '../data/siteLetterPositions.js';

const forms = [
  ['isolated', 'Yalnız', 'Allein', ''],
  ['initial', 'Başta', 'Anfang', 'sp-hl-ini'],
  ['medial', 'Ortada', 'Mitte', 'sp-hl-med'],
  ['final', 'Sonda', 'Ende', 'sp-hl-fin'],
];
const specialNames = {
  'hemze-a': ['Elif üzerinde hemze', 'Hamza auf Alif'],
  'hemze-y': ['Yâ üzerinde hemze', 'Hamza auf Yā'],
  'hemze-w': ['Vâv üzerinde hemze', 'Hamza auf Wāw'],
  'round-t': ['Yuvarlak Te', 'Tāʾ marbūṭa'],
};

export default function PositionReferenceTable({ lang, onOpenStudio }) {
  const de = lang === 'de';
  const table = useRef(null);
  const dialog = useRef(null);
  const [detail, setDetail] = useState(null);
  const [special, setSpecial] = useState(false);
  const data = special ? SPECIAL_PAGE17_ROWS : SITE_LETTER_POSITIONS;
  const detailName = detail && specialNames[detail.id]?.[de ? 1 : 0];

  useLayoutEffect(() => {
    if (detail && !dialog.current.open) dialog.current.showModal();
  }, [detail]);

  function switchTable(next) {
    if (next === special) return;
    setSpecial(next);
    table.current.scrollTop = 0;
  }

  function jumpToLetter(event) {
    const rowIndex = event.target.value;
    if (!rowIndex) return;
    const scroller = table.current;
    const row = scroller.querySelector(`[data-row-index="${rowIndex}"]`);
    const header = scroller.firstElementChild;
    scroller.scrollTop += row.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
    row.focus({ preventScroll: true });
  }

  return (
    <section className="sp-panel sp-reference" aria-label={de ? 'Vollständige Tabelle' : 'Tam Tablo'}>
      <div className="sp-reference-toolbar">
        <p>{de ? 'Tippe auf einen Buchstaben, um seine vier Formen zu vergrößern.' : 'Bir harfe dokun, dört yazılışını büyüt.'}</p>
        <div className="sp-reference-controls" role="group" aria-label={de ? 'Tabellenansicht' : 'Tablo görünümü'}>
          <label className="sp-reference-jump">
            {de ? 'Zum Buchstaben' : 'Harfe git'}
            <select key={special} defaultValue="" onChange={jumpToLetter}>
              <option value="" disabled>{de ? 'Auswählen' : 'Seç'}</option>
              {data.map((item, index) => (
                <option key={item.id} value={index}>{special ? specialNames[item.id][de ? 1 : 0] : item.isolated}</option>
              ))}
            </select>
          </label>
          <button type="button" aria-pressed={!special} onClick={() => switchTable(false)}>{de ? '28 Buchstaben' : '28 harf'}</button>
          <button type="button" aria-pressed={special} onClick={() => switchTable(true)}>{de ? 'Sonderformen (4)' : 'Özel yazılışlar (4)'}</button>
        </div>
      </div>
      <div ref={table} className={`sp-reference-block${special ? ' sp-reference-block--special' : ''}`}
        dir="rtl" tabIndex={0} role="region" aria-label={de ? 'Schriftformen' : 'Dört yazılış tablosu'}>
        <div className="sp-table-head">
          {forms.map(([key, tr, german, tone]) => <span className={tone} key={key}>{de ? german : tr}</span>)}
        </div>
        {data.map((item, index) => {
          const name = special ? specialNames[item.id][de ? 1 : 0] : item.isolated;
          return (
            <button
              type="button"
              key={item.id}
              data-row-index={index}
              className="sp-table-row font-quran"
              aria-label={de ? `Formen von ${name} vergrößern` : `${name} · Yazılışlarını büyüt`}
              aria-haspopup="dialog"
              onClick={() => setDetail(item)}
            >
              {forms.map(([key, , , tone]) => (
                <span lang="ar" className={tone} key={key}>{item[key]}</span>
              ))}
            </button>
          );
        })}
      </div>
      <dialog ref={dialog} className="sp-reference-dialog" aria-label={de ? 'Buchstabenformen' : 'Harf biçimleri'} onClose={() => setDetail(null)}>
        {detail && (
          <>
            <div className="sp-reference-toolbar">
              <h2>{detailName || (de ? 'Buchstabenformen' : 'Harf biçimleri')}</h2>
              <form className="sp-reference-controls" method="dialog">
                <button>{de ? 'Schließen' : 'Kapat'}</button>
              </form>
            </div>
            <div className="sp-reference-detail" dir="rtl">
              {forms.map(([key, tr, german, tone]) => (
                <div key={key} className={tone}>
                  <span>{de ? german : tr}</span>
                  <span lang="ar" className="font-quran">{detail[key]}</span>
                </div>
              ))}
            </div>
            {!detailName && (
              <>
                <p>{de ? detail.tipDe : detail.tipTr}</p>
                <div className="sp-reference-controls">
                  <button type="button" onClick={() => { dialog.current.close(); onOpenStudio(detail); }}>
                    {de ? 'Im Studio öffnen' : 'Harf Stüdyosunda aç'}
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </dialog>
    </section>
  );
}
