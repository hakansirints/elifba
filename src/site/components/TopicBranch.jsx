import React, { useId } from 'react';
import { ArrowRight, Check, ChevronDown, Circle, CircleDot, Clock, Play } from 'lucide-react';
import { topicMenu } from '../utils/topicTree.js';
import '../styles/topic-tree.css';

export default function TopicBranch({ topic, de, showAll, open, progress, onToggle, onStart, path, matches }) {
  const branchId = useId();
  const menu = topicMenu(topic, progress, matches);
  const grouped = menu.entries.length > 1 && topic.active;
  const first = menu.entries[0];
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
  const current = item => item.subtopics.some(step => step.route === path) ? 'page' : undefined;
  const start = item => onStart({ ...item, route: item.resumeRoute });
  const doneText = de ? 'Abgeschlossen' : 'Tamamlandı';
  const soon = <span className="tt-note"><Clock size={14}/>{de ? 'Bald' : 'Yakında'}</span>;

  return (
    <li className="tt-topic">
      <button type="button" className="tt-head" disabled={!topic.active}
        aria-expanded={grouped ? open : undefined} aria-controls={grouped && open ? branchId : undefined}
        aria-current={grouped ? undefined : current(first)} data-lesson={grouped ? topic.hubRoute : first.resumeRoute}
        onClick={grouped ? toggle : () => start(first)}>
        <span className="tt-ring" style={{ '--percent': menu.pct + '%' }}><span>{number}</span></span>
        <span className="tt-title">{name(topic)}</span>
        {!topic.active ? soon : grouped ? (
          <span className="tt-count">
            {menu.status === 'done' && <Check size={15} aria-label={doneText}/>}
            {menu.done}/{menu.total}
            <ChevronDown size={16} aria-hidden="true"/>
          </span>
        ) : <>
          {menu.status === 'done' && <Check className="tt-done" size={19} aria-label={doneText}/>}
          {menu.status === 'prog' && <span className="tt-go">{de ? 'Weiter' : 'Devam et'}</span>}
          <ArrowRight size={17} aria-hidden="true"/>
        </>}
      </button>
      {grouped && open && (
        <div id={branchId}>
          <ol className="tt-children">
            {menu.visible.map(child => {
              const { status } = child;
              const suggested = menu.suggested?.route === child.route;
              const Icon = status === 'done' ? Check : suggested ? Play : status === 'prog' ? CircleDot : Circle;
              return (
                <li key={child.id}>
                  <button type="button" className={'tt-child' + (suggested ? ' tt-next' : '')}
                    data-lesson={child.resumeRoute} disabled={!child.active} aria-current={current(child)}
                    onClick={() => start(child)}>
                    <Icon size={18} className={status === 'done' ? 'tt-done' : undefined}
                      aria-label={status === 'done' ? doneText : undefined} fill={suggested ? 'currentColor' : 'none'}/>
                    <span className="tt-title">{name(child)}</span>
                    {!child.active ? soon : current(child)
                      ? <span className="tt-note">{de ? 'Aktuell' : 'Buradasın'}</span>
                      : status === 'prog' || suggested ? <span className="tt-go">{status === 'idle'
                        ? (de ? 'Start' : 'Başla') : (de ? 'Weiter' : 'Devam et')}</span> : null}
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
