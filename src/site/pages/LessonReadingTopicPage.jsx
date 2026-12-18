import React from 'react';
import { Volume2 } from 'lucide-react';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import FocusNavigation from '../components/FocusNavigation.jsx';
import LessonLayout from '../components/LessonLayout.jsx';
import LessonTheory, { lessonText, TheoryExpression, TheoryFormula, TheoryTile } from '../components/LessonTheory.jsx';
import { highlightArabicClusters } from '../components/LessonWordHighlight.jsx';
import LessonWordTable from '../components/LessonWordTable.jsx';
import VowelMark from '../components/VowelMark.jsx';
import useLessonLetterSize from '../utils/useLessonLetterSize.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-med.css';

function renderArabic(word, targets) {
  if (!targets) return word;
  return highlightArabicClusters(word, cluster => [...targets].some(mark => cluster.includes(mark)));
}

function Theory({ topic, settings }) {
  const { lang, speed } = settings;
  const { lesson, reading, tenvin, sign, marks } = topic;
  const de = lang === 'de';
  const localized = (item, key) => item[key + (de ? 'De' : 'Tr')];
  const title = localized(topic, 'name');
  const { size, controls } = useLessonLetterSize(de);
  const items = new Map(lesson.rows.flat().map(item => [item.id, item]));

  function play(audio, label, presentation = 'quiet') {
    if (!audio) return;
    stopCurrentAudio();
    playAudioFile(audio, { label, presentation, speed });
  }

  function tile(item) {
    if (!item) return null;
    return (
      <TheoryTile key={item.id} audioIcon onClick={() => play(item.audio, item.word)}>
        <TheoryExpression text={item.word} renderWord={word => renderArabic(word, marks)} />
      </TheoryTile>
    );
  }

  function tiles(words) {
    return <div className="rules-letters" dir="rtl">{words.map(tile)}</div>;
  }

  function glyph(word) {
    return <span lang="ar" dir="rtl" className="font-quran">
      <TheoryExpression text={word} renderWord={part => renderArabic(part, marks)} />
    </span>;
  }

  const summary = localized(lesson, tenvin ? 'step1Lead' : lesson.introBannerTr ? 'introBanner' : 'ruleLead');
  const sample = items.get(lesson.formulaResultWordId);
  const doubleFetha = tenvin && topic.key === 'ustun';
  const ruleTitle = de ? 'Die Regel kennenlernen' : 'Kuralı tanı';
  const noteTitle = de ? 'Beim Lesen beachten' : 'Okurken dikkat et';
  const formula = tenvin && (
    <TheoryFormula>
      {glyph(lesson.formulaLeftGlyph)}<span aria-hidden="true">+</span>
      {glyph(lesson.formulaRightGlyph)}<span aria-hidden="true">=</span>
      {glyph(sample.syl.at(-1))}
    </TheoryFormula>
  );
  const rhythm = lesson.rhythmTr && (
    <small className="reading-topic-rhythm">
      {localized(lesson, 'rhythm').split(':')[0]}
      <span className="reading-topic-beats" aria-hidden="true"><i /><i /><i /><i /></span>
    </small>
  );
  const exampleGroups = tenvin ? [
    { title: localized(lesson, 'thinGroup'), description: localized(lesson, 'step2Lead'), body: tiles(lesson.thinSampleIds.map(id => items.get(id))) },
    { title: localized(lesson, 'thickGroup'), body: tiles(lesson.thickSampleIds.map(id => items.get(id))) },
  ] : lesson.ruleCards?.map(card => {
    const title = localized(card, 'tag');
    return {
      title,
      description: localized(card, 'desc'),
      body: <>
        <div className="med-letters" dir="rtl">
          {card.glyph && glyph(card.glyph)}
          {card.letters?.map(letter => <span className="font-quran" lang="ar" key={letter}>{letter}</span>)}
          {card.staticSamples?.map(word => <React.Fragment key={word}>{glyph(word)}</React.Fragment>)}
        </div>
        {card.sampleIds?.length > 0 && tiles(card.sampleIds.map(id => items.get(id)))}
        {card.audio && <button className="sr-narrate-btn reading-topic-inline-audio" type="button"
          aria-label={(de ? 'Anhören: ' : 'Dinle: ') + title}
          onClick={() => play(card.audio[lang] || card.audio.tr, title)}>
          <Volume2 size={15} aria-hidden="true" />{de ? 'Anhören' : 'Dinle'}
        </button>}
      </>,
    };
  }) ?? [{
    title: de ? 'Einzelne Laute hören' : 'Harfleri ayrı ayrı dinle',
    description: de ? 'Tippe auf eine Buchstabengruppe.' : 'Gruba dokun ve harflerin adlarını sırayla dinle.',
    body: tiles(reading.rows[0]),
  }];
  return (
    <>
      <div className="sf-shell med-theory reading-topic-theory" data-vector-sign={doubleFetha || undefined}
        style={{ '--sr-ar-size': size + 'px' }}>
        <div className="sf-container">
          <LessonLayout sectionId={1} lang={lang} title={title}
            description={<>
              <span>{lessonText(localized(lesson, 'sub'))}</span>
              {doubleFetha ? <VowelMark vowelKey="iki-ustun" /> :
                <span className="med-sign font-quran" lang="ar" aria-hidden="true">{sign}</span>}
            </>}
            settings={<SiteSettingsMenu {...settings} fontSize={controls} />}
            actions={lesson.narration && (
              <button type="button" className="sr-narrate-btn" aria-label={de ? 'Erklärung anhören' : 'Konuyu Dinle'}
                onClick={() => play(lesson.narration[lang] || lesson.narration.tr, title, 'activity')}>
                <Volume2 size={15} aria-hidden="true" /><span>{de ? 'Erklärung' : 'Konuyu Dinle'}</span>
              </button>
            )}>
            <LessonTheory title={ruleTitle} description={summary} intro={rhythm} formula={formula}
              groups={exampleGroups} noteTitle={noteTitle}
              note={tenvin && lesson.noteTr && <p>{lessonText(localized(lesson, 'note'))}</p>} />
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
