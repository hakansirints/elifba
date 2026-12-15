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
  sectionId, lang, title, description, settings, actions, actionsBelow = false, children,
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
        <div className={`lesson-content-heading${actionsBelow ? ' lesson-content-heading--stacked' : ''}`}>
          <LessonHeading id={titleId} title={title} description={description} />
          {actions}
        </div>
        {children}
      </section>
    </>
  );
}
