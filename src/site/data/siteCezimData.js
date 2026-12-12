/**
 * Sayfa 28 (Cezim / Tutar) ve Sayfa 29 (Cezim ile Okuma Örnekleri) verileri.
 * Tüm Arapça yazımlar ve ses kayıtları doğrudan Diyanet/DITIB Elif-Ba kaynağından alınmıştır.
 */

export const CEZIM_NARRATION = {
  tr: 'assets/audio/turkish/turkce_5.mp3',
  de: 'assets/audio/german/almanca_5.mp3',
};

export const CEZIM_TRIO_ROWS = [
  [
    { id: 'c28-empty', placeholder: true },
    { id: 'c28-01', trio: ['اَبْ', 'اِبْ', 'اُبْ'], audio: 'assets/audio/arabic/arp01_11.mp3' },
    { id: 'c28-02', trio: ['اَتْ', 'اِتْ', 'اُتْ'], audio: 'assets/audio/arabic/arp02_11.mp3' },
    { id: 'c28-03', trio: ['اَثْ', 'اِثْ', 'اُثْ'], audio: 'assets/audio/arabic/arp03_11.mp3' },
  ],
  [
    { id: 'c28-04', trio: ['اَجْ', 'اِجْ', 'اُجْ'], audio: 'assets/audio/arabic/arp04_10.mp3' },
    { id: 'c28-05', trio: ['اَحْ', 'اِحْ', 'اُحْ'], audio: 'assets/audio/arabic/arp05_11.mp3' },
    { id: 'c28-06', trio: ['اَخْ', 'اِخْ', 'اُخْ'], audio: 'assets/audio/arabic/arp06_10.mp3' },
    { id: 'c28-07', trio: ['اَدْ', 'اِدْ', 'اُدْ'], audio: 'assets/audio/arabic/arp07_10.mp3' },
  ],
  [
    { id: 'c28-08', trio: ['اَذْ', 'اِذْ', 'اُذْ'], audio: 'assets/audio/arabic/arp08_10.mp3' },
    { id: 'c28-09', trio: ['اَرْ', 'اِرْ', 'اُرْ'], audio: 'assets/audio/arabic/arp09_10.mp3' },
    { id: 'c28-10', trio: ['اَزْ', 'اِزْ', 'اُزْ'], audio: 'assets/audio/arabic/arp10_11.mp3' },
    { id: 'c28-11', trio: ['اَسْ', 'اِسْ', 'اُسْ'], audio: 'assets/audio/arabic/arp11_11.mp3' },
  ],
  [
    { id: 'c28-12', trio: ['اَشْ', 'اِشْ', 'اُشْ'], audio: 'assets/audio/arabic/arp12_11.mp3' },
    { id: 'c28-13', trio: ['اَصْ', 'اِصْ', 'اُصْ'], audio: 'assets/audio/arabic/arp13_11.mp3' },
    { id: 'c28-14', trio: ['اَضْ', 'اِضْ', 'اُضْ'], audio: 'assets/audio/arabic/arp14_11.mp3' },
    { id: 'c28-15', trio: ['اَطْ', 'اِطْ', 'اُطْ'], audio: 'assets/audio/arabic/arp15_11.mp3' },
  ],
  [
    { id: 'c28-16', trio: ['اَظْ', 'اِظْ', 'اُظْ'], audio: 'assets/audio/arabic/arp16_11.mp3' },
    { id: 'c28-17', trio: ['اَعْ', 'اِعْ', 'اُعْ'], audio: 'assets/audio/arabic/arp17_11.mp3' },
    { id: 'c28-18', trio: ['اَغْ', 'اِغْ', 'اُغْ'], audio: 'assets/audio/arabic/arp18_11.mp3' },
    { id: 'c28-19', trio: ['اَفْ', 'اِفْ', 'اُفْ'], audio: 'assets/audio/arabic/arp19_11.mp3' },
  ],
  [
    { id: 'c28-20', trio: ['اَقْ', 'اِقْ', 'اُقْ'], audio: 'assets/audio/arabic/arp20_11.mp3' },
    { id: 'c28-21', trio: ['اَكْ', 'اِكْ', 'اُكْ'], audio: 'assets/audio/arabic/arp21_11.mp3' },
    { id: 'c28-22', trio: ['اَلْ', 'اِلْ', 'اُلْ'], audio: 'assets/audio/arabic/arp22_11.mp3' },
    { id: 'c28-23', trio: ['اَمْ', 'اِمْ', 'اُمْ'], audio: 'assets/audio/arabic/arp23_11.mp3' },
  ],
  [
    { id: 'c28-24', trio: ['اَنْ', 'اِنْ', 'اُنْ'], audio: 'assets/audio/arabic/arp24_11.mp3' },
    { id: 'c28-25', trio: ['اَوْ', 'اِوْ', 'اُوْ'], audio: 'assets/audio/arabic/arp25_11.mp3' },
    { id: 'c28-26', trio: ['اَهْ', 'اِهْ', 'اُهْ'], audio: 'assets/audio/arabic/arp26_10.mp3' },
    { id: 'c28-27', trio: ['اَيْ', 'اِيْ', 'اُيْ'], audio: 'assets/audio/arabic/arp27_10.mp3' },
  ],
];

export const CEZIM_THIN_COMPARE_IDS = ['c28-02', 'c28-11', 'c28-23', 'c28-24'];
export const CEZIM_THICK_COMPARE_IDS = ['c28-06', 'c28-13', 'c28-15', 'c28-20'];

export const CEZIM_WORD_ROWS = [
  [
    { id: 'c29-01', word: 'اَنْ', syl: ['اَنْ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp01_12.mp3' },
    { id: 'c29-02', word: 'اِنْ', syl: ['اِنْ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp02_12.mp3' },
    { id: 'c29-03', word: 'اِذْ', syl: ['اِذْ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp03_12.mp3' },
    { id: 'c29-04', word: 'كُنْ', syl: ['كُنْ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp04_11.mp3' },
    { id: 'c29-05', word: 'اَمْ', syl: ['اَمْ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp05_12.mp3' },
    { id: 'c29-06', word: 'لَنْ', syl: ['لَنْ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp06_11.mp3' },
  ],
  [
    { id: 'c29-07', word: 'قُلْ', syl: ['قُلْ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp07_11.mp3' },
    { id: 'c29-08', word: 'خُذْ', syl: ['خُذْ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp08_11.mp3' },
    { id: 'c29-09', word: 'هُمْ', syl: ['هُمْ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp09_11.mp3' },
    { id: 'c29-10', word: 'نَحْنُ', syl: ['نَحْ', 'نُ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp10_12.mp3' },
    { id: 'c29-11', word: 'سَوْفَ', syl: ['سَوْ', 'فَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp11_12.mp3' },
    { id: 'c29-12', word: 'اَنْتَ', syl: ['اَنْ', 'تَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp12_12.mp3' },
  ],
  [
    { id: 'c29-13', word: 'نِعْمَ', syl: ['نِعْ', 'مَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp13_12.mp3' },
    { id: 'c29-14', word: 'يَوْمَ', syl: ['يَوْ', 'مَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp14_12.mp3' },
    { id: 'c29-15', word: 'بَعْدَ', syl: ['بَعْ', 'دَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp15_12.mp3' },
    { id: 'c29-16', word: 'كَيْفَ', syl: ['كَيْ', 'فَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp16_24.mp3' },
    { id: 'c29-17', word: 'اَلَمْ تَرَ', syl: ['اَ', 'لَمْ', 'تَ', 'رَ'], cezimIdx: [1], audio: 'assets/audio/arabic/arp17_12.mp3' },
    { id: 'c29-18', word: 'يَرَوْنَ', syl: ['يَ', 'رَوْ', 'نَ'], cezimIdx: [1], audio: 'assets/audio/arabic/arp18_12.mp3' },
  ],
  [
    { id: 'c29-19', word: 'اَمْرِهِمْ', syl: ['اَمْ', 'رِ', 'هِمْ'], cezimIdx: [0, 2], audio: 'assets/audio/arabic/arp19_12.mp3' },
    { id: 'c29-20', word: 'اِلَيْهِمْ', syl: ['اِ', 'لَيْ', 'هِمْ'], cezimIdx: [1, 2], audio: 'assets/audio/arabic/arp20_12.mp3' },
    { id: 'c29-21', word: 'بَعْدِهِمْ', syl: ['بَعْ', 'دِ', 'هِمْ'], cezimIdx: [0, 2], audio: 'assets/audio/arabic/arp21_12.mp3' },
    { id: 'c29-22', word: 'اُنْزِلَتْ', syl: ['اُنْ', 'زِ', 'لَتْ'], cezimIdx: [0, 2], audio: 'assets/audio/arabic/arp22_12.mp3' },
    { id: 'c29-23', word: 'قَامَتْ', syl: ['قَا', 'مَتْ'], cezimIdx: [1], audio: 'assets/audio/arabic/arp23_12.mp3' },
    { id: 'c29-24', word: 'اَجَلُهُمْ', syl: ['اَ', 'جَ', 'لُ', 'هُمْ'], cezimIdx: [3], audio: 'assets/audio/arabic/arp24_12.mp3' },
  ],
  [
    { id: 'c29-25', word: 'مُهْتَدُونَ', syl: ['مُهْ', 'تَ', 'دُو', 'نَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp25_12.mp3' },
    { id: 'c29-26', word: 'لَمْ يَلِدْ', syl: ['لَمْ', 'يَ', 'لِدْ'], cezimIdx: [0, 2], audio: 'assets/audio/arabic/arp26_11.mp3' },
    { id: 'c29-27', word: 'وَلَمْ يَكُنْ', syl: ['وَ', 'لَمْ', 'يَ', 'كُنْ'], cezimIdx: [1, 3], audio: 'assets/audio/arabic/arp27_11.mp3' },
    { id: 'c29-28', word: 'نَسْتَعِينُ', syl: ['نَسْ', 'تَ', 'عِي', 'نُ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp28_10.mp3' },
    { id: 'c29-29', word: 'اِهْدِنَا', syl: ['اِهْ', 'دِ', 'نَا'], cezimIdx: [0], audio: 'assets/audio/arabic/arp29_7.mp3' },
    { id: 'c29-30', word: 'عَلَيْهِمْ', syl: ['عَ', 'لَيْ', 'هِمْ'], cezimIdx: [1, 2], audio: 'assets/audio/arabic/arp30_6.mp3' },
  ],
  [
    { id: 'c29-31', word: 'يَشْكُرُونَ', syl: ['يَشْ', 'كُ', 'رُو', 'نَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp31_4.mp3' },
    { id: 'c29-32', word: 'يَجْعَلُونَ', syl: ['يَجْ', 'عَ', 'لُو', 'نَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp32_4.mp3' },
    { id: 'c29-33', word: 'يَعْبُدُونَ', syl: ['يَعْ', 'بُ', 'دُو', 'نَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp33_4.mp3' },
    { id: 'c29-34', word: 'يَخْلُقُونَ', syl: ['يَخْ', 'لُ', 'قُو', 'نَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp34_4.mp3' },
    { id: 'c29-35', word: 'وَجَدْتُمْ', syl: ['وَ', 'جَدْ', 'تُمْ'], cezimIdx: [1, 2], audio: 'assets/audio/arabic/arp35_4.mp3' },
    { id: 'c29-36', word: 'اَرْسَلْنَا', syl: ['اَرْ', 'سَلْ', 'نَا'], cezimIdx: [0, 1], audio: 'assets/audio/arabic/arp36_3.mp3' },
  ],
  [
    { id: 'c29-37', word: 'اَنْعَمْتَ', syl: ['اَنْ', 'عَمْ', 'تَ'], cezimIdx: [0, 1], audio: 'assets/audio/arabic/arp37_3.mp3' },
    { id: 'c29-38', word: 'يُرْجَعُونَ', syl: ['يُرْ', 'جَ', 'عُو', 'نَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp38_3.mp3' },
    { id: 'c29-39', word: 'يَعْمَهُونَ', syl: ['يَعْ', 'مَ', 'هُو', 'نَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp39_3.mp3' },
    { id: 'c29-40', word: 'وَلَمْ يُولَدْ', syl: ['وَ', 'لَمْ', 'يُو', 'لَدْ'], cezimIdx: [1, 3], audio: 'assets/audio/arabic/arp40_3.mp3' },
    { id: 'c29-41', word: 'تَعْمَلُونَ', syl: ['تَعْ', 'مَ', 'لُو', 'نَ'], cezimIdx: [0], audio: 'assets/audio/arabic/arp41_3.mp3' },
    { id: 'c29-42', word: 'اَنْفُسِكُمْ', syl: ['اَنْ', 'فُ', 'سِ', 'كُمْ'], cezimIdx: [0, 3], audio: 'assets/audio/arabic/arp42_3.mp3' },
  ],
];
