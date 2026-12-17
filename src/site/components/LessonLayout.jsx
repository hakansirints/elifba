import React, { useId } from 'react';
import { SITE_MAIN_SECTIONS } from '../data/siteCurriculum.js';

export function LessonHeading({ title, description, id, as: Heading = 'h1' }) {
  return (
    <div className="lesson-inline-description">
      <Heading id={id}>{title}</Heading>
      {description && <p>{description}</p>}
    </div>
  );
}

export default function LessonLayout({
  sectionId, lang, title, description, settings, actions, children,
}) {
  const titleId = useId();
  const section = SITE_MAIN_SECTIONS.find(item => item.id === sectionId);
  const de = lang === 'de';

  return (
    <>
      <header className="lesson-section-bar">
        <div className="lesson-section-titles">
          <div className="lesson-section-name">{de ? section.titleDe : section.titleTr}</div>
          <h1 className="lesson-topic-title" id={titleId}>{title}</h1>
        </div>
        {settings}
      </header>
      <section className="lesson-content-card" aria-labelledby={titleId}>
        {(description || actions) && (
          <div className="lesson-content-heading">
            {description && <p className="lesson-description">{description}</p>}
            {actions}
          </div>
        )}
        {children}
      </section>
    </>
  );
}
