import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, Circle, Gamepad2, Home, Play, RotateCcw } from 'lucide-react';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { ActivityIcon } from '../../components/common/GardenIcons.jsx';
import { sfx } from '../../utils/audioPlayer.js';
import { activityTitle, getTopicActivities } from '../data/siteCurriculum.js';
import {
  getActivityEntry,
  getTopicProgressSummary,
  resetTopicProgress,
  toggleLessonGroupCompleted,
  useSiteProgress,
} from '../utils/siteProgress.js';
import { topicMenu } from '../utils/topicTree.js';
import '../styles/site-lesson-fetha.css';
import '../styles/site-topic-hub.css';

export default function TopicHubPage({
  section,
  topic,
  lang = 'tr',
  theme = 'aqua',
  effects = true,
  ebookHref,
  onLangChange,
  onThemeChange,
  onEffectsChange,
  onOpenShortcuts,
  onGoHome,
  onNavigate,
}) {
  const de = lang === 'de';
  const progress = useSiteProgress();
  const [confirmReset, setConfirmReset] = useState(false);
  const [activeTab, setActiveTab] = useState(history.state?.activityList ? 'activities' : 'subtopics');

  const menu = topicMenu(topic, progress);
  const subtopics = menu.entries;
  const topicActivities = getTopicActivities(topic);
  const hasActivities = topicActivities.length > 0;
  const gridColsClass = subtopics.length === 2 || subtopics.length === 4 ? 'is-cols-2' : '';
  const summary = getTopicProgressSummary(topic, progress);
  const nextSub = menu.suggested || subtopics[0];

  const openLesson = (sub) => {
    if (!sub?.route || sub.active === false) return;
    sfx.playStar();
    onNavigate(sub.resumeRoute);
  };

  const handleConfirmReset = () => {
    resetTopicProgress(summary.routes);
    setConfirmReset(false);
    sfx.playStar();
  };

  return (
    <div className="sf-shell sth-shell">
      <div className="sf-container sth-container">
        <header className="sf-header">
          <div className="sf-head-left">
            <button
              type="button"
              className="sf-home-btn"
              onClick={onGoHome}
              aria-label={de ? 'Zur Startseite' : 'Ana sayfaya dön'}
              title={de ? 'Startseite' : 'Anasayfa'}
            >
              <Home size={18} aria-hidden="true" />
            </button>
            <div className="sf-titles">
              <h1>{de ? topic.nameDe : topic.nameTr}</h1>
              <span>
                {de ? section.titleDe : section.titleTr} · {subtopics.length} {de ? 'Unterlektionen' : 'alt konu'}
              </span>
            </div>
          </div>

          <div className="sf-head-right">
            <button type="button" className="sth-back-btn" onClick={onGoHome}>
              <ArrowLeft size={15} aria-hidden="true" />
              <span>{de ? 'Themen' : 'Konular'}</span>
            </button>
            {summary.done > 0 || summary.prog > 0 ? (
              <button
                type="button"
                className="sth-reset-btn"
                onClick={() => setConfirmReset(v => !v)}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>{de ? 'Zurücksetzen' : 'Sıfırla'}</span>
              </button>
            ) : null}
            <SiteSettingsMenu
              lang={lang}
              theme={theme}
              effects={effects}
              ebookHref={ebookHref}
              onLangChange={onLangChange}
              onThemeChange={onThemeChange}
              onEffectsChange={onEffectsChange}
              onOpenShortcuts={onOpenShortcuts}
            />
          </div>
        </header>

        {confirmReset && (
          <div className="sth-confirm-strip" role="alert">
            <span>
              {de
                ? `Fortschritt für "${topic.nameDe}" wirklich zurücksetzen?`
                : `"${topic.nameTr}" konusundaki ilerleme sıfırlansın mı?`}
            </span>
            <div className="sth-confirm-actions">
              <button type="button" className="sth-btn-ghost" onClick={() => setConfirmReset(false)}>
                {de ? 'Abbrechen' : 'İptal'}
              </button>
              <button type="button" className="sth-btn-danger" onClick={handleConfirmReset}>
                {de ? 'Ja, zurücksetzen' : 'Evet, Sıfırla'}
              </button>
            </div>
          </div>
        )}

        <section className="sth-progress-banner">
          <div className="sth-pb-info">
            <div className="sth-pb-top">
              <span>
                {de
                  ? `Fortschritt: ${menu.done} / ${menu.total} abgeschlossen`
                  : `Konu İlerlemesi: ${menu.done} / ${menu.total} alt konu tamamlandı`}
              </span>
              <strong>%{menu.pct}</strong>
            </div>
            <div className="sth-pb-track" role="progressbar" aria-valuenow={menu.pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="sth-pb-fill" style={{ width: `${menu.pct}%` }} />
            </div>
          </div>

          {hasActivities ? (
            <div className="sth-seg-tabs" role="tablist" aria-label={de ? 'Ansicht' : 'Görünüm'}>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'subtopics'}
                className={`sth-seg-tab ${activeTab === 'subtopics' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('subtopics')}
              >
                <BookOpen size={14} aria-hidden="true" />
                <span>{de ? `Unterlektionen (${subtopics.length})` : `Alt Konular (${subtopics.length})`}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'activities'}
                className={`sth-seg-tab ${activeTab === 'activities' ? 'is-active' : ''}`}
                onClick={() => setActiveTab('activities')}
              >
                <Gamepad2 size={14} aria-hidden="true" />
                <span>{de ? `Aktivitäten (${topicActivities.length})` : `Etkinlikler (${topicActivities.length})`}</span>
              </button>
            </div>
          ) : nextSub ? (
            <button type="button" className="sth-continue-btn" onClick={() => openLesson(nextSub)}>
              <Play size={15} fill="currentColor" aria-hidden="true" />
              <span>
                {summary.done === summary.total
                  ? (de ? 'Nochmal üben' : 'Baştan Tekrar Et')
                  : (de ? `Weiter: ${nextSub.nameDe}` : `Devam Et: ${nextSub.nameTr}`)}
              </span>
            </button>
          ) : null}
        </section>

        {activeTab === 'subtopics' || !hasActivities ? (
          <section className="sth-stage">
            <div className={`sth-grid ${gridColsClass}`}>
              {subtopics.map((sub, idx) => {
                const { status } = sub;
                const isDone = status === 'done';
                const isProg = status === 'prog';
                return (
                  <article key={sub.id} className={`sth-card ${isDone ? 'is-done' : isProg ? 'is-prog' : ''}`}>
                    <div className="sth-card-top">
                      <div className="sth-ar-badge" lang="ar" dir="rtl">
                        {sub.ar || String(idx + 1)}
                      </div>
                      <button
                        type="button"
                        className={`sth-status-pill ${isDone ? 'is-done' : isProg ? 'is-prog' : 'is-idle'}`}
                        onClick={() => {
                          const prompt = isDone
                            ? (de ? 'Als offen markieren?' : 'Tamamlandı işareti kaldırılsın mı?')
                            : (de ? 'Alle Schritte als erledigt markieren?' : 'Tüm ders adımları tamamlandı olarak işaretlensin mi?');
                          if (!window.confirm((de ? sub.nameDe : sub.nameTr) + '\n' + prompt)) return;
                          toggleLessonGroupCompleted(sub.subtopics.filter(step => step.active).map(step => step.route));
                          sfx.playStar();
                        }}
                        title={isDone ? (de ? 'Als offen markieren' : 'Tamamlandı işaretini kaldır') : (de ? 'Als erledigt markieren' : 'Tamamlandı olarak işaretle')}
                      >
                        {isDone ? (
                          <>
                            <CheckCircle2 size={13} aria-hidden="true" />
                            <span>{de ? 'Erledigt' : 'Tamamlandı'}</span>
                          </>
                        ) : isProg ? (
                          <>
                            <Circle size={11} fill="currentColor" aria-hidden="true" />
                            <span>{de ? 'In Arbeit' : 'Devam Ediyor'}</span>
                          </>
                        ) : (
                          <>
                            <Circle size={11} aria-hidden="true" />
                            <span>{de ? 'Offen' : 'Başlanmadı'}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="sth-card-body">
                      <h2>
                        <span className="sth-step-num">{idx + 1}.</span> {de ? sub.nameDe : sub.nameTr}
                      </h2>
                      {(sub.descTr || sub.descDe) && (
                        <p>{de ? sub.descDe : sub.descTr}</p>
                      )}
                    </div>

                    <div className="sth-card-footer">
                      <button
                        type="button"
                        className={`sth-open-btn ${isDone ? 'is-secondary' : ''}`}
                        onClick={() => openLesson(sub)}
                      >
                        {isDone && <Check size={14} aria-hidden="true" />}
                        <span>
                          {isDone
                            ? (de ? 'Wiederholen' : 'Tekrar Et')
                            : isProg
                              ? (de ? 'Fortsetzen' : 'Devam Et')
                              : (de ? 'Lektion starten' : 'Derse Başla')}
                        </span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ) : (
          <section className="sth-stage sth-activities-stage">
            <div className="sth-act-grid">
              {topicActivities.map((act) => {
                const entry = getActivityEntry(act.key, progress);
                const isDone = entry.status === 'done';
                return (
                  <button
                    key={act.key}
                    type="button"
                    className={`sth-act-card ${isDone ? 'is-done' : ''}`}
                    onClick={() => {
                      sfx.playStar();
                      onNavigate(act.route);
                    }}
                  >
                    <span className="sth-act-icon-wrap" aria-hidden="true">
                      <ActivityIcon id={act.id} />
                    </span>
                    <span className="sth-act-meta">
                      <strong>{activityTitle(act, lang)}</strong>
                      <small>{act.hint?.[lang] || ''}</small>
                    </span>
                    <span className="sth-act-go">
                      {isDone ? <Check size={15} aria-hidden="true" /> : <ArrowRight size={15} aria-hidden="true" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
