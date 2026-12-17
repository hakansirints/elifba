import React from 'react';
import { Rule } from './LetterRulesOverview.jsx';
import { useLessonState } from '../utils/lessonState.js';
import { fethaById, FETHA_LETTERS } from '../data/siteFethaData.js';

export default function FethaRulesOverview({ de, lesson, playLetter }) {
  const [expandedRule, setExpandedRule] = useLessonState('expandedRule', 0);

  function ruleState(index) {
    return {
      expanded: expandedRule === index,
      onToggle: () => setExpandedRule(current => current === index ? null : index),
    };
  }

  function tile(letter) {
    return (
      <button key={letter.id} type="button" className="rules-letter font-quran"
        data-kind={letter.kind} lang="ar" dir="rtl" onClick={() => playLetter(letter)}>
        {letter.char}
      </button>
    );
  }

  return (
    <div className="rules-overview sf-rules-overview">
      <Rule number={1} {...ruleState(0)}
        title={de ? lesson.step1TitleDe : lesson.step1TitleTr}
        description={de ? lesson.step1LeadDe : lesson.step1LeadTr}>
        <div className="rules-letters" dir="rtl">{[2, 7].map(id => tile(fethaById(id)))}</div>
        <small>{de ? 'Tippe die Buchstaben an und höre zu.' : 'Sesini duymak için harflere dokun.'}</small>
      </Rule>
      <Rule number={2} {...ruleState(1)}
        title={de ? 'Dunkle und helle Buchstaben' : 'Kalın ve ince harfler'}
        description={de ? lesson.ruleDescDe : lesson.ruleDescTr}>
        <div className="rules-letters" dir="rtl">
          {FETHA_LETTERS.filter(letter => letter.kind === 'thick').map(tile)}
        </div>
      </Rule>
      <Rule number={3} {...ruleState(2)}
        title={de ? 'Helle und dunkle Laute vergleichen' : 'İnce ve kalın sesleri karşılaştır'}
        description={de ? 'Höre die beiden Buchstaben in jedem Paar.' : 'Ses farkını duymak için her çiftteki iki harfe sırayla dokun.'}>
        <div className="sf-rule-pairs">
          {lesson.contrastPairs.map(pair => (
            <div className="rules-letters" key={pair.id}>
              {tile(fethaById(pair.thinId))}
              <span aria-hidden="true">↔</span>
              {tile(fethaById(pair.thickId))}
            </div>
          ))}
        </div>
      </Rule>
      <Rule number={4} {...ruleState(3)}
        title={de ? 'Ra mit Fetha' : 'Râ harfinin üstünlü okunuşu'}
        description={de ? lesson.raDescDe : lesson.raDescTr}>
        <div className="rules-letters" dir="rtl">{tile(fethaById(10))}</div>
      </Rule>
    </div>
  );
}
