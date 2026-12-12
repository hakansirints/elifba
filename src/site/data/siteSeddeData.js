/**
 * Sayfa 30 (Şedde) ve Sayfa 31 (Şedde ile Okuma Örnekleri) verileri.
 * Tüm Arapça yazımlar ve ses kayıtları doğrudan Diyanet/DITIB Elif-Ba kaynağından alınmıştır.
 */

export const SEDDE_NARRATION = {
  tr: 'assets/audio/turkish/turkce_6.mp3',
  de: 'assets/audio/german/almanca_6.mp3',
};

export const SEDDE_EXAMPLE_AUDIO = 'assets/audio/arabic/arp04_13.mp3'; // جَلَّ

export const SEDDE_TRIO_ROWS = [
  [
    { id: 's30-empty', placeholder: true },
    { id: 's30-01', trio: ['اَبَّ', 'اِبَّ', 'اُبَّ'], audio: 'assets/audio/arabic/arp01_13.mp3' },
    { id: 's30-02', trio: ['اَتَّ', 'اِتَّ', 'اُتَّ'], audio: 'assets/audio/arabic/arp02_13.mp3' },
    { id: 's30-03', trio: ['اَثَّ', 'اِثَّ', 'اُثَّ'], audio: 'assets/audio/arabic/arp03_13.mp3' },
  ],
  [
    { id: 's30-04', trio: ['اَجَّ', 'اِجَّ', 'اُجَّ'], audio: 'assets/audio/arabic/arp04_12.mp3' },
    { id: 's30-05', trio: ['اَحَّ', 'اِحَّ', 'اُحَّ'], audio: 'assets/audio/arabic/arp05_13.mp3' },
    { id: 's30-06', trio: ['اَخَّ', 'اِخَّ', 'اُخَّ'], audio: 'assets/audio/arabic/arp06_12.mp3' },
    { id: 's30-07', trio: ['اَدَّ', 'اِدَّ', 'اُدَّ'], audio: 'assets/audio/arabic/arp07_12.mp3' },
  ],
  [
    { id: 's30-08', trio: ['اَذَّ', 'اِذَّ', 'اُذَّ'], audio: 'assets/audio/arabic/arp08_12.mp3' },
    { id: 's30-09', trio: ['اَرَّ', 'اِرَّ', 'اُرَّ'], audio: 'assets/audio/arabic/arp09_12.mp3' },
    { id: 's30-10', trio: ['اَزَّ', 'اِزَّ', 'اُزَّ'], audio: 'assets/audio/arabic/arp10_13.mp3' },
    { id: 's30-11', trio: ['اَسَّ', 'اِسَّ', 'اُسَّ'], audio: 'assets/audio/arabic/arp11_13.mp3' },
  ],
  [
    { id: 's30-12', trio: ['اَشَّ', 'اِشَّ', 'اُشَّ'], audio: 'assets/audio/arabic/arp12_13.mp3' },
    { id: 's30-13', trio: ['اَصَّ', 'اِصَّ', 'اُصَّ'], audio: 'assets/audio/arabic/arp13_13.mp3' },
    { id: 's30-14', trio: ['اَضَّ', 'اِضَّ', 'اُضَّ'], audio: 'assets/audio/arabic/arp14_13.mp3' },
    { id: 's30-15', trio: ['اَطَّ', 'اِطَّ', 'اُطَّ'], audio: 'assets/audio/arabic/arp15_13.mp3' },
  ],
  [
    { id: 's30-16', trio: ['اَظَّ', 'اِظَّ', 'اُظَّ'], audio: 'assets/audio/arabic/arp16_12.mp3' },
    { id: 's30-17', trio: ['اَعَّ', 'اِعَّ', 'اُعَّ'], audio: 'assets/audio/arabic/arp17_13.mp3' },
    { id: 's30-18', trio: ['اَغَّ', 'اِغَّ', 'اُغَّ'], audio: 'assets/audio/arabic/arp18_13.mp3' },
    { id: 's30-19', trio: ['اَفَّ', 'اِفَّ', 'اُفَّ'], audio: 'assets/audio/arabic/arp19_13.mp3' },
  ],
  [
    { id: 's30-20', trio: ['اَقَّ', 'اِقَّ', 'اُقَّ'], audio: 'assets/audio/arabic/arp20_13.mp3' },
    { id: 's30-21', trio: ['اَكَّ', 'اِكَّ', 'اُكَّ'], audio: 'assets/audio/arabic/arp21_13.mp3' },
    { id: 's30-22', trio: ['اَلَّ', 'اِلَّ', 'اُلَّ'], audio: 'assets/audio/arabic/arp22_13.mp3' },
    { id: 's30-23', trio: ['اَمَّ', 'اِمَّ', 'اُمَّ'], audio: 'assets/audio/arabic/arp23_13.mp3' },
  ],
  [
    { id: 's30-24', trio: ['اَنَّ', 'اِنَّ', 'اُنَّ'], audio: 'assets/audio/arabic/arp24_13.mp3' },
    { id: 's30-25', trio: ['اَوَّ', 'اِوَّ', 'اُوَّ'], audio: 'assets/audio/arabic/arp25_13.mp3' },
    { id: 's30-26', trio: ['اَهَّ', 'اِهَّ', 'اُهَّ'], audio: 'assets/audio/arabic/arp26_12.mp3' },
    { id: 's30-27', trio: ['اَيَّ', 'اِيَّ', 'اُيَّ'], audio: 'assets/audio/arabic/arp27_12.mp3' },
  ],
];

export const SEDDE_CEZIM_PAIRS = [
  {
    id: 'cmp-01',
    cezimTrio: ['اَبْ', 'اِبْ', 'اُبْ'],
    cezimAudio: 'assets/audio/arabic/arp01_11.mp3',
    seddeTrio: ['اَبَّ', 'اِبَّ', 'اُبَّ'],
    seddeAudio: 'assets/audio/arabic/arp01_13.mp3',
  },
  {
    id: 'cmp-02',
    cezimTrio: ['اَتْ', 'اِتْ', 'اُتْ'],
    cezimAudio: 'assets/audio/arabic/arp02_11.mp3',
    seddeTrio: ['اَتَّ', 'اِتَّ', 'اُتَّ'],
    seddeAudio: 'assets/audio/arabic/arp02_13.mp3',
  },
  {
    id: 'cmp-13',
    cezimTrio: ['اَصْ', 'اِصْ', 'اُصْ'],
    cezimAudio: 'assets/audio/arabic/arp13_11.mp3',
    seddeTrio: ['اَصَّ', 'اِصَّ', 'اُصَّ'],
    seddeAudio: 'assets/audio/arabic/arp13_13.mp3',
  },
  {
    id: 'cmp-24',
    cezimTrio: ['اَنْ', 'اِنْ', 'اُنْ'],
    cezimAudio: 'assets/audio/arabic/arp24_11.mp3',
    seddeTrio: ['اَنَّ', 'اِنَّ', 'اُنَّ'],
    seddeAudio: 'assets/audio/arabic/arp24_13.mp3',
  },
];

export const SEDDE_WORD_ROWS = [
  [
    { id: 's31-01', word: 'اَنَّ', syl: ['اَنْ', 'نَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp01_14.mp3' },
    { id: 's31-02', word: 'دَلَّ', syl: ['دَلْ', 'لَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp02_14.mp3' },
    { id: 's31-03', word: 'رَدَّ', syl: ['رَدْ', 'دَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp03_14.mp3' },
    { id: 's31-04', word: 'جَلَّ', syl: ['جَلْ', 'لَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp04_13.mp3' },
    { id: 's31-05', word: 'رَبَّ', syl: ['رَبْ', 'بَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp05_14.mp3' },
    { id: 's31-06', word: 'اِنَّ', syl: ['اِنْ', 'نَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp06_13.mp3' },
  ],
  [
    { id: 's31-07', word: 'سَلَّ', syl: ['سَلْ', 'لَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp07_13.mp3' },
    { id: 's31-08', word: 'عَلَّمَ', syl: ['عَلْ', 'لَ', 'مَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp08_13.mp3' },
    { id: 's31-09', word: 'سَلَّمَ', syl: ['سَلْ', 'لَ', 'مَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp09_13.mp3' },
    { id: 's31-10', word: 'مَدَّ', syl: ['مَدْ', 'دَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp10_14.mp3' },
    { id: 's31-11', word: 'فَرَّ', syl: ['فَرْ', 'رَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp11_14.mp3' },
    { id: 's31-12', word: 'شَدَّ', syl: ['شَدْ', 'دَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp12_14.mp3' },
  ],
  [
    { id: 's31-13', word: 'اَوَّلَ', syl: ['اَوْ', 'وَ', 'لَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp13_14.mp3' },
    { id: 's31-14', word: 'طَهَّرَ', syl: ['طَهْ', 'هَ', 'رَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp14_14.mp3' },
    { id: 's31-15', word: 'بَلَّغَ', syl: ['بَلْ', 'لَ', 'غَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp15_14.mp3' },
    { id: 's31-16', word: 'يُسَبِّحُ', syl: ['يُ', 'سَبْ', 'بِ', 'حُ'], seddeIdx: [1, 2], audio: 'assets/audio/arabic/arp16_13.mp3' },
    { id: 's31-17', word: 'يُعَلِّمُ', syl: ['يُ', 'عَلْ', 'لِ', 'مُ'], seddeIdx: [1, 2], audio: 'assets/audio/arabic/arp17_14.mp3' },
    { id: 's31-18', word: 'سَبَّحَ', syl: ['سَبْ', 'بَ', 'حَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp18_14.mp3' },
  ],
  [
    { id: 's31-19', word: 'لَعَلَّكُمْ', syl: ['لَ', 'عَلْ', 'لَ', 'كُمْ'], seddeIdx: [1, 2], audio: 'assets/audio/arabic/arp19_14.mp3' },
    { id: 's31-20', word: 'قَدَّمَ', syl: ['قَدْ', 'دَ', 'مَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp20_14.mp3' },
    { id: 's31-21', word: 'قَدَّرَ', syl: ['قَدْ', 'دَ', 'رَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp21_14.mp3' },
    { id: 's31-22', word: 'رَبَّنَا', syl: ['رَبْ', 'بَ', 'نَا'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp22_14.mp3' },
    { id: 's31-23', word: 'كُلُّ', syl: ['كُلْ', 'لُ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp23_14.mp3' },
    { id: 's31-24', word: 'قَدَّمْنَا', syl: ['قَدْ', 'دَمْ', 'نَا'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp24_14.mp3' },
  ],
  [
    { id: 's31-25', word: 'تُسَلِّمُ', syl: ['تُ', 'سَلْ', 'لِ', 'مُ'], seddeIdx: [1, 2], audio: 'assets/audio/arabic/arp25_14.mp3' },
    { id: 's31-26', word: 'فَسَبِّحْ', syl: ['فَ', 'سَبْ', 'بِحْ'], seddeIdx: [1, 2], audio: 'assets/audio/arabic/arp26_13.mp3' },
    { id: 's31-27', word: 'يُكَذِّبُ', syl: ['يُ', 'كَذْ', 'ذِ', 'بُ'], seddeIdx: [1, 2], audio: 'assets/audio/arabic/arp27_13.mp3' },
    { id: 's31-28', word: 'رَبُّكُمْ', syl: ['رَبْ', 'بُ', 'كُمْ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp28_11.mp3' },
    { id: 's31-29', word: 'صَدَّقْتَ', syl: ['صَدْ', 'دَقْ', 'تَ'], seddeIdx: [0, 1], audio: 'assets/audio/arabic/arp29_8.mp3' },
    { id: 's31-30', word: 'يُصَرِّفُ', syl: ['يُ', 'صَرْ', 'رِ', 'فُ'], seddeIdx: [1, 2], audio: 'assets/audio/arabic/arp30_7.mp3' },
  ],
];
