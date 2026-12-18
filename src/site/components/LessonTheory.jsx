import React, { useEffect, useRef } from 'react';
import { Volume2 } from 'lucide-react';
import '../styles/site-lesson-reading-topic.css';

export function lessonText(text) {
  return text?.split(/(\p{Script_Extensions=Arabic}+(?:[ \u00a0]+\p{Script_Extensions=Arabic}+)*)/u)
    .map((part, index) => index % 2 === 0 ? part : (
      <bdi key={index} className="font-quran reading-topic-arabic" lang="ar" dir="rtl">
        {part.split(/(\s+)/u).map((word, wordIndex) => wordIndex % 2 === 0 ?
          <span key={wordIndex}>{word}</span> : word)}
      </bdi>
    ));
}

export function TheoryExpression({ text, renderWord = word => word }) {
  return (
    <span className="reading-topic-expression">
      {text.split(/(\s+)/u).map((part, index) => index % 2 === 0 ?
        <span key={index}>{renderWord(part)}</span> : part)}
    </span>
  );
}

export function TheoryTile({ children, onClick, pressed, kind, audioIcon = false }) {
  return (
    <button type="button" className="rules-letter font-quran" lang="ar" dir="rtl" data-kind={kind}
      aria-pressed={pressed} onClick={onClick}>
      {children}
      {audioIcon && <Volume2 className="reading-topic-word-audio" size={14} aria-hidden="true" />}
    </button>
  );
}

export function TheoryFormula({ children, description, example }) {
  return (
    <div className="reading-topic-formula">
      {description && <p>{lessonText(description)}</p>}
      <div className="reading-topic-formula-work">
        <div className="med-equation" dir="rtl">{children}</div>
        {example}
      </div>
    </div>
  );
}

export default function LessonTheory({ title, description, intro, formula, groups,
  exampleLead, note, noteTitle, review }) {
  const content = useRef(null);
  useEffect(() => {
    if (Number.isInteger(review)) {
      content.current.querySelector('[data-review]')?.scrollIntoView({ block: 'nearest' });
    }
  }, [review]);

  return (
    <div ref={content} className="reading-topic-comparison med-rules">
      <section className="reading-topic-rule" data-review={review === 0 || undefined}>
        <div className="reading-topic-explanation">
          <h2>{lessonText(title)}</h2>
          <p>{lessonText(description)}</p>
          {intro}
        </div>
        {formula}
      </section>
      {exampleLead && <p className="reading-topic-example-lead">{lessonText(exampleLead)}</p>}
      <div className="reading-topic-examples" data-count={groups.length}>
        {groups.map(({ title: groupTitle, description: copy, body }, index) => (
          <section className="reading-topic-example" key={groupTitle} data-review={review === index + 1 || undefined}>
            <h2>{lessonText(groupTitle)}</h2>
            {copy && <p>{lessonText(copy)}</p>}
            {body}
          </section>
        ))}
      </div>
      {note && <aside className="reading-topic-note"><h2>{lessonText(noteTitle)}</h2>{note}</aside>}
    </div>
  );
}
