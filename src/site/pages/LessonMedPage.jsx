import React from 'react';
import { Volume2 } from 'lucide-react';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import FocusNavigation from '../components/FocusNavigation.jsx';
import LessonLayout from '../components/LessonLayout.jsx';
import LessonWordTable from '../components/LessonWordTable.jsx';
import LessonTheory, { lessonText, TheoryExpression, TheoryFormula, TheoryTile } from '../components/LessonTheory.jsx';
import { SITE_ACTIVE_LESSONS } from '../data/siteCurriculum.js';
import { MED_LESSONS } from '../data/siteMedData.js';
import useLessonLetterSize from '../utils/useLessonLetterSize.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-med.css';

const MED_LETTERS = Object.values(MED_LESSONS).filter(lesson => lesson.medChar);

function renderMedWord(item) {
  let offset = 0;
  const segments = [];

  // Use the original text so spaces between words and Arabic joining are preserved.
  for (const [index, syllable] of item.syl.entries()) {
    const start = item.word.indexOf(syllable, offset);
    if (start === -1) return item.word;
    if (start > offset) segments.push(item.word.slice(offset, start));
    segments.push(item.medIdx.includes(index)
      ? <span className="lesson-word-highlight" key={index}>{syllable}</span>
      : syllable);
    offset = start + syllable.length;
  }

  return [...segments, item.word.slice(offset)];
}

function MedTheory({ lesson, title, lang = 'tr', speed = 1, theme = 'aqua', effects = true,
  onLangChange, onThemeChange, onEffectsChange }) {
  const de = lang === 'de';
  const { size, controls } = useLessonLetterSize(de);
  const words = new Map(lesson.rows.flat().map(word => [word.id, word]));
  const example = words.get(lesson.formulaResultWordId);

  function play(item) {
    stopCurrentAudio();
    playAudioFile(item.audio, { label: item.word, speed, presentation: 'quiet' });
  }

  function narrate() {
    stopCurrentAudio();
    playAudioFile(lesson.narration[lang] || lesson.narration.tr, {
      label: title + (de ? ' · Erklärung' : ' · Konu Anlatımı'), speed, presentation: 'activity',
    });
  }

  function tile(item) {
    return <TheoryTile key={item.id} audioIcon onClick={() => play(item)}>
      <TheoryExpression text={item.word} />
    </TheoryTile>;
  }

  return (
    <>
      <div className="sf-shell med-theory" style={{ '--sr-ar-size': size + 'px' }}>
        <div className="sf-container">
          <LessonLayout sectionId={1} lang={lang} title={title}
            description={
              <>
                <span>{lessonText(de ? lesson.subDe : lesson.subTr)}</span>
                <span className="med-sign font-quran" lang="ar" aria-hidden="true">{lesson.medChar}</span>
              </>
            }
            settings={
              <SiteSettingsMenu lang={lang} theme={theme} effects={effects}
                fontSize={controls} onLangChange={onLangChange}
                onThemeChange={onThemeChange} onEffectsChange={onEffectsChange} />
            }
            actions={
              <button type="button" className="sr-narrate-btn" onClick={narrate}>
                <Volume2 size={15} aria-hidden="true" />
                <span>{de ? 'Erklärung' : 'Konuyu Dinle'}</span>
              </button>
            }
          >
            <LessonTheory title={de ? 'Wann wird gedehnt?' : 'Ne zaman uzatır?'}
                description={de ? lesson.step1LeadDe : lesson.step1LeadTr}
                intro={<div className="med-letters" dir="rtl">
                  {MED_LETTERS.map(item => (
                    <span key={item.key} className="font-quran" lang="ar" data-current={item === lesson}>{item.medChar}</span>
                  ))}
                </div>}
                formula={<TheoryFormula example={tile(example)}
                  description={de ? 'Tippe auf das Beispiel und höre die Dehnung.' : 'Örneğe dokun ve sesin nasıl uzadığını dinle.'}>
                  <span className="font-quran" lang="ar">{lesson.formulaLeftGlyph}</span>
                  <span aria-hidden="true">+</span>
                  <span className="font-quran" lang="ar">{lesson.formulaRightGlyph}</span>
                  <span aria-hidden="true">=</span>
                  <span className="font-quran is-result" lang="ar">{example.syl[0]}</span>
                </TheoryFormula>}
                exampleLead={de ? lesson.step2LeadDe : lesson.step2LeadTr}
                groups={[
                  { title: de ? lesson.thinGroupDe : lesson.thinGroupTr,
                    body: <div className="rules-letters" dir="rtl">{lesson.thinSampleIds.map(id => tile(words.get(id)))}</div> },
                  { title: de ? lesson.thickGroupDe : lesson.thickGroupTr,
                    body: <div className="rules-letters" dir="rtl">{lesson.thickSampleIds.map(id => tile(words.get(id)))}</div> },
                ]}
                noteTitle={de ? 'Eine Alif-Länge' : 'Bir elif miktarı'}
                note={<>
                  <p>{de ? 'Verlängere den Laut gleichmäßig über zwei Zählzeiten.' : 'Sesi iki vuruş boyunca kesmeden uzat.'}</p>
                  <div className="med-rhythm" aria-hidden="true"><span /><i /><span /></div>
                  {lesson.noteTr && <small>{lessonText(de ? lesson.noteDe : lesson.noteTr)}</small>}
                </>} />
          </LessonLayout>
        </div>
      </div>
      <FocusNavigation />
    </>
  );
}

export default function LessonMedPage({ medKey = 'elif', practice = false, ...props }) {
  const lesson = MED_LESSONS[medKey];
  const route = '/ders/med/' + medKey + (practice && medKey !== 'ornekler' ? '/okuma' : '');
  const entry = SITE_ACTIVE_LESSONS.find(item => item.route === route);
  const title = props.lang === 'de' ? entry.nameDe : entry.nameTr;

  if (practice) {
    return <LessonWordTable {...props} title={title} originalRows={lesson.rows}
      renderWord={renderMedWord} packRowsOnMobile />;
  }

  return <MedTheory {...props} lesson={lesson} title={title} />;
}
