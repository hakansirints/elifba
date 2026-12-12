import { LETTER_POSITIONS } from '../../data/letterPositions.js';

const CHAMELEON_IDS = new Set([18, 19, 22, 27, 29]);

const LETTER_META = {
  1: {
    tipTr: 'Sola birleşmez; ortada ve sonda sadece sağından el tutar.',
    tipDe: 'Verbindet nicht nach links; greift in Mitte und Ende nur nach rechts.',
    ex: { ini: ['اَ', 'خَذَ'], med: ['قَ', 'ا', 'لَ'], fin: ['دَعَ', 'ا'] },
  },
  2: {
    tipTr: 'Kuyruğu kısalır, alttaki tek nokta hiç değişmez.',
    tipDe: 'Der Auslauf verkürzt sich, der Punkt unten bleibt.',
    ex: { ini: ['بَـ', 'دَا'], med: ['عَـ', 'بَـ', 'دَ'], fin: ['كَتَـ', 'بَ'] },
  },
  3: {
    tipTr: 'Kuyruğu kısalır, üstteki iki nokta yerini korur.',
    tipDe: 'Der Auslauf verkürzt sich, die zwei Punkte oben bleiben.',
    ex: { ini: ['تَـ', 'رَكَ'], med: ['كَـ', 'تَـ', 'بَ'], fin: ['نَبَـ', 'تَ'] },
  },
  4: {
    tipTr: 'Kuyruğu kısalır, üstteki üç nokta aynen kalır.',
    tipDe: 'Der Auslauf verkürzt sich, die drei Punkte oben bleiben.',
    ex: { ini: ['ثَـ', 'بَتَ'], med: ['مَـ', 'ثَـ', 'لَ'], fin: ['بَعَـ', 'ثَ'] },
  },
  5: {
    tipTr: 'Alt kıvrımı gider; nokta altta kalmaya devam eder.',
    tipDe: 'Der untere Bogen entfällt; der Punkt bleibt unten.',
    ex: { ini: ['جَـ', 'لَسَ'], med: ['سَـ', 'جَـ', 'دَ'], fin: ['خَرَ', 'جَ'] },
  },
  6: {
    tipTr: 'Alt kıvrımı gider; noktasız baş kısmı kalır.',
    tipDe: 'Der untere Bogen entfällt; der punktlose Kopf bleibt.',
    ex: { ini: ['حَـ', 'مَدَ'], med: ['بَـ', 'حَـ', 'ثَ'], fin: ['فَتَـ', 'حَ'] },
  },
  7: {
    tipTr: 'Alt kıvrımı gider; üstteki tek nokta korunur.',
    tipDe: 'Der untere Bogen entfällt; der Punkt oben bleibt.',
    ex: { ini: ['خَـ', 'لَقَ'], med: ['دَ', 'خَـ', 'لَ'], fin: ['نَسَـ', 'خَ'] },
  },
  8: {
    tipTr: 'Sola birleşmez; şekli hiç değişmez.',
    tipDe: 'Verbindet nicht nach links; die Form bleibt unverändert.',
    ex: { ini: ['دَ', 'خَلَ'], med: ['صَـ', 'دَ', 'قَ'], fin: ['سَجَـ', 'دَ'] },
  },
  9: {
    tipTr: 'Sola birleşmez; üstteki nokta ve gövde aynı kalır.',
    tipDe: 'Verbindet nicht nach links; Punkt und Form bleiben gleich.',
    ex: { ini: ['ذَ', 'هَبَ'], med: ['كَـ', 'ذَ', 'بَ'], fin: ['اَخَـ', 'ذَ'] },
  },
  10: {
    tipTr: 'Sola birleşmez; sağından bağlanınca hafifçe yaslanır.',
    tipDe: 'Verbindet nicht nach links; lehnt sich rechts leicht an.',
    ex: { ini: ['رَ', 'فَعَ'], med: ['تَـ', 'رَ', 'كَ'], fin: ['نَظَـ', 'رَ'] },
  },
  11: {
    tipTr: 'Sola birleşmez; üstteki nokta ile şekli korunur.',
    tipDe: 'Verbindet nicht nach links; die Form mit Punkt oben bleibt.',
    ex: { ini: ['زَ', 'رَعَ'], med: ['نَـ', 'زَ', 'لَ'], fin: ['بَرَ', 'زَ'] },
  },
  12: {
    tipTr: 'Sonundaki çanak gider, üç dişi net görünür.',
    tipDe: 'Die Schale am Ende entfällt, drei Zähne bleiben sichtbar.',
    ex: { ini: ['سَـ', 'جَدَ'], med: ['حَـ', 'سَـ', 'دَ'], fin: ['جَلَـ', 'سَ'] },
  },
  13: {
    tipTr: 'Sonundaki çanak gider, üç diş ve üç nokta kalır.',
    tipDe: 'Die Schale entfällt, drei Zähne und drei Punkte bleiben.',
    ex: { ini: ['شَـ', 'كَرَ'], med: ['خَـ', 'شَـ', 'عَ'], fin: ['نَبَـ', 'شَ'] },
  },
  14: {
    tipTr: 'Son çanağı gider, kapalı göz ve küçük diş kalır.',
    tipDe: 'Die Schale entfällt, das Oval und der kleine Zahn bleiben.',
    ex: { ini: ['صَـ', 'دَقَ'], med: ['نَـ', 'صَـ', 'رَ'], fin: ['خَلَـ', 'صَ'] },
  },
  15: {
    tipTr: 'Son çanağı gider, kapalı göz ve üst nokta kalır.',
    tipDe: 'Die Schale entfällt, das Oval und der Punkt oben bleiben.',
    ex: { ini: ['ضَـ', 'رَبَ'], med: ['حَـ', 'ضَـ', 'رَ'], fin: ['قَبَـ', 'ضَ'] },
  },
  16: {
    tipTr: 'Gövdesi neredeyse hiç değişmez; iki yandan el uzatır.',
    tipDe: 'Die Grundform bleibt gleich und verbindet zu beiden Seiten.',
    ex: { ini: ['طَـ', 'لَبَ'], med: ['فَـ', 'طَـ', 'رَ'], fin: ['بَسَـ', 'طَ'] },
  },
  17: {
    tipTr: 'Gövdesi değişmez; üstteki noktasıyla iki yandan birleşir.',
    tipDe: 'Die Grundform mit Punkt oben verbindet zu beiden Seiten.',
    ex: { ini: ['ظَـ', 'هَرَ'], med: ['نَـ', 'ظَـ', 'رَ'], fin: ['حَفِـ', 'ظَ'] },
  },
  18: {
    tipTr: 'Çok değişen harf! Ortada kapalı üçgen gibi (ـعـ) görünür.',
    tipDe: 'Verändert sich stark! In der Mitte geschlossen als ـعـ.',
    ex: { ini: ['عَـ', 'لِمَ'], med: ['جَـ', 'عَـ', 'لَ'], fin: ['سَمِـ', 'عَ'] },
  },
  19: {
    tipTr: 'Çok değişen harf! Ortada kapanır (ـغـ), üstte tek nokta vardır.',
    tipDe: 'Verändert sich stark! In der Mitte geschlossen (ـغـ) mit Punkt.',
    ex: { ini: ['غَـ', 'فَرَ'], med: ['بَـ', 'غَـ', 'ى'], fin: ['بَلَـ', 'غَ'] },
  },
  20: {
    tipTr: 'Yuvarlak baş ve üstte 1 nokta; kuyruğu kısalır.',
    tipDe: 'Runder Kopf und 1 Punkt oben; der Auslauf verkürzt sich.',
    ex: { ini: ['فَـ', 'تَحَ'], med: ['غَـ', 'فَـ', 'رَ'], fin: ['عَرَ', 'فَ'] },
  },
  21: {
    tipTr: 'Başta ve ortada yuvarlak baş + üstte 2 nokta kalır.',
    tipDe: 'Anfang und Mitte zeigen den runden Kopf mit 2 Punkten oben.',
    ex: { ini: ['قَـ', 'رَاَ'], med: ['بَـ', 'قَـ', 'رَ'], fin: ['خَلَـ', 'قَ'] },
  },
  22: {
    tipTr: 'Çok değişen harf! Başta ve ortada kolunu açar, sonda eski haline döner.',
    tipDe: 'Verändert sich stark! Am Anfang/Mitte gestreckt, am Ende wieder geschlossen.',
    ex: { ini: ['كَـ', 'تَبَ'], med: ['شَـ', 'كَـ', 'رَ'], fin: ['تَرَ', 'كَ'] },
  },
  23: {
    tipTr: 'Uzun dik çizgi her iki yandan birleşir (ا ise sola birleşmez).',
    tipDe: 'Der lange Strich verbindet nach beiden Seiten (anders als ا).',
    ex: { ini: ['لَـ', 'عِبَ'], med: ['جَـ', 'لَـ', 'سَ'], fin: ['دَخَـ', 'لَ'] },
  },
  24: {
    tipTr: 'Aşağı inen kuyruk gider, küçük yuvarlak baş kalır.',
    tipDe: 'Der untere Strich entfällt, der kleine runde Kopf bleibt.',
    ex: { ini: ['مَـ', 'لَكَ'], med: ['حَـ', 'مَـ', 'دَ'], fin: ['عَلِـ', 'مَ'] },
  },
  25: {
    tipTr: 'Çanak kısalır, üstte tek nokta kalır; sonda çanak geri gelir.',
    tipDe: 'Die Schale verkürzt sich, der Punkt oben bleibt; am Ende voll.',
    ex: { ini: ['نَـ', 'ظَرَ'], med: ['مَـ', 'نَـ', 'عَ'], fin: ['حَسُـ', 'نَ'] },
  },
  26: {
    tipTr: 'Sola birleşmez; şekli hiç değişmez.',
    tipDe: 'Verbindet nicht nach links; die Form bleibt unverändert.',
    ex: { ini: ['وَ', 'جَدَ'], med: ['قَـ', 'وْ', 'لَ'], fin: ['عَفَـ', 'و'] },
  },
  27: {
    tipTr: 'Çok değişen harf! Başta هـ, ortada iki gözlü ـهـ, sonda ـه olur.',
    tipDe: 'Verändert sich stark! Anfang هـ, Mitte ـهـ, Ende ـه.',
    ex: { ini: ['هَـ', 'دَى'], med: ['ذَ', 'هَـ', 'بَ'], fin: ['لَـ', 'هُ'] },
  },
  29: {
    tipTr: 'Çok değişen harf! Başta ve ortada altta iki noktalı (يـ / ـيـ) olur.',
    tipDe: 'Verändert sich stark! Anfang/Mitte mit zwei Punkten unten (يـ / ـيـ).',
    ex: { ini: ['يَـ', 'دَ'], med: ['عَـ', 'يْـ', 'نَ'], fin: ['هَدَ', 'ى'] },
  },
};

export const SITE_LETTER_POSITIONS = LETTER_POSITIONS.map((item) => {
  const meta = LETTER_META[item.letterId] || {};
  const group = CHAMELEON_IDS.has(item.letterId)
    ? 'chameleon'
    : item.nonJoin
      ? 'nonjoin'
      : 'tail';

  return {
    id: item.letterId,
    audio: item.audio,
    isolated: item.isolated,
    initial: item.initial,
    medial: item.medial,
    final: item.final,
    nonJoin: item.nonJoin,
    group,
    tipTr: meta.tipTr || '',
    tipDe: meta.tipDe || '',
    ex: meta.ex || { ini: [item.initial, ''], med: ['', item.medial, ''], fin: ['', item.final] },
  };
});

export const POSITION_LAB_WORDS = [
  {
    id: 'ktb',
    joined: 'كَتَبَ',
    parts: [
      { letterId: 22, c: 'ك', f: 'كـ', pos: 'ini' },
      { letterId: 3, c: 'ت', f: 'ـتـ', pos: 'med' },
      { letterId: 2, c: 'ب', f: 'ـب', pos: 'fin' },
    ],
  },
  {
    id: 'alm',
    joined: 'عَلِمَ',
    parts: [
      { letterId: 18, c: 'ع', f: 'عـ', pos: 'ini' },
      { letterId: 23, c: 'ل', f: 'ـلـ', pos: 'med' },
      { letterId: 24, c: 'م', f: 'ـم', pos: 'fin' },
    ],
  },
  {
    id: 'zhb',
    joined: 'ذَهَبَ',
    parts: [
      { letterId: 9, c: 'ذ', f: 'ذ', pos: 'ini' },
      { letterId: 27, c: 'ه', f: 'هـ', pos: 'med' },
      { letterId: 2, c: 'ب', f: 'ـب', pos: 'fin' },
    ],
  },
  {
    id: 'jal',
    joined: 'جَعَلَ',
    parts: [
      { letterId: 5, c: 'ج', f: 'جـ', pos: 'ini' },
      { letterId: 18, c: 'ع', f: 'ـعـ', pos: 'med' },
      { letterId: 23, c: 'ل', f: 'ـل', pos: 'fin' },
    ],
  },
  {
    id: 'sma',
    joined: 'سَمِعَ',
    parts: [
      { letterId: 12, c: 'س', f: 'سـ', pos: 'ini' },
      { letterId: 24, c: 'م', f: 'ـمـ', pos: 'med' },
      { letterId: 18, c: 'ع', f: 'ـع', pos: 'fin' },
    ],
  },
  {
    id: 'dxl',
    joined: 'دَخَلَ',
    parts: [
      { letterId: 8, c: 'د', f: 'د', pos: 'ini' },
      { letterId: 7, c: 'خ', f: 'خـ', pos: 'med' },
      { letterId: 23, c: 'ل', f: 'ـل', pos: 'fin' },
    ],
  },
  {
    id: 'xlq',
    joined: 'خَلَقَ',
    parts: [
      { letterId: 7, c: 'خ', f: 'خـ', pos: 'ini' },
      { letterId: 23, c: 'ل', f: 'ـلـ', pos: 'med' },
      { letterId: 21, c: 'ق', f: 'ـق', pos: 'fin' },
    ],
  },
  {
    id: 'sjd',
    joined: 'سَجَدَ',
    parts: [
      { letterId: 12, c: 'س', f: 'سـ', pos: 'ini' },
      { letterId: 5, c: 'ج', f: 'ـجـ', pos: 'med' },
      { letterId: 8, c: 'د', f: 'ـد', pos: 'fin' },
    ],
  },
];

export const SPECIAL_PAGE17_ROWS = [
  { id: 'hemze-a', isolated: 'ا ء', initial: 'أ إ', medial: 'ـأ', final: 'ـأ' },
  { id: 'hemze-y', isolated: 'ا ء', initial: 'أ إ', medial: 'ـئـ', final: 'ـئ' },
  { id: 'hemze-w', isolated: 'ا ء', initial: 'أ إ', medial: 'ـؤ', final: 'ـؤ' },
  { id: 'round-t', isolated: 'ة', initial: '—', medial: '—', final: 'ـة' },
];
