/**
 * Sayfa 18: Harekeler — 1. Üstün (Fetha)
 * Diyanet / DİTİB kaynaklı 28 harfin üstünlü biçimleri ve orijinal ses kayıtları.
 * Türkçe harf yazılışı kullanılmaz.
 */

export const FETHA_NARRATION = {
  tr: 'assets/audio/turkish/turkce.mp3',
  de: 'assets/audio/german/almanca.mp3',
};

export const FETHA_LETTERS = [
  { id: 1, char: 'ءَ اَ', kind: 'thin', audio: 'assets/audio/arabic/arp01_2.mp3' },
  { id: 2, char: 'بَ', kind: 'thin', audio: 'assets/audio/arabic/arp02_1.mp3' },
  { id: 3, char: 'تَ', kind: 'thin', audio: 'assets/audio/arabic/arp03_1.mp3' },
  { id: 4, char: 'ثَ', kind: 'thin', audio: 'assets/audio/arabic/arp04_1.mp3' },
  { id: 5, char: 'جَ', kind: 'thin', audio: 'assets/audio/arabic/arp05_1.mp3' },
  { id: 6, char: 'حَ', kind: 'thin', audio: 'assets/audio/arabic/arp06_1.mp3' },
  { id: 7, char: 'خَ', kind: 'thick', audio: 'assets/audio/arabic/arp07_1.mp3' },
  { id: 8, char: 'دَ', kind: 'thin', audio: 'assets/audio/arabic/arp08_1.mp3' },
  { id: 9, char: 'ذَ', kind: 'thin', audio: 'assets/audio/arabic/arp09_1.mp3' },
  { id: 10, char: 'رَ', kind: 'ra', audio: 'assets/audio/arabic/arp10_1.mp3' },
  { id: 11, char: 'زَ', kind: 'thin', audio: 'assets/audio/arabic/arp11_1.mp3' },
  { id: 12, char: 'سَ', kind: 'thin', audio: 'assets/audio/arabic/arp12_1.mp3' },
  { id: 13, char: 'شَ', kind: 'thin', audio: 'assets/audio/arabic/arp13_1.mp3' },
  { id: 14, char: 'صَ', kind: 'thick', audio: 'assets/audio/arabic/arp14_1.mp3' },
  { id: 15, char: 'ضَ', kind: 'thick', audio: 'assets/audio/arabic/arp15_1.mp3' },
  { id: 16, char: 'طَ', kind: 'thick', audio: 'assets/audio/arabic/arp16_1.mp3' },
  { id: 17, char: 'ظَ', kind: 'thick', audio: 'assets/audio/arabic/arp17_1.mp3' },
  { id: 18, char: 'عَ', kind: 'thin', audio: 'assets/audio/arabic/arp18_1.mp3' },
  { id: 19, char: 'غَ', kind: 'thick', audio: 'assets/audio/arabic/arp19_1.mp3' },
  { id: 20, char: 'فَ', kind: 'thin', audio: 'assets/audio/arabic/arp20_1.mp3' },
  { id: 21, char: 'قَ', kind: 'thick', audio: 'assets/audio/arabic/arp21_1.mp3' },
  { id: 22, char: 'كَ', kind: 'thin', audio: 'assets/audio/arabic/arp22_1.mp3' },
  { id: 23, char: 'لَ', kind: 'thin', audio: 'assets/audio/arabic/arp23_1.mp3' },
  { id: 24, char: 'مَ', kind: 'thin', audio: 'assets/audio/arabic/arp24_1.mp3' },
  { id: 25, char: 'نَ', kind: 'thin', audio: 'assets/audio/arabic/arp25_1.mp3' },
  { id: 26, char: 'وَ', kind: 'thin', audio: 'assets/audio/arabic/arp26_1.mp3' },
  { id: 27, char: 'هَ', kind: 'thin', audio: 'assets/audio/arabic/arp27_1.mp3' },
  { id: 28, char: 'ىَ', kind: 'thin', audio: 'assets/audio/arabic/arp28_1.mp3' },
];

export const fethaById = (id) => FETHA_LETTERS.find((l) => l.id === id);

export const FETHA_CONTRAST_PAIRS = [
  { id: 'sin-sad', thinId: 12, thickId: 14 },
  { id: 'te-ti', thinId: 3, thickId: 16 },
  { id: 'dal-dad', thinId: 8, thickId: 15 },
  { id: 'kef-kaf', thinId: 22, thickId: 21 },
];
