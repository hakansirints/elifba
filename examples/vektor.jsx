import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BookOpen, Check, Clock, Image, PenTool, Play } from 'lucide-react';
import ElifbaMark from '../src/components/common/ElifbaMark.jsx';
import RafiMascot from '../src/components/common/RafiMascot.jsx';
import { THEMES } from '../src/utils/themes.js';
import { SITE_ACTIVE_LESSONS } from '../src/site/data/siteCurriculum.js';
import { routeUrl } from '../src/utils/urls.js';
import SceneArt from './SceneArt.jsx';
import '../src/index.css';
import '../src/styles/site-palettes.css';
import '../src/site/styles/site-home.css';
import './illustrated-cards.css';
import './vektor.css';

const banners = [
  ['Kur’an Harfleri', 'Harfleri tanı, dinle ve tekrar et.'],
  ['Ezan ve Kâmet', 'Ezanı dinle, metni takip et.'],
  ['Fâtiha Suresi', 'Namaz surelerini Fâtiha ile tanı.'],
  ['32 Farz', 'İslam’ın ve imanın şartlarını keşfet.'],
];

function Sample({chapter, vector, dark}) {
  const [title, intro] = banners[chapter-1];
  const first = SITE_ACTIVE_LESSONS.find(item => item.sectionId === chapter);
  return <section className="gp gp-top" data-chapter={chapter} aria-label={title}>
    <div className="gp-banner">
      {vector && <SceneArt chapter={chapter} dark={dark} />}
      <div className="gp-copy">
        <div className="gp-label"><BookOpen size={17} />{chapter}. Bölüm<span>1. Ders</span></div>
        <h2>{title}</h2>
        <p>{intro}</p>
        {first ? <a className="gp-start" href={routeUrl(first.route)} target="_blank" rel="noopener">
          <Play size={16} fill="currentColor"/>Derse başla
        </a> : <span className="gp-start gp-upcoming"><Clock size={17}/>Yakında</span>}
      </div>
      <RafiMascot className="gp-rafi" />
    </div>
  </section>;
}

function Studio() {
  const [theme, setTheme] = useState(THEMES.find(t => t.id === 'candle'));
  const [vector, setVector] = useState(true);
  function choose(t) {
    document.documentElement.dataset.theme = t.id;
    document.documentElement.dataset.scheme = t.isDark ? 'dark' : 'light';
    setTheme(t);
  }
  return <div className={vector ? 'studio vector' : 'studio original'}>
    <header>
      <div className="studio-bar">
        <div className="studio-name"><ElifbaMark className="emblem"/>Elif-Ba Bahçesi</div>
        <div className="art-modes" role="group" aria-label="Görsel türü">
          <button onClick={()=>setVector(true)} aria-pressed={vector}><PenTool size={17}/>Vektör</button>
          <button onClick={()=>setVector(false)} aria-pressed={!vector}><Image size={17}/>Mevcut</button>
        </div>
        <div className="choices" role="group" aria-label="Tema">
          <b>{theme.tr}</b>
          {THEMES.map(t=><button key={t.id} title={t.tr} aria-label={t.tr} aria-pressed={t.id===theme.id}
            onClick={()=>choose(t)} style={{'--sample':t.swatch}}>
              {t.id===theme.id && <Check size={16} strokeWidth={3}/>}
          </button>)}
        </div>
      </div>
    </header>
    <main>
      {banners.map(([name],i)=><Sample key={name} chapter={i+1} vector={vector} dark={theme.isDark}/>)}
    </main>
  </div>;
}
createRoot(document.getElementById('root')).render(<Studio />);
