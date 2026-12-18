import React from 'react';
import { THICK_IDS, LISP_IDS, NON_JOIN_IDS, letterById } from '../../data/alphabetData.js';
import { useLessonState } from '../utils/lessonState.js';
import LessonTheory, { TheoryFormula, TheoryTile } from './LessonTheory.jsx';

const NON_JOIN_DEMOS = {
  1: { right: 'بَـا', left: 'ا ب' },
  8: { right: 'بَـد', left: 'د ب' },
  9: { right: 'بَـذ', left: 'ذ ب' },
  10: { right: 'بَـر', left: 'ر ب' },
  11: { right: 'بَـز', left: 'ز ب' },
  26: { right: 'بَـو', left: 'و ب' },
};

export default function LetterRulesOverview({ de, playLetter }) {
  const [selected, setSelected] = useLessonState('selectedNonJoinId', 8);
  const review = history.state?.reviewRule;
  const demo = NON_JOIN_DEMOS[selected];

  function tile(id, selectable = false) {
    const letter = letterById(id);
    return (
      <TheoryTile key={id} kind={letter.kind}
        pressed={selectable ? selected === id : undefined}
        onClick={() => {
          if (selectable) setSelected(id);
          playLetter(letter);
        }}>
        {letter.char}
      </TheoryTile>
    );
  }

  return (
    <LessonTheory review={review}
        title={de ? 'Das Koran-Alphabet besteht aus 28 Buchstaben.' : "Kur'an-ı Kerîm alfabesi 28 harften oluşmaktadır."}
        description={de ? 'Lam-Alif (لا) besteht aus Lam und Alif und zählt nicht als eigener Buchstabe.'
          : 'Lâmelif (لا), Lâm ve Elif’in birleşimidir. Alfabede ayrı bir harf olarak sayılmaz.'}
        formula={<TheoryFormula description={de ? 'Tippe die drei Zeichen an und höre zu.' : 'Lâm, Elif ve Lâmelif’e dokunarak dinle.'}>
          {tile(23)}<span aria-hidden="true">+</span>{tile(1)}<span aria-hidden="true">=</span>{tile(28)}
        </TheoryFormula>}
        groups={[
          {
            title: de ? 'Dunkle und helle Buchstaben' : 'Kalın ve ince harfler',
            description: de ? 'Diese sieben Buchstaben werden dunkel ausgesprochen, 20 weitere hell.'
              : 'Bu 7 harf kalın okunur. Diğer harflerin 20’si ince okunur.',
            body: <>
              <div className="rules-letters" dir="rtl">{THICK_IDS.map(id => tile(id))}</div>
              <small className="rules-demo">{tile(10)} {de ? 'Ra klingt je nach Vokal dunkel oder hell.' : 'Râ, harekesine göre kalın veya ince okunur.'}</small>
            </>,
          },
          {
            title: de ? 'Drei Lispellaute' : 'Üç peltek harf',
            description: de ? 'Lege die Zungenspitze leicht zwischen die Vorderzähne.'
              : 'Bu harfleri söylerken dilinin ucunu ön dişlerinin arasına hafifçe değdir.',
            body: <>
              <div className="rules-letters" dir="rtl">{LISP_IDS.map(id => tile(id))}</div>
              <small><bdi className="font-quran reading-topic-arabic" lang="ar" dir="rtl">ظ</bdi>{' '}
                {de ? 'wird dunkel und lispelnd gesprochen.' : 'hem kalın hem peltek okunur.'}</small>
            </>,
          },
          {
            title: de ? 'Sechs Buchstaben ohne Anschluss links' : 'Kendinden sonra birleşmeyenler',
            description: de ? 'Diese sechs verbinden sich nur nach rechts. Tippe auf einen Buchstaben für ein Beispiel.'
              : 'Bu 6 harf sağdan birleşir, soldaki harfle birleşmez. Örneği değiştirmek için bir harfe dokun.',
            body: <>
              <div className="rules-letters" dir="rtl">{NON_JOIN_IDS.map(id => tile(id, true))}</div>
              <div className="rules-demo" aria-live="polite">
                <small>{de ? 'Rechts verbunden' : 'Sağdan birleşir'} <bdi className="font-quran reading-topic-arabic" lang="ar" dir="rtl">{demo.right}</bdi></small>
                <small>{de ? 'Links getrennt' : 'Soldan birleşmez'} <bdi className="font-quran reading-topic-arabic" lang="ar" dir="rtl">{demo.left}</bdi></small>
              </div>
            </>,
          },
        ]} />
  );
}
