import React, { useId } from 'react';
import { ArrowRight, Check, ChevronDown, Circle, CircleDot, Clock, Play } from 'lucide-react';
import { getLessonStatus, getTopicProgressSummary } from '../utils/siteProgress.js';
import { nextChild } from '../utils/topicTree.js';
import '../styles/topic-tree.css';

export default function TopicBranch({ topic, de, showAll, open, progress, onToggle, onStart, path, matches }) {
  const branchId = useId();
  const grouped = Boolean(topic.subtopics?.length && topic.active);
  const summary = getTopicProgressSummary(topic, progress);
  const next = grouped && nextChild(topic, progress);
  const name = item => de ? item.nameDe : item.nameTr;
  const number = (showAll ? topic.sectionId + '.' : '') + String(topic.lessonNumber).padStart(2, '0');
  const toggle = event => {
    const button = event.currentTarget;
    onToggle();
    if (!open) requestAnimationFrame(() => {
      const row = button.parentElement;
      if (!row) return;
      const list = row.closest('.sdi-list');
      const available = list?.clientHeight || window.innerHeight;
      row.scrollIntoView({ block: row.offsetHeight > available ? 'start' : 'nearest' });
    });
  };
  const current = item => path && item.route === path ? 'page' : undefined;
  const doneText = de ? 'Abgeschlossen' : 'Tamamlandı';
  const soon = <span className="tt-note"><Clock size={14}/>{de ? 'Bald' : 'Yakında'}</span>;

  return (
    <li className="tt-topic">
      <button type="button" className="tt-head" disabled={!topic.active}
        aria-expanded={grouped ? open : undefined} aria-controls={grouped && open ? branchId : undefined}
        aria-current={grouped ? undefined : current(topic)} data-lesson={grouped ? topic.hubRoute : topic.route}
        onClick={grouped ? toggle : () => onStart(topic)}>
        <span className="tt-ring" style={{ '--percent': summary.pct + '%' }}><span>{number}</span></span>
        <span className="tt-title">{name(topic)}</span>
        {!topic.active ? soon : grouped ? (
          <span className="tt-count">
            {summary.status === 'done' && <Check size={15} aria-label={doneText}/>}
            {summary.status === 'idle' ? summary.total + (de ? ' Lektionen' : ' ders') : summary.done + '/' + summary.total}
            <ChevronDown size={16} aria-hidden="true"/>
          </span>
        ) : <>
          {summary.status === 'done' && <Check className="tt-done" size={19} aria-label={doneText}/>}
          {summary.status === 'prog' && <CircleDot size={16} aria-label={de ? 'In Arbeit' : 'Devam ediyor'}/>}
          <ArrowRight size={17} aria-hidden="true"/>
        </>}
      </button>
      {grouped && open && (
        <div id={branchId}>
          <ol className="tt-children">
            {(matches || topic.subtopics).map(child => {
              const status = getLessonStatus(child.route, progress);
              const suggested = next?.route === child.route;
              const Icon = status === 'done' ? Check : suggested ? Play : status === 'prog' ? CircleDot : Circle;
              return (
                <li key={child.id}>
                  <button type="button" className={'tt-child' + (suggested ? ' tt-next' : '')}
                    data-lesson={child.route} disabled={!child.active} aria-current={current(child)}
                    onClick={() => onStart(child)}>
                    <Icon size={18} className={status === 'done' ? 'tt-done' : undefined}
                      aria-label={status === 'done' ? doneText : undefined} fill={suggested ? 'currentColor' : 'none'}/>
                    <span className="tt-title">{name(child)}</span>
                    {!child.active ? soon : current(child)
                      ? <span className="tt-note">{de ? 'Aktuell' : 'Buradasın'}</span>
                      : suggested && <span className="tt-go">{summary.status === 'idle'
                        ? (de ? 'Start' : 'Başla') : (de ? 'Weiter' : 'Devam')}</span>}
                  </button>
                </li>
              );
            })}
          </ol>
          {topic.hubRoute && <button className="tt-hub" type="button"
            onClick={() => onStart({ ...topic, route: topic.hubRoute })}>
            {de ? 'Zum Thema' : 'Konuya git'} <ArrowRight size={15}/>
          </button>}
        </div>
      )}
    </li>
  );
}
