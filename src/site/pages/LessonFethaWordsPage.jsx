import React from 'react';
import LessonWordTable from '../components/LessonWordTable.jsx';
import { VOWEL_LESSONS } from '../data/siteVowelsData.js';

const THICK_SET = new Set(['خ', 'ص', 'ض', 'ط', 'ظ', 'غ', 'ق']);
const VOWEL_MARKS = new Set(['َ', 'ِ', 'ُ']);

function renderColoredArabic(text) {
  const chars = Array.from(text);
  const chunks = [];
  for (let i = 0; i < chars.length; i += 1) {
    const base = chars[i];
    const mark = VOWEL_MARKS.has(chars[i + 1]) ? chars[i + 1] : '';
    if (mark) i += 1;
    const chunk = base + mark;
    const cls = THICK_SET.has(base)
      ? 'sm-ar-thick'
      : base === 'ر'
        ? 'sm-ar-ra'
        : undefined;
    chunks.push(
      cls ? (
        <span key={i} className={cls}>
          {chunk}
        </span>
      ) : (
        <React.Fragment key={i}>{chunk}</React.Fragment>
      )
    );
  }
  return chunks;
}

const renderWord = item => renderColoredArabic(item.word);

export default function LessonFethaWordsPage({ vowelKey = 'ustun', ...props }) {
  const lesson = VOWEL_LESSONS[vowelKey];
  return <LessonWordTable {...props} title={props.lang === 'de' ? lesson.wordsTitleDe : lesson.wordsTitleTr}
    originalRows={lesson.wordRows} renderWord={renderWord} />;
}
