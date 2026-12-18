import React from 'react';
import LessonTheory, { TheoryTile } from './LessonTheory.jsx';

export default function VowelRulesOverview({ de, lesson, playLetter }) {
  const letterById = id => lesson.letters.find(letter => letter.id === id);

  function tile(letter) {
    return (
      <TheoryTile key={letter.id} kind={letter.kind} onClick={() => playLetter(letter)}>
        {letter.char}
      </TheoryTile>
    );
  }

  return (
    <LessonTheory
        title={de ? lesson.step1TitleDe : lesson.step1TitleTr}
        description={de ? lesson.step1LeadDe : lesson.step1LeadTr}
        intro={<>
          <div className="rules-letters" dir="rtl">{[2, 7].map(id => tile(letterById(id)))}</div>
          <small>{de ? 'Tippe die Buchstaben an und höre zu.' : 'Sesini duymak için harflere dokun.'}</small>
        </>}
        groups={[
          {
            title: de ? 'Dunkle und helle Buchstaben' : 'Kalın ve ince harfler',
            description: de ? lesson.ruleDescDe : lesson.ruleDescTr,
            body: <div className="rules-letters" dir="rtl">
              {lesson.letters.filter(letter => letter.kind === 'thick').map(tile)}
            </div>,
          },
          {
            title: de ? 'Helle und dunkle Laute vergleichen' : 'İnce ve kalın sesleri karşılaştır',
            description: de ? 'Höre die beiden Buchstaben in jedem Paar.' : 'Ses farkını duymak için her çiftteki iki harfe sırayla dokun.',
            body: <div className="sf-rule-pairs">
              {lesson.contrastPairs.map(pair => (
                <div className="rules-letters" key={pair.id}>
                  {tile(letterById(pair.thinId))}
                  <span aria-hidden="true">↔</span>
                  {tile(letterById(pair.thickId))}
                </div>
              ))}
            </div>,
          },
          {
            title: de ? lesson.raTitleDe : lesson.raTitleTr,
            description: de ? lesson.raDescDe : lesson.raDescTr,
            body: <div className="rules-letters" dir="rtl">{tile(letterById(10))}</div>,
          },
        ]} />
  );
}
