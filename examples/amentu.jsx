import React from 'react';
import { createRoot } from 'react-dom/client';
import MediaStatus from '../src/components/common/MediaStatus.jsx';
import LessonPrayerPage from '../src/site/pages/LessonPrayerPage.jsx';
import '../src/index.css';
import '../src/styles/site-palettes.css';
import '../src/site/styles/site-base.css';
import '../src/site/styles/site-learning.css';
import '../src/site/styles/site-arabic-cards.css';
import './amentu.css';

createRoot(document.getElementById('root')).render(
  <main className="site-app has-focus amentu-preview">
    <LessonPrayerPage prayerId="amentu" preview />
    <MediaStatus lang="tr" />
  </main>
);
