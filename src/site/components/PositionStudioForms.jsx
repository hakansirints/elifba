import React from 'react';
import { Volume2 } from 'lucide-react';
import { useLessonState } from '../utils/lessonState.js';

const POSITIONS = [
  { field: 'isolated', tr: 'Yalnız', de: 'Allein' },
  { field: 'initial', tr: 'Başta', de: 'Anfang', example: 'ini', target: 0 },
  { field: 'medial', tr: 'Ortada', de: 'Mitte', example: 'med', target: 1 },
  { field: 'final', tr: 'Sonda', de: 'Ende', example: 'fin', target: 1 },
];

export default function PositionStudioForms({ letter, lang, onListen, panelRef }) {
  const [selected, setSelected] = useLessonState('studioForm', 0);
  const position = POSITIONS[selected];
  const example = position.example ? letter.ex[position.example] : null;
  const de = lang === 'de';

  return (
    <section className="sp-form-guide" ref={panelRef}
      aria-label={de ? 'Buchstabenformen' : 'Harf biçimlerini incele'}>
      <div className="sp-form-options" role="group" dir="rtl"
        aria-label={de ? 'Position wählen' : 'Harf konumunu seç'}>
        {POSITIONS.map((item, index) => (
          <button key={item.field} type="button" aria-pressed={selected === index}
            onClick={() => setSelected(index)}>
            <span className="sp-form-option-glyph font-quran" lang="ar" aria-hidden="true">{letter[item.field]}</span>
            <span>{item[lang]}</span>
          </button>
        ))}
      </div>
      <div className={`sp-pos-card${position.example ? ` is-${position.example}` : ''}`}>
        <div className="sp-form-caption">
          <strong className="sp-pos-label">{position[lang]}</strong>
          <span className="sp-form-map" dir="rtl" aria-hidden="true">
            {(selected === 0 ? [0] : [1, 2, 3]).map(slot => (
              <span key={slot} className={slot === selected ? 'is-target' : undefined} />
            ))}
          </span>
        </div>
        <div className="sp-form-display">
          <span className="sp-pos-glyph font-quran" lang="ar" dir="rtl">{letter[position.field]}</span>
        </div>
        <div className="sp-form-example">
          {example ? (
            <>
              <small>{de ? 'Im Beispiel' : 'Örnek kelimede'}</small>
              <span className="sp-pos-example font-quran" lang="ar" dir="rtl">
                {example.map((part, index) => (
                  <span key={index} className={index === position.target ? `sp-hl-${position.example}` : undefined}>
                    {part.replaceAll('ـ', '')}
                  </span>
                ))}
              </span>
            </>
          ) : <small>{de ? 'Ein Buchstabe für sich' : 'Harf kendi başına'}</small>}
        </div>
        <button type="button" className="sp-form-listen" onClick={onListen}>
          <Volume2 size={16} aria-hidden="true" />
          {de ? 'Buchstaben anhören' : 'Harfi dinle'}
        </button>
      </div>
    </section>
  );
}
