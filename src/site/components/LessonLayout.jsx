import React, { useId } from 'react';
import { SITE_MAIN_SECTIONS } from '../data/siteCurriculum.js';

export default function LessonLayout({
  sectionId, lang, title, description, inlineDescription = false, settings, actions, children,
}) {
  const titleId = useId();
  const section = SITE_MAIN_SECTIONS.find(item => item.id === sectionId);
  const de = lang === 'de';

  return (
    <>
      <header className="lesson-section-bar">
        <div className="lesson-section-name">{de ? section.titleDe : section.titleTr}</div>
        {settings}
      </header>
      <section className="lesson-content-card" aria-labelledby={titleId}>
        <div className="lesson-content-heading">
          <div className={inlineDescription ? 'lesson-inline-description' : undefined}>
            <h1 id={titleId}>{title}</h1>
            {description && <p>{description}</p>}
          </div>
          {actions}
        </div>
        {children}
      </section>
    </>
  );
}
