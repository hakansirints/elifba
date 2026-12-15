import React, { useEffect, useRef, useState } from 'react';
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
  const panel = useRef(null);
  const dialog = useRef(null);
  const [detail, setDetail] = useState(null);
  const [special, setSpecial] = useState(false);
  const [anchor, setAnchor] = useState(0);
  const [layout, setLayout] = useState({ columns: 1, rows: 5 });

  useEffect(() => {
    const element = panel.current;
    function measure() {
      const { width, top } = element.getBoundingClientRect();
      const columns = width >= 980 ? 3 : width >= 590 ? 2 : 1;
      const available = window.innerHeight - Math.max(0, top) - 65;
      const full = columns === 3 && available >= 562;
      const minimum = window.innerHeight <= 520 ? 2 : 3;
      const rows = full ? 10 : Math.max(minimum, Math.min(columns === 1 ? 7 : 9, Math.floor((available - 136) / 46)));
      setLayout((previous) => previous.columns === columns && previous.rows === rows ? previous : { columns, rows });
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const data = special ? SPECIAL_PAGE17_ROWS : SITE_LETTER_POSITIONS;
  const rows = special ? data.length : layout.rows;
  const pageSize = special ? data.length : layout.columns * rows;
  const ranges = Math.ceil(data.length / pageSize);
  const page = Math.min(ranges - 1, Math.floor(anchor / pageSize));
  const start = page * pageSize;
  const end = Math.min(data.length, start + pageSize);
  const blocks = Array.from({ length: Math.ceil((end - start) / rows) }, (_, index) => {
    const first = start + index * rows;
    return { first, items: data.slice(first, Math.min(first + rows, end)) };
  });
  const rangeLabel = (index) => `${index * pageSize + 1}–${Math.min(data.length, (index + 1) * pageSize)}`;
  const groupLabel = de ? 'Buchstabengruppen' : 'Harf grupları';

  function switchTable(next) {
    setSpecial(next);
    setAnchor(0);
  }

  function showDetail(item) {
    setDetail(item);
    dialog.current.showModal();
  }

  return (
    <section ref={panel} className="sp-panel sp-reference" aria-label={de ? 'Vollständige Tabelle' : 'Tam Tablo'}>
      <div className="sp-reference-nav">
        <div className="sp-reference-toolbar">
          <p>{de ? 'Tippe auf einen Buchstaben, um seine vier Formen zu vergrößern.' : 'Bir harfe dokun, dört yazılışını büyüt.'}</p>
          <div className="sp-reference-controls" role="group" aria-label={de ? 'Tabellenansicht' : 'Tablo görünümü'}>
            <button type="button" aria-pressed={!special} onClick={() => switchTable(false)}>{de ? '28 Buchstaben' : '28 harf'}</button>
            <button type="button" aria-pressed={special} onClick={() => switchTable(true)}>{de ? 'Sonderformen (4)' : 'Özel yazılışlar (4)'}</button>
          </div>
        </div>
        {ranges > 7 ? (
          <label className="sp-reference-range">
            {groupLabel}
            <select value={page} onChange={(event) => setAnchor(Number(event.target.value) * pageSize)}>
              {Array.from({ length: ranges }, (_, index) => <option key={index} value={index}>{rangeLabel(index)}</option>)}
            </select>
          </label>
        ) : ranges > 1 && (
          <div className="sp-reference-controls" role="group" aria-label={groupLabel}>
            {Array.from({ length: ranges }, (_, index) => (
              <button type="button" key={index} aria-pressed={page === index} onClick={() => setAnchor(index * pageSize)}>
                {rangeLabel(index)}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="sp-reference-grid" dir="rtl" style={{ '--sp-table-columns': special ? 1 : layout.columns }}>
        {blocks.map(({ first, items }) => (
          <section
            className={`sp-reference-block${special ? ' sp-reference-block--special' : ''}`}
            key={first}
            aria-label={special ? (de ? 'Sonderformen' : 'Özel yazılışlar') : `${first + 1}–${first + items.length}`}
          >
            <div className="sp-table-head">
              {forms.map(([key, tr, german, tone]) => <span className={tone} key={key}>{de ? german : tr}</span>)}
            </div>
            {items.map((item) => {
              const name = special ? specialNames[item.id][de ? 1 : 0] : item.isolated;
              return (
                <button
                  type="button"
                  key={item.id}
                  className="sp-table-row font-quran"
                  aria-label={de ? `Formen von ${name} vergrößern` : `${name} · Yazılışlarını büyüt`}
                  aria-haspopup="dialog"
                  onClick={() => showDetail(item)}
                >
                  {forms.map(([key, , , tone]) => (
                    <span lang="ar" className={tone} key={key}>{item[key]}</span>
                  ))}
                </button>
              );
            })}
          </section>
        ))}
      </div>
      <dialog ref={dialog} className="sp-reference-dialog" aria-label={de ? 'Buchstabenformen' : 'Harf biçimleri'}>
        {detail && (
          <>
            <div className="sp-reference-toolbar">
              <h2>{special ? specialNames[detail.id][de ? 1 : 0] : (de ? 'Buchstabenformen' : 'Harf biçimleri')}</h2>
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
            {!special && (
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
