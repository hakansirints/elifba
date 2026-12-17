import React from 'react';
import { Volume2 } from 'lucide-react';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import FocusNavigation from '../components/FocusNavigation.jsx';
import { Rule } from '../components/LetterRulesOverview.jsx';
import LessonLayout from '../components/LessonLayout.jsx';
import { highlightArabicClusters } from '../components/LessonWordHighlight.jsx';
import LessonWordTable from '../components/LessonWordTable.jsx';
import { useLessonState } from '../utils/lessonState.js';
import useLessonLetterSize from '../utils/useLessonLetterSize.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-med.css';
import '../styles/site-lesson-reading-topic.css';

function renderArabic(word, targets) {
  if (!targets) return word;
  return highlightArabicClusters(word, cluster => [...targets].some(mark => cluster.includes(mark)));
}

function Theory({ topic, settings }) {
  const { lang, speed } = settings;
  const { lesson, reading, tenvin, sign, marks, comparisonColumns } = topic;
  const de = lang === 'de';
  const localized = (item, key) => item[key + (de ? 'De' : 'Tr')];
  const title = localized(topic, 'name');
  const { size, controls } = useLessonLetterSize(de);
  const [expanded, setExpanded] = useLessonState('expandedReadingTopicRule', 1);
  const items = new Map(lesson.rows.flat().map(item => [item.id, item]));

  function play(audio, label, presentation = 'quiet') {
    if (!audio) return;
    stopCurrentAudio();
    playAudioFile(audio, { label, presentation, speed });
  }

  function tile(item) {
    if (!item) return null;
    return (
      <button className="rules-letter font-quran" key={item.id} type="button" lang="ar" dir="rtl"
        onClick={() => play(item.audio, item.word)}>
        <span>{renderArabic(item.word, marks)}</span>
      </button>
    );
  }

  function rule(number, heading, description, body) {
    return <Rule key={number} number={number} title={heading} description={description}
      expanded={expanded === number} onToggle={() => setExpanded(current => current === number ? null : number)}>{body}</Rule>;
  }

  function tiles(words) {
    return <div className="rules-letters" dir="rtl">{words.map(tile)}</div>;
  }

  function glyph(word) {
    return <span lang="ar" dir="rtl" className="font-quran"><span>{renderArabic(word, marks)}</span></span>;
  }

  const summary = localized(lesson, tenvin ? 'step1Lead' : lesson.introBannerTr ? 'introBanner' : 'ruleLead');
  const sample = items.get(lesson.formulaResultWordId);
  return (
    <>
      <div className="sf-shell med-theory reading-topic-theory" style={{ '--sr-ar-size': size + 'px' }}>
        <div className="sf-container">
          <LessonLayout sectionId={1} lang={lang} title={title}
            description={<><span>{localized(lesson, 'sub')}</span><span className="med-sign font-quran" lang="ar" aria-hidden="true">{sign}</span></>}
            settings={<SiteSettingsMenu {...settings} fontSize={controls} />}
            actions={lesson.narration && (
              <button type="button" className="sr-narrate-btn" aria-label={de ? 'Erklärung anhören' : 'Konuyu Dinle'}
                onClick={() => play(lesson.narration[lang] || lesson.narration.tr, title, 'activity')}>
                <Volume2 size={15} aria-hidden="true" /><span>{de ? 'Erklärung' : 'Konuyu Dinle'}</span>
              </button>
            )}>
            <div className="rules-overview med-rules reading-topic-rules" data-comparison-columns={comparisonColumns}>
              {rule(1, de ? 'Die Regel kennenlernen' : 'Kuralı tanı', summary, (
                <>
                  {tenvin && (
                    <div className="med-equation" dir="rtl">
                      {glyph(lesson.formulaLeftGlyph)}<span aria-hidden="true">+</span>
                      {glyph(lesson.formulaRightGlyph)}<span aria-hidden="true">=</span>
                      {glyph(sample.syl.at(-1))}
                    </div>
                  )}
                  {lesson.rhythmTr && <small>{localized(lesson, 'rhythm')}</small>}
                </>
              ))}
              {tenvin && rule(2, localized(lesson, 'step2Title'), localized(lesson, 'step2Lead'), (
                <div className="med-samples">
                  <div><strong>{localized(lesson, 'thinGroup')}</strong>{tiles(lesson.thinSampleIds.map(id => items.get(id)))}</div>
                  <div><strong>{localized(lesson, 'thickGroup')}</strong>{tiles(lesson.thickSampleIds.map(id => items.get(id)))}</div>
                </div>
              ))}
              {lesson.ruleCards?.map((card, index) => rule(index + 2, localized(card, 'tag'), localized(card, 'desc'), (
                <>
                  <div className="med-letters" dir="rtl">
                    {card.glyph && glyph(card.glyph)}
                    {card.letters?.map(letter => <span className="font-quran" lang="ar" key={letter}>{letter}</span>)}
                    {card.staticSamples?.map(word => <span className="font-quran" lang="ar" key={word}>{renderArabic(word, marks)}</span>)}
                  </div>
                  {tiles((card.sampleIds || []).map(id => items.get(id)))}
                  {card.audio && <button className="sr-narrate-btn reading-topic-inline-audio" type="button"
                    aria-label={(de ? 'Anhören: ' : 'Dinle: ') + localized(card, 'tag')}
                    onClick={() => play(card.audio[lang] || card.audio.tr, localized(card, 'tag'))}>
                    <Volume2 size={15} aria-hidden="true" />{de ? 'Anhören' : 'Dinle'}
                  </button>}
                </>
              )))}
              {tenvin && lesson.noteTr && rule(3, de ? 'Beim Lesen beachten' : 'Okurken dikkat et', localized(lesson, 'note'))}
              {!lesson.ruleCards && !tenvin && rule(2, de ? 'Einzelne Laute hören' : 'Harfleri ayrı ayrı dinle',
                de ? 'Tippe auf eine Buchstabengruppe.' : 'Gruba dokun ve harflerin adlarını sırayla dinle.', tiles(reading.rows[0]))}
            </div>
          </LessonLayout>
        </div>
      </div>
      <FocusNavigation />
    </>
  );
}

export default function LessonReadingTopicPage({ topic, ...settings }) {
  if (topic.practice) {
    return (
      <LessonWordTable {...settings} title={settings.lang === 'de' ? topic.nameDe : topic.nameTr}
        originalRows={topic.reading.rows} renderWord={item => renderArabic(item.word, topic.marks)}
        wideWords={topic.wideWords} groupedReading={topic.groupedReading} packRowsOnMobile />
    );
  }
  return <Theory topic={topic} settings={settings} />;
}
