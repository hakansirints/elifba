/**
 * 2. Bölüm — Ezan ve Kâmet verileri (Diyanet / DITIB kaynağı).
 */

export const EZAN_AUDIO = {
  arabic: 'assets/audio/arabic/ezanarp_1.mp3',
  introTr: 'assets/audio/turkish/turkce1_2.mp3',
  meaningTr: 'assets/audio/turkish/ezanturkce_1.mp3',
  meaningDe: 'assets/audio/german/ezanalmanca.mp3',
};

export const EZAN_LINES = [
  {
    id: 'ez-1',
    repeat: '4×',
    ar: 'اَللّٰهُ اَكْبَرُ اَللّٰهُ اَكْبَرُ',
    readTr: 'Allâhu ekber',
    readDe: 'Allâhu ekber',
    meanTr: 'Allah en büyüktür.',
    meanDe: 'Allah ist am größten.',
  },
  {
    id: 'ez-2',
    repeat: '2×',
    ar: 'اَشْهَدُ اَنْ لَآ اِلٰهَ اِلَّا اللّٰهُ',
    readTr: 'Eşhedu en lâ ilâhe illallâh',
    readDe: 'Eschhedu en lâ ilâhe illallâh',
    meanTr: 'Şehâdet ederim ki, Allah’tan başka ilâh yoktur.',
    meanDe: 'Ich bezeuge, dass es keine Gottheit außer Allah gibt.',
  },
  {
    id: 'ez-3',
    repeat: '2×',
    ar: 'اَشْهَدُ اَنَّ مُحَمَّدًا رَسُولُ اللّٰهِ',
    readTr: 'Eşhedu enne Muhammeden Rasûlullâh',
    readDe: 'Eschhedu enne muhammeden rasulullâh',
    meanTr: 'Şehâdet ederim ki, Muhammed Allah’ın Peygamberidir.',
    meanDe: 'Ich bezeuge, dass Muhammad der Gesandte Allahs ist.',
  },
  {
    id: 'ez-4',
    repeat: '2×',
    ar: 'حَىَّ عَلَى الصَّلَاةِ',
    readTr: 'Hayye ala s-salâh',
    readDe: 'Hayye ala s-salâh',
    meanTr: 'Namaza geliniz.',
    meanDe: 'Auf zum Gebet!',
  },
  {
    id: 'ez-5',
    repeat: '2×',
    ar: 'حَىَّ عَلَى الْفَلَاحِ',
    readTr: 'Hayye ale l-felâh',
    readDe: 'Hayye ale l-felâh',
    meanTr: 'Kurtuluşa geliniz.',
    meanDe: 'Auf zum Heil!',
  },
  {
    id: 'ez-6',
    repeat: '2×',
    ar: 'اَللّٰهُ اَكْبَرُ اَللّٰهُ اَكْبَرُ',
    readTr: 'Allâhu ekber',
    readDe: 'Allâhu ekber',
    meanTr: 'Allah en büyüktür.',
    meanDe: 'Allah ist am größten.',
  },
  {
    id: 'ez-7',
    repeat: '1×',
    ar: 'لَآ اِلٰهَ اِلَّا اللّٰهُ',
    readTr: 'Lâ ilâhe illallâh',
    readDe: 'Lâ ilâhe illallâh',
    meanTr: 'Allah’tan başka ilâh yoktur.',
    meanDe: 'Es gibt keine Gottheit außer Allah.',
    span2: true,
  },
];

export const EZAN_EXTRAS = {
  sabah: {
    tagTr: 'Sabah Ezanı · +2 Defa',
    tagDe: 'Morgengebet · +2×',
    introTr: 'Sabah ezanında “Hayye ale l-felâh”tan sonra 2 defa eklenir:',
    introDe: 'Beim Morgengebet wird nach „Hayye ale l-felâh“ 2-mal hinzugefügt:',
    ar: 'اَلصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
    readTr: 'Es-salâtu hayrun mine n-nevm',
    readDe: 'Es-salâtu chayrun mine n-newm',
    meanTr: 'Namaz, uykudan daha hayırlıdır.',
    meanDe: 'Das Gebet ist besser als der Schlaf.',
  },
  kamet: {
    tagTr: 'Kâmet (Farz Namaz Öncesi) · +2 Defa',
    tagDe: 'Kâmet (Iqama) · +2×',
    introTr: 'Farz namazlardan önce “Hayye ale l-felâh”tan sonra 2 defa eklenir:',
    introDe: 'Vor den Pflicht-Teilen der Ritualgebete wird nach „Hayye ale l-felâh“ 2-mal hinzugefügt:',
    ar: 'قَدْ قَامَتِ الصَّلَاةُ',
    readTr: 'Kad kâmeti s-salâh',
    readDe: 'Qad qâmeti s-salâh',
    meanTr: 'Namaz başlamak üzeredir.',
    meanDe: 'Das Gebet hat begonnen.',
  },
};
