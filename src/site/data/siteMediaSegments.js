/**
 * Sure ve dua videolarındaki her ayet/bölüm için saniye aralıkları ([startSec, endSec]).
 * - Ayete / dua parçasına tıklayınca video açılmadan sadece o aralık sesli okunur.
 * - Modern Video Oynatıcı (Model B) içindeki ayet atlama çipleri de bu veriyi kullanır.
 */

export const SURAH_VIDEO_SEGMENTS = {
  // Fâtiha (7 ayet, besmele 1. ayet)
  fatiha: {
    basmala: null,
    ayahs: [
      [0.85, 7.21],
      [8.22, 14.85],
      [17.04, 21.28],
      [23.31, 27.52],
      [29.82, 36.94],
      [39.28, 44.61],
      [46.28, 64.03],
    ],
  },
  // Fîl (Besmele + 5 ayet)
  fil: {
    basmala: [0.73, 6.87],
    ayahs: [
      [7.82, 16.06],
      [17.12, 23.47],
      [23.94, 30.84],
      [31.29, 40.85],
      [41.34, 48.09],
    ],
  },
  // Kureyş (Besmele + 4 ayet)
  kureys: {
    basmala: [0.88, 5.32],
    ayahs: [
      [6.37, 10.34],
      [10.93, 19.16],
      [19.77, 25.09],
      [25.76, 39.35],
    ],
  },
  // Mâûn (Besmele + 7 ayet — görsel takip okuyla doğrulandı)
  maun: {
    basmala: [0.64, 5.33],
    ayahs: [
      [6.33, 10.54],
      [10.94, 19.89],
      [20.93, 28.4],
      [29.53, 33.4],
      [33.4, 41.49],
      [42.42, 48.2],
      [48.2, 54.02],
    ],
  },
  // Kevser (Besmele + 3 ayet)
  kevser: {
    basmala: [0.86, 7.02],
    ayahs: [
      [7.52, 14.17],
      [14.77, 18.56],
      [19.06, 24.26],
    ],
  },
  // Kâfirûn (Besmele + 6 ayet)
  kafirun: {
    basmala: [0.88, 6.12],
    ayahs: [
      [7.03, 12.23],
      [12.69, 18.19],
      [18.66, 27.31],
      [27.91, 34.53],
      [35.08, 43.23],
      [43.74, 48.95],
    ],
  },
  // Nasr (Besmele + 3 ayet)
  nasr: {
    basmala: [1.17, 6.18],
    ayahs: [
      [7.37, 13.76],
      [14.44, 24.87],
      [25.7, 38.23],
    ],
  },
  // Tebbet (Besmele + 5 ayet)
  tebbet: {
    basmala: [0.85, 5.84],
    ayahs: [
      [7.36, 14.32],
      [15.79, 23.22],
      [23.97, 31.51],
      [32.15, 36.04],
      [36.7, 43.65],
    ],
  },
  // İhlâs (Besmele + 4 ayet)
  ihlas: {
    basmala: [0.95, 6.17],
    ayahs: [
      [6.96, 10.15],
      [10.75, 13.53],
      [14.1, 17.52],
      [18.09, 23.08],
    ],
  },
  // Felak (Besmele + 5 ayet)
  felak: {
    basmala: [0.85, 7.21],
    ayahs: [
      [7.88, 12.02],
      [12.49, 16.5],
      [17.03, 23.01],
      [23.47, 30.78],
      [31.25, 37.2],
    ],
  },
  // Nâs (Besmele + 6 ayet)
  nas: {
    basmala: [0.81, 7.21],
    ayahs: [
      [7.86, 13.75],
      [14.29, 18.18],
      [18.66, 22.82],
      [23.23, 30.71],
      [31.06, 38.85],
      [39.38, 45.93],
    ],
  },
  // Âyetü'l-Kürsî (Besmele + 8 bölüm)
  'ayetel-kursi': {
    basmala: [0.86, 6.68],
    ayahs: [
      [8.04, 18.24],
      [19.18, 25.85],
      [26.86, 33.16],
      [34.21, 43.92],
      [45.0, 51.63],
      [52.67, 65.21],
      [65.83, 72.26],
      [72.62, 84.37],
    ],
  },
};

export const PRAYER_VIDEO_SEGMENTS = {
  'ezan-duasi': [
    [0.0, 6.46],
    [7.32, 10.22],
    [11.14, 15.56],
    [16.42, 21.73],
    [23.27, 27.92],
  ],
  amentu: [
    [0.61, 5.35],
    [5.45, 8.99],
    [9.43, 13.35],
    [13.4, 18.67],
    [19.55, 23.58],
    [24.52, 39.34],
  ],
  subhaneke: [
    [5.48, 12.54],
    [13.52, 16.45],
    [17.51, 20.96],
    [22.3, 27.06],
    [28.04, 33.33],
  ],
  ettahiyyatu: [
    [4.8, 15.95],
    [17.38, 29.87],
    [31.08, 43.51],
    [44.44, 53.79],
    [54.61, 63.97],
  ],
  salli: [
    [5.31, 20.57],
    [21.58, 37.06],
    [37.92, 45.67],
  ],
  barik: [
    [5.25, 20.04],
    [21.32, 36.97],
    [37.68, 45.43],
  ],
  // Rabbenâ Âtinâ (tek nefeste idğamlı okunduğu için "Allâhu Ekber" sonrası baştan sona temiz okunur)
  'rabbena-atina': [
    [5.55, 26.35],
    [5.55, 26.35],
    [5.55, 26.35],
    [5.55, 26.35],
  ],
  // Rabbenağfirlî (tek nefeste bağlı okunduğu için "Allâhu Ekber" sonrası baştan sona temiz okunur)
  rabbenagfirli: [
    [5.55, 19.46],
    [5.55, 19.46],
    [5.55, 19.46],
    [5.55, 19.46],
  ],
  // Kunût-1 (görsel takip okuyla 6 kart birebir hizalandı)
  'kunut-1': [
    [5.18, 18.4],
    [19.5, 25.62],
    [26.51, 30.88],
    [31.8, 36.85],
    [36.85, 41.55],
    [42.27, 48.65],
  ],
  'kunut-2': [
    [5.08, 14.86],
    [15.76, 20.17],
    [20.84, 26.74],
    [27.38, 34.64],
  ],
};
