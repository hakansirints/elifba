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

/**
 * Sayfa 19: Üstün ile Okuma Örnekleri (7 satır × 6 kelime = 42 kelime)
 * Diyanet / DİTİB kaynaklı kelimeler ve birebir orijinal ses kayıtları.
 */
export const FETHA_WORD_ROWS = [
  [
    { id: '1-A', word: 'رَزَقَ', parts: ['رَ', 'زَ', 'قَ'], audio: 'assets/audio/arabic/arp01_3.mp3' },
    { id: '1-B', word: 'وَرَدَ', parts: ['وَ', 'رَ', 'دَ'], audio: 'assets/audio/arabic/arp02_2.mp3' },
    { id: '1-C', word: 'دَرَجَ', parts: ['دَ', 'رَ', 'جَ'], audio: 'assets/audio/arabic/arp03_2.mp3' },
    { id: '1-D', word: 'دَرَكَ', parts: ['دَ', 'رَ', 'كَ'], audio: 'assets/audio/arabic/arp04_2.mp3' },
    { id: '1-E', word: 'وَزَنَ', parts: ['وَ', 'زَ', 'نَ'], audio: 'assets/audio/arabic/arp05_2.mp3' },
    { id: '1-F', word: 'وَزَرَ', parts: ['وَ', 'زَ', 'رَ'], audio: 'assets/audio/arabic/arp06_2.mp3' },
  ],
  [
    { id: '2-A', word: 'وَرَثَ', parts: ['وَ', 'رَ', 'ثَ'], audio: 'assets/audio/arabic/arp07_2.mp3' },
    { id: '2-B', word: 'مَثَلَ', parts: ['مَ', 'ثَ', 'لَ'], audio: 'assets/audio/arabic/arp08_2.mp3' },
    { id: '2-C', word: 'ذَكَرَ', parts: ['ذَ', 'كَ', 'رَ'], audio: 'assets/audio/arabic/arp09_2.mp3' },
    { id: '2-D', word: 'ذَهَبَ', parts: ['ذَ', 'هَ', 'بَ'], audio: 'assets/audio/arabic/arp10_2.mp3' },
    { id: '2-E', word: 'ظَهَرَ', parts: ['ظَ', 'هَ', 'رَ'], audio: 'assets/audio/arabic/arp11_2.mp3' },
    { id: '2-F', word: 'ظَلَمَ', parts: ['ظَ', 'لَ', 'مَ'], audio: 'assets/audio/arabic/arp12_2.mp3' },
  ],
  [
    { id: '3-A', word: 'حَلَبَ', parts: ['حَ', 'لَ', 'بَ'], audio: 'assets/audio/arabic/arp13_2.mp3' },
    { id: '3-B', word: 'تَرَكَ', parts: ['تَ', 'رَ', 'كَ'], audio: 'assets/audio/arabic/arp14_2.mp3' },
    { id: '3-C', word: 'رَصَدَ', parts: ['رَ', 'صَ', 'دَ'], audio: 'assets/audio/arabic/arp15_2.mp3' },
    { id: '3-D', word: 'وَجَدَ', parts: ['وَ', 'جَ', 'دَ'], audio: 'assets/audio/arabic/arp16_2.mp3' },
    { id: '3-E', word: 'حَسَدَ', parts: ['حَ', 'سَ', 'دَ'], audio: 'assets/audio/arabic/arp17_2.mp3' },
    { id: '3-F', word: 'يَدَكَ', parts: ['يَ', 'دَ', 'كَ'], audio: 'assets/audio/arabic/arp18_2.mp3' },
  ],
  [
    { id: '4-A', word: 'كَذَبَ', parts: ['كَ', 'ذَ', 'بَ'], audio: 'assets/audio/arabic/arp19_2.mp3' },
    { id: '4-B', word: 'طَلَبَ', parts: ['طَ', 'لَ', 'بَ'], audio: 'assets/audio/arabic/arp20_2.mp3' },
    { id: '4-C', word: 'فَطَرَ', parts: ['فَ', 'طَ', 'رَ'], audio: 'assets/audio/arabic/arp21_2.mp3' },
    { id: '4-D', word: 'كَسَرَ', parts: ['كَ', 'سَ', 'رَ'], audio: 'assets/audio/arabic/arp22_2.mp3' },
    { id: '4-E', word: 'جَزَرَ', parts: ['جَ', 'زَ', 'رَ'], audio: 'assets/audio/arabic/arp23_2.mp3' },
    { id: '4-F', word: 'فَرَقَ', parts: ['فَ', 'رَ', 'قَ'], audio: 'assets/audio/arabic/arp24_2.mp3' },
  ],
  [
    { id: '5-A', word: 'دَخَلَ', parts: ['دَ', 'خَ', 'لَ'], audio: 'assets/audio/arabic/arp25_2.mp3' },
    { id: '5-B', word: 'نَشَرَ', parts: ['نَ', 'شَ', 'رَ'], audio: 'assets/audio/arabic/arp26_2.mp3' },
    { id: '5-C', word: 'خَلَقَ', parts: ['خَ', 'لَ', 'قَ'], audio: 'assets/audio/arabic/arp27_2.mp3' },
    { id: '5-D', word: 'صَدَرَ', parts: ['صَ', 'دَ', 'رَ'], audio: 'assets/audio/arabic/arp28_2.mp3' },
    { id: '5-E', word: 'ضَرَبَ', parts: ['ضَ', 'رَ', 'بَ'], audio: 'assets/audio/arabic/arp29_1.mp3' },
    { id: '5-F', word: 'وَقَبَ', parts: ['وَ', 'قَ', 'بَ'], audio: 'assets/audio/arabic/arp30.mp3' },
  ],
  [
    { id: '6-A', word: 'غَلَظَ', parts: ['غَ', 'لَ', 'ظَ'], audio: 'assets/audio/arabic/arp31.mp3' },
    { id: '6-B', word: 'نَزَلَ', parts: ['نَ', 'زَ', 'لَ'], audio: 'assets/audio/arabic/arp32.mp3' },
    { id: '6-C', word: 'اَفَلَ', parts: ['اَ', 'فَ', 'لَ'], audio: 'assets/audio/arabic/arp33.mp3' },
    { id: '6-D', word: 'قَتَلَ', parts: ['قَ', 'تَ', 'لَ'], audio: 'assets/audio/arabic/arp34.mp3' },
    { id: '6-E', word: 'نَهَوَ', parts: ['نَ', 'هَ', 'وَ'], audio: 'assets/audio/arabic/arp35.mp3' },
    { id: '6-F', word: 'بَلَغَ', parts: ['بَ', 'لَ', 'غَ'], audio: 'assets/audio/arabic/arp36.mp3' },
  ],
  [
    { id: '7-A', word: 'رَفَضَ', parts: ['رَ', 'فَ', 'ضَ'], audio: 'assets/audio/arabic/arp37.mp3' },
    { id: '7-B', word: 'رَفَعَ', parts: ['رَ', 'فَ', 'عَ'], audio: 'assets/audio/arabic/arp38.mp3' },
    { id: '7-C', word: 'فَطَرَ', parts: ['فَ', 'طَ', 'رَ'], audio: 'assets/audio/arabic/arp39.mp3' },
    { id: '7-D', word: 'حَرَمَ', parts: ['حَ', 'رَ', 'مَ'], audio: 'assets/audio/arabic/arp40.mp3' },
    { id: '7-E', word: 'خَرَجَ', parts: ['خَ', 'رَ', 'جَ'], audio: 'assets/audio/arabic/arp41.mp3' },
    { id: '7-F', word: 'عَرَشَ', parts: ['عَ', 'رَ', 'شَ'], audio: 'assets/audio/arabic/arp42.mp3' },
  ],
];
