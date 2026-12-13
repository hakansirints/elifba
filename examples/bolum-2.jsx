import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight, ArrowLeft, ChevronRight, BookOpen, Play, Sparkles, Sun, Volume2, Search,
  Columns2, Folders, GalleryVerticalEnd, Palette, ChevronDown, Moon, Sunrise, Heart
} from 'lucide-react';
import { THEMES } from '../src/utils/themes.js';
import { SITE_MAIN_SECTIONS, SITE_SECTIONS } from '../src/site/data/siteCurriculum.js';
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
import './bolum-2.css';

const topics = SITE_SECTIONS.find(section => section.id === 2).topics;
const models = [
  ['A', 'İki sütun', Columns2],
  ['B', 'Konu grupları', Folders],
  ['C', 'İki sayfa', GalleryVerticalEnd],
];
const groups = [
  ['Ezan ve Âmentü', Sunrise, topics.slice(0, 3)],
  ['Namaz duaları', Heart, topics.slice(3, 9)],
  ['Kunût ve tesbihât', Moon, topics.slice(9)],
];
const letter = LETTERS[new Date().getDate() % 28];
const normalize = text => text.toLocaleLowerCase('tr').normalize('NFD')
  .replace(/\p{M}|['’]/gu, '').replaceAll('ı', 'i').trim();

function Scene() {
  return <div className="gp-top">
    <section className="gp-banner">
      <div className="gp-copy">
        <div className="gp-label"><BookOpen size={17} />2. Bölüm<span>1. Ders</span></div>
        <h1>{topics[0].nameTr}</h1>
        <p>Ezanı dinle, metni takip et.</p>
        <a className="gp-start" href={routeUrl(topics[0].route)}><Play size={16} fill="currentColor" />Derse başla</a>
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

function Rows({ items, layout = '' }) {
  return <ol className={'rows ' + layout}>
    {items.map(t => <li key={t.id}>
      <a className="gp-row" href={routeUrl(t.route)}>
        <span className="gp-number">{String(t.lessonNumber).padStart(2, '0')}</span>
        {t.nameTr}<ArrowRight size={16} />
      </a>
    </li>)}
  </ol>;
}

function Catalog({ model }) {
  const [last, setLast] = useState(false);
  const [query, setQuery] = useState('');
  const term = normalize(query);
  const items = topics.filter(t => normalize(t.nameTr).includes(term));
  const paging = model === 'C' && !term;
  return <section className="selection">
    <div className="gp-head">
      <h2>2. Bölüm <small aria-live="polite">{paging ? (last ? '7–12 / 12' : '1–6 / 12') : items.length + ' konu'}</small></h2>
      <label className="gp-search site-search-field">
        <Search size={16} /><input type="search" aria-label="Bölümde ara" placeholder="Bölümde ara" value={query} onChange={e => setQuery(e.target.value)} />
      </label>
    </div>
    {!items.length ? <p role="status">Bu bölümde eşleşen konu yok.</p>
      : term || model === 'A' ? <Rows items={items} layout="double" />
      : model === 'B' ? <div className="grouped">
        {groups.map(([title, Icon, rows]) => <section key={title}>
          <h3><Icon size={16} />{title}</h3>
          <Rows items={rows} />
        </section>)}
      </div>
      : <div className="paged">
          <Rows items={last ? topics.slice(6) : topics.slice(0, 6)} />
          <button className="page-link" onClick={() => setLast(!last)}>
            {last ? <><ArrowLeft size={19} />İlk 6 konuya dön</> : <>Kalan 6 konuyu gör <ArrowRight size={19} /></>}
            <span>{last ? '01–06' : '07–12'}</span>
          </button>
        </div>}
  </section>;
}

function Preview() {
  const [model, setModel] = useState('A');
  const [theme, setTheme] = useState('plum-dark');
  function chooseTheme(id) {
    document.documentElement.dataset.theme = id;
    document.documentElement.dataset.scheme = THEMES.find(t => t.id === id).isDark ? 'dark' : 'light';
    setTheme(id);
  }
  return <div className="gp" data-chapter="2">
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
      <Scene />
      <div className="gp-catalog">
        <section className="chapters">
          <div className="gp-head"><h2>Öğrenme Durakları</h2></div>
          <div className="gp-chapters">
            {SITE_MAIN_SECTIONS.map(item => <button key={item.id} aria-pressed={item.id === 2}
              onClick={() => location.assign(routeUrl('/?bolum=' + item.id))}>
              <SectionIcon id={item.id} /><span><small>{item.labelTr}</small>{item.titleTr}</span><ChevronRight size={19} />
            </button>)}
          </div>
        </section>
        <Catalog key={model} model={model} />
      </div>
    </main>
  </div>;
}
createRoot(document.getElementById('root')).render(<Preview />);
