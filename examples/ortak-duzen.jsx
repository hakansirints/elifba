import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight, ChevronRight, BookOpen, Play, Sparkles, Sun, Volume2, Search,
  Columns2, PanelsTopLeft, Palette, ChevronDown, Clock
} from 'lucide-react';
import { THEMES } from '../src/utils/themes.js';
import { SITE_MAIN_SECTIONS, SITE_SECTIONS, SITE_ACTIVE_LESSONS } from '../src/site/data/siteCurriculum.js';
import { SectionIcon } from '../src/components/common/GardenIcons.jsx';
import ElifbaMark from '../src/components/common/ElifbaMark.jsx';
import RafiMascot from '../src/components/common/RafiMascot.jsx';
import { LETTERS } from '../src/data/alphabetData.js';
import { playAudioFile } from '../src/utils/audioPlayer.js';
import { routeUrl } from '../src/utils/urls.js';
import '../src/index.css';
import '../src/styles/site-palettes.css';
import '../src/site/styles/site-home.css';
import './illustrated-cards.css';
import './ortak-duzen.css';

const models = [
  ['A', 'Tüm konular', Columns2],
  ['B', 'Konu grupları', PanelsTopLeft],
];
const scenes = {
  1: ['Kur’an Harfleri', 'Harfleri tanı, dinle ve tekrar et.'],
  2: ['Ezan ve Kâmet', 'Ezanı dinle, metni takip et.'],
  3: ['Fâtiha Suresi', 'Namaz surelerini Fâtiha ile tanı.'],
  4: ['32 Farz', 'İslam’ın ve imanın şartlarını keşfet.'],
};
// Boundaries only affect the grouped preview. Course links and numbering come from the curriculum.
const categories = {
  1: [['Harfler ve harekeler', 1, 5], ['Tenvin ve uzatma', 6, 10], ['Okuma kuralları', 11, 15]],
  2: [['Ezan ve Âmentü', 1, 3], ['Namaz duaları', 4, 9], ['Kunût ve tesbihât', 10, 12]],
};
const num = n => String(n).padStart(2, '0');
const letter = LETTERS[new Date().getDate() % 28];
const normalize = text => text.toLocaleLowerCase('tr').normalize('NFD')
  .replace(/\p{M}|['’]/gu, '').replaceAll('ı', 'i').trim();

function Scene({ chapter }) {
  const first = SITE_ACTIVE_LESSONS.find(t => t.sectionId === chapter);
  const [title, intro] = scenes[chapter];
  return <div className="gp-top">
    <section className="gp-banner">
      <div className="gp-copy">
        <div className="gp-label"><BookOpen size={17} />{chapter}. Bölüm<span>1. Ders</span></div>
        <h1>{title}</h1>
        <p>{intro}</p>
        {first ? <a className="gp-start" target="_blank" rel="noopener" href={routeUrl(first.route)}><Play size={16} fill="currentColor" />Derse başla</a>
          : <span className="gp-start gp-upcoming"><Clock size={17} />Yakında</span>}
      </div>
      <RafiMascot className="gp-rafi" />
    </section>
    <button className="gp-daily" disabled={!letter.audio} onClick={() => playAudioFile(letter.audio, { presentation: 'activity' })}>
      <span className="gp-daily-title"><Sun size={21} />Günün Harfi</span>
      <span className="gp-glyph font-quran" lang="ar" dir="rtl">{letter.char}</span>
      <span className="gp-listen"><Volume2 size={18} />Dinle</span>
      <Sparkles className="gp-stars" />
    </button>
  </div>;
}

function Lesson({ item, child = false }) {
  const Tag = item.active ? 'a' : 'button';
  const props = item.active
    ? { href: routeUrl(item.route), target: '_blank', rel: 'noopener' }
    : { disabled: true };
  return <Tag className="gp-row" {...props}>
    {child ? <Play size={11} fill="currentColor" />
      : <span className="gp-number">{num(item.lessonNumber)}</span>}
    <span>{item.nameTr}</span>
    {item.active ? <ArrowRight size={16} />
      : <span className="gp-soon"><Clock size={14} />Yakında</span>}
  </Tag>;
}

function Topic({ item, open, onToggle }) {
  const subs = item.subtopics;
  if (!subs?.length) return <li><Lesson item={item} /></li>;
  return <li>
    <button className="gp-row" aria-expanded={open} aria-controls={item.id} onClick={onToggle}>
      <span className="gp-number">{num(item.lessonNumber)}</span>
      <span>{item.nameTr}</span>
      <span className="gp-branch-count">{subs.length} ders <ChevronDown size={16} /></span>
    </button>
    <ol className="gp-branch" hidden={!open} id={item.id}>
      {subs.map(child => <li key={child.id}><Lesson item={child} child /></li>)}
    </ol>
  </li>;
}

function Catalog({ model, section }) {
  const topics = section.topics;
  const [group, setGroup] = useState(0);
  const [query, setQuery] = useState('');
  const [branch, setBranch] = useState(topics[0].id);
  const term = normalize(query);
  const groups = model === 'B' && !term && categories[section.id];
  const items = groups ? topics.slice(groups[group][1] - 1, groups[group][2])
    : topics.flatMap(t => {
        if (!term || normalize(t.nameTr).includes(term)) return [t];
        const matches = t.subtopics?.filter(sub => normalize(sub.nameTr).includes(term));
        return matches?.length ? [{ ...t, subtopics: matches }] : [];
      });
  // Keep the column boundary stable while a topic is open.
  const split = items.length > 7 ? Math.floor(items.length / 2) : 0;
  const columns = split ? [items.slice(0, split), items.slice(split)] : [items];
  function toggle(t) {
    setBranch(branch === t.id ? null : t.id);
    const index = categories[section.id]?.findIndex(([, from, to]) => t.lessonNumber >= from && t.lessonNumber <= to);
    if (index >= 0) setGroup(index);
  }
  return <section className="selection">
    <div className="gp-head">
      <h2>{section.id}. Bölüm <small aria-live="polite">{term ? items.length + ' sonuç' : topics.length + ' konu'}</small></h2>
      <label className="gp-search site-search-field">
        <Search size={16} /><input type="search" aria-label="Bölümde ara" placeholder="Bölümde ara" value={query}
          onChange={event => {
            const value = event.target.value;
            setQuery(value);
            const word = normalize(value);
            if (word) {
              setBranch(topics.find(t => t.subtopics?.some(s => normalize(s.nameTr).includes(word)))?.id);
            } else {
              setGroup(0);
              setBranch(topics[0].id);
            }
          }} />
      </label>
    </div>
    {groups && <nav className="group-picker" aria-label="Konu grupları">
      {groups.map(([title, first, last], i) => <button key={title} aria-pressed={i === group}
        onClick={() => {setGroup(i); setBranch(topics[first - 1].id);}}>
        <small>{num(first)} – {num(last)}</small>{title}
      </button>)}
    </nav>}
    {!items.length ? <p role="status">Bu bölümde eşleşen konu yok.</p>
      : <div className={'tree-board' + (split ? ' twin' : '') + (groups ? ' grouped' : '')}>
          {columns.map(rows => {
            const count = rows.find(t => t.id === branch)?.subtopics?.length || 0;
            return <ol className="tree" key={rows[0].id}
              style={{ '--parents': rows.length, '--children': count }}>
              {rows.map(t => <Topic key={t.id} item={t} open={branch === t.id} onToggle={() => toggle(t)} />)}
            </ol>;
          })}
        </div>}
  </section>;
}

function Preview() {
  const [model, setModel] = useState('A');
  const [chapter, setChapter] = useState(1);
  const section = SITE_SECTIONS.find(s => s.id === chapter);
  const [theme, setTheme] = useState('plum-dark');
  function chooseTheme(id) {
    document.documentElement.dataset.theme = id;
    document.documentElement.dataset.scheme = THEMES.find(t => t.id === id).isDark ? 'dark' : 'light';
    setTheme(id);
  }
  return <div className="gp" data-chapter={chapter}>
    <header>
      <div className="gp-width preview-bar">
        <div className="gp-logo"><ElifbaMark className="gp-mark" />Elif-Ba Bahçesi</div>
        <nav aria-label="Yerleşim modelleri">
          {models.map(([id, title, Icon]) => <button key={id} aria-pressed={model === id} onClick={() => setModel(id)}>
            <Icon size={17} />{id} · {title}
          </button>)}
        </nav>
        <label className="theme"><Palette size={17} /><select aria-label="Tema" value={theme} onChange={e => chooseTheme(e.target.value)}>
          {THEMES.map(t => <option key={t.id} value={t.id}>{t.tr}</option>)}
        </select><ChevronDown size={16} /></label>
      </div>
    </header>
    <main className="gp-width gp-content">
      <Scene chapter={chapter} />
      <div className="gp-catalog">
        <section className="chapters">
          <div className="gp-head"><h2>Öğrenme Durakları</h2></div>
          <div className="gp-chapters">
            {SITE_MAIN_SECTIONS.map(item => <button key={item.id} aria-pressed={item.id === chapter}
              onClick={() => setChapter(item.id)}>
              <SectionIcon id={item.id} /><span><small>{item.labelTr}</small>{item.titleTr}</span><ChevronRight size={19} />
            </button>)}
          </div>
        </section>
        <Catalog key={chapter} model={model} section={section} />
      </div>
    </main>
  </div>;
}
createRoot(document.getElementById('root')).render(<Preview />);
