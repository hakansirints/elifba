import React, { useEffect, useId, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { THICK_IDS, LISP_IDS, NON_JOIN_IDS, letterById } from '../../data/alphabetData.js';
import { useLessonState } from '../utils/lessonState.js';

const NON_JOIN_DEMOS = {
  1: { right: 'بَـا', left: 'ا ب' },
  8: { right: 'بَـد', left: 'د ب' },
  9: { right: 'بَـذ', left: 'ذ ب' },
  10: { right: 'بَـر', left: 'ر ب' },
  11: { right: 'بَـز', left: 'ز ب' },
  26: { right: 'بَـو', left: 'و ب' },
};

export function Rule({ number, title, description, children, review, expanded, onToggle }) {
  const ref = useRef(null);
  const bodyId = useId();
  useEffect(() => {
    if (review) ref.current.scrollIntoView({ block: 'nearest' });
  }, [review]);

  return (
    <article ref={ref} className="rules-item" data-review={review || undefined} data-expanded={expanded}>
      <h2>
        <span className="rules-title"><b>0{number}</b>{title}</span>
        <button type="button" className="rules-toggle" aria-expanded={expanded} aria-controls={bodyId} onClick={onToggle}>
          <b>0{number}</b><span>{title}</span><ChevronDown size={16} aria-hidden="true" />
        </button>
      </h2>
      <div id={bodyId} className="rules-body">
        {description && <p>{description}</p>}
        {children}
      </div>
    </article>
  );
}

export default function LetterRulesOverview({ de, playLetter }) {
  const [selected, setSelected] = useLessonState('selectedNonJoinId', 8);
  const review = history.state?.reviewRule;
  const [expandedRule, setExpandedRule] = useLessonState('expandedRule', review ?? 0);
  const demo = NON_JOIN_DEMOS[selected];

  function ruleState(index) {
    return {
      review: review === index,
      expanded: expandedRule === index,
      onToggle: () => setExpandedRule(current => current === index ? null : index),
    };
  }

  function tile(id, selectable = false) {
    const letter = letterById(id);
    return (
      <button key={id} type="button" className="rules-letter font-quran" lang="ar"
        aria-pressed={selectable ? selected === id : undefined}
        onClick={() => {
          if (selectable) setSelected(id);
          playLetter(letter);
        }}>
        {letter.char}
      </button>
    );
  }

  return (
    <div className="rules-overview">
      <Rule number={1} {...ruleState(0)}
        title={de ? 'Das Koran-Alphabet besteht aus 28 Buchstaben.' : "Kur'an-ı Kerîm alfabesi 28 harften oluşmaktadır."}
        description={de ? 'Lam-Alif (لا) besteht aus Lam und Alif und zählt nicht als eigener Buchstabe.'
          : 'Lâmelif (لا), Lâm ve Elif’in birleşimidir. Alfabede ayrı bir harf olarak sayılmaz.'}>
        <div className="rules-letters rules-equation" dir="rtl">
          {tile(23)} + {tile(1)} = {tile(28)}
        </div>
        <small>{de ? 'Tippe die drei Zeichen an und höre zu.' : 'Lâm, Elif ve Lâmelif’e dokunarak dinle.'}</small>
      </Rule>
      <Rule number={2} {...ruleState(1)}
        title={de ? 'Dunkle und helle Buchstaben' : 'Kalın ve ince harfler'}
        description={de ? 'Diese sieben Buchstaben werden dunkel ausgesprochen, 20 weitere hell.'
          : 'Bu 7 harf kalın okunur. Diğer harflerin 20’si ince okunur.'}>
        <div className="rules-letters" dir="rtl">{THICK_IDS.map(id => tile(id))}</div>
        <small>{tile(10)} {de ? 'Ra klingt je nach Vokal dunkel oder hell.' : 'Râ, harekesine göre kalın veya ince okunur.'}</small>
      </Rule>
      <Rule number={3} {...ruleState(2)}
        title={de ? 'Drei Lispellaute' : 'Üç peltek harf'}
        description={de ? 'Lege die Zungenspitze leicht zwischen die Vorderzähne.'
          : 'Bu harfleri söylerken dilinin ucunu ön dişlerinin arasına hafifçe değdir.'}>
        <div className="rules-letters" dir="rtl">{LISP_IDS.map(id => tile(id))}</div>
        <small><strong lang="ar">ظ</strong> {de ? 'wird dunkel und lispelnd gesprochen.' : 'hem kalın hem peltek okunur.'}</small>
      </Rule>
      <Rule number={4} {...ruleState(3)}
        title={de ? 'Sechs Buchstaben ohne Anschluss links' : 'Kendinden sonra birleşmeyenler'}
        description={de ? 'Diese sechs verbinden sich nur nach rechts. Tippe auf einen Buchstaben für ein Beispiel.'
          : 'Bu 6 harf sağdan birleşir, soldaki harfle birleşmez. Örneği değiştirmek için bir harfe dokun.'}>
        <div className="rules-letters" dir="rtl">{NON_JOIN_IDS.map(id => tile(id, true))}</div>
        <div className="rules-demo" aria-live="polite">
          <small>{de ? 'Rechts verbunden' : 'Sağdan birleşir'} <strong lang="ar" dir="rtl">{demo.right}</strong></small>
          <small>{de ? 'Links getrennt' : 'Soldan birleşmez'} <strong lang="ar" dir="rtl">{demo.left}</strong></small>
        </div>
      </Rule>
    </div>
  );
}
