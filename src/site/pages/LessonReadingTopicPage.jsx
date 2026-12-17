import React from 'react';
import { Volume2 } from 'lucide-react';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { playAudioFile, stopCurrentAudio } from '../../utils/audioPlayer.js';
import FocusNavigation from '../components/FocusNavigation.jsx';
import { Rule } from '../components/LetterRulesOverview.jsx';
import LessonLayout from '../components/LessonLayout.jsx';
import { highlightArabicClusters } from '../components/LessonWordHighlight.jsx';
import LessonWordTable from '../components/LessonWordTable.jsx';
import VowelMark from '../components/VowelMark.jsx';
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

function lessonText(text) {
  return text?.split(/(\p{Script_Extensions=Arabic}+(?:[ \u00a0]+\p{Script_Extensions=Arabic}+)*)/u)
    .map((part, index) => index % 2 === 0 ? part : (
      <bdi key={index} className="font-quran reading-topic-arabic" lang="ar" dir="rtl">
        {part.split(/(\s+)/u).map((word, wordIndex) => wordIndex % 2 === 0 ?
          <span key={wordIndex}>{word}</span> : word)}
      </bdi>
    ));
}

function ExampleGroup({ title, description, children }) {
  return (
    <section className="reading-topic-example">
      <h2>{lessonText(title)}</h2>
      {description && <p>{lessonText(description)}</p>}
      {children}
    </section>
  );
}

function exampleText(word, marks) {
  return (
    <span className="reading-topic-expression">
      {word.split(/(\s+)/u).map((part, index) => index % 2 === 0 ?
        <span key={index}>{renderArabic(part, marks)}</span> : part)}
    </span>
  );
}

function Theory({ topic, settings }) {
  const { lang, speed } = settings;
  const { lesson, reading, tenvin, sign, marks, comparisonColumns } = topic;
  const de = lang === 'de';
  const comparisonLayout = topic.key !== 'hemze';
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
        aria-label={comparisonLayout ? `${de ? 'Anhören' : 'Dinle'} · ${item.word}` : undefined}
        onClick={() => play(item.audio, item.word)}>
        {exampleText(item.word, marks)}
        {comparisonLayout && <Volume2 className="reading-topic-word-audio" size={14} aria-hidden="true" />}
      </button>
    );
  }

  function rule(number, heading, description, body) {
    return <Rule key={number} number={number} title={lessonText(heading)} description={lessonText(description)}
      expanded={expanded === number} onToggle={() => setExpanded(current => current === number ? null : number)}>{body}</Rule>;
  }

  function tiles(words) {
    return <div className="rules-letters" dir="rtl">{words.map(tile)}</div>;
  }

  function glyph(word) {
    return <span lang="ar" dir="rtl" className="font-quran">{exampleText(word, marks)}</span>;
  }

  const summary = localized(lesson, tenvin ? 'step1Lead' : lesson.introBannerTr ? 'introBanner' : 'ruleLead');
  const sample = items.get(lesson.formulaResultWordId);
  const doubleFetha = tenvin && topic.key === 'ustun';
  const ruleTitle = de ? 'Die Regel kennenlernen' : 'Kuralı tanı';
  const noteTitle = de ? 'Beim Lesen beachten' : 'Okurken dikkat et';
  const formula = tenvin && (
    <div className="med-equation" dir="rtl">
      {glyph(lesson.formulaLeftGlyph)}<span aria-hidden="true">+</span>
      {glyph(lesson.formulaRightGlyph)}<span aria-hidden="true">=</span>
      {glyph(sample.syl.at(-1))}
    </div>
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
        data-comparison-layout={comparisonLayout || undefined} style={{ '--sr-ar-size': size + 'px' }}>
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
            {comparisonLayout ? (
              <div className="reading-topic-comparison med-rules">
                <section className="reading-topic-rule">
                  <div>
                    <h2>{ruleTitle}</h2>
                    <p>{lessonText(summary)}</p>
                    {rhythm}
                  </div>
                  {formula}
                </section>
                <div className="reading-topic-examples" data-paired={exampleGroups.length > 1 || undefined}>
                  {exampleGroups.map(({ title, description, body }) =>
                    <ExampleGroup key={title} title={title} description={description}>{body}</ExampleGroup>)}
                </div>
                {tenvin && lesson.noteTr && (
                  <aside className="reading-topic-note">
                    <h2>{noteTitle}</h2>
                    <p>{lessonText(localized(lesson, 'note'))}</p>
                  </aside>
                )}
              </div>
            ) : (
              <div className="rules-overview med-rules reading-topic-rules" data-comparison-columns={comparisonColumns}>
                {rule(1, ruleTitle, summary)}
                {exampleGroups.map(({ title, description, body }, index) => rule(index + 2, title, description, body))}
              </div>
            )}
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
