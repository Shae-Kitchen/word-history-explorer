// Approximate home regions and time spans for the languages that show up
// most often in English etymologies.
//
// These are deliberately rough: a single dot for the area where a language
// was mainly spoken (or, for reconstructed proto-languages, where scholars
// most often place it). Dates are approximate and given only as context.
// They are written by hand for this site and are not from Wiktionary.
//
// [lat, lon, region label, era label]

const L = {
  // English and its direct ancestors
  en: [52.6, -1.5, 'England, and later worldwide', 'c. 1500 to today'],
  enm: [52.4, -1.6, 'England', 'c. 1150 to 1500'],
  ang: [52.0, -1.2, 'England', 'c. 450 to 1150'],
  sco: [56.0, -3.6, 'Scotland', 'c. 1450 to today'],
  'gmw-pro': [53.3, 8.5, 'North Sea coast', 'c. 1st to 5th century (reconstructed)'],
  'gem-pro': [56.0, 10.0, 'Southern Scandinavia and northern Germany', 'c. 500 BCE to 200 CE (reconstructed)'],
  gem: [55.0, 10.0, 'Northern Europe', 'Germanic languages'],
  'ine-pro': [48.0, 40.0, 'Pontic–Caspian steppe (the most widely cited, but debated, homeland)', 'c. 4500 to 2500 BCE (reconstructed)'],

  // Germanic relatives
  non: [61.0, 8.5, 'Scandinavia and the Norse world', 'c. 800 to 1300'],
  is: [64.1, -21.9, 'Iceland', 'today'],
  fo: [62.0, -6.8, 'Faroe Islands', 'today'],
  da: [55.7, 12.6, 'Denmark', 'today'],
  sv: [59.3, 18.1, 'Sweden', 'today'],
  nb: [59.9, 10.8, 'Norway', 'today'],
  nn: [61.0, 7.0, 'Norway', 'today'],
  no: [59.9, 10.8, 'Norway', 'today'],
  de: [51.0, 10.0, 'Germany, Austria and Switzerland', 'today'],
  gmh: [49.5, 10.5, 'Southern and central Germany', 'c. 1050 to 1350'],
  goh: [48.5, 10.0, 'Southern Germany', 'c. 750 to 1050'],
  gml: [53.6, 10.0, 'Northern Germany and the Hanseatic ports', 'c. 1200 to 1600'],
  osx: [52.3, 9.0, 'Northwestern Germany', 'c. 800 to 1200'],
  nds: [53.3, 9.0, 'Northern Germany', 'today'],
  nl: [52.2, 5.3, 'Netherlands and Belgium', 'today'],
  dum: [51.2, 4.4, 'Low Countries', 'c. 1150 to 1500'],
  odt: [51.8, 5.8, 'Low Countries', 'c. 500 to 1150'],
  frk: [50.5, 5.5, 'Lower Rhine region', 'c. 3rd to 8th century'],
  fy: [53.2, 5.8, 'Friesland', 'today'],
  ofs: [53.3, 6.6, 'Frisian coast', 'c. 1150 to 1550'],
  got: [45.0, 28.0, 'Lower Danube', 'c. 4th to 6th century'],
  yi: [52.2, 21.0, 'Central and Eastern Europe', 'c. 1000 to today'],
  af: [-33.9, 18.4, 'South Africa', 'today'],

  // Latin and the Romance languages
  la: [41.9, 12.5, 'Rome and the Roman world', 'c. 75 BCE to 200 CE (Classical)'],
  'la-lat': [41.9, 12.5, 'Late Roman Empire', 'c. 200 to 600'],
  'la-vul': [43.5, 10.5, 'Everyday speech across the Roman world', 'c. 1st to 8th century'],
  'la-med': [48.8, 6.0, 'Churches, courts and universities of Europe', 'c. 500 to 1500'],
  'la-new': [50.0, 8.0, 'Scholars across Europe', 'c. 1500 to today'],
  'la-ecc': [41.9, 12.5, 'The Western Church', 'c. 200 to today'],
  'itc-pro': [42.5, 13.0, 'Italian peninsula', 'c. 1000 BCE (reconstructed)'],
  fro: [48.8, 2.4, 'Northern France', 'c. 850 to 1400'],
  frm: [47.5, 1.9, 'France', 'c. 1400 to 1600'],
  fr: [46.6, 2.4, 'France', 'c. 1600 to today'],
  xno: [51.5, -0.6, 'England, after the Norman Conquest', 'c. 1066 to 1400'],
  nrf: [49.2, -0.4, 'Normandy', 'today'],
  pro: [43.6, 3.9, 'Southern France', 'c. 1000 to 1500'],
  oc: [43.6, 1.4, 'Southern France', 'today'],
  it: [43.0, 11.5, 'Italy', 'today'],
  'roa-oit': [43.8, 11.3, 'Italy', 'c. 950 to 1400'],
  es: [40.4, -3.7, 'Spain, and later the Americas', 'today'],
  osp: [42.3, -3.7, 'Castile', 'c. 950 to 1500'],
  pt: [39.5, -8.0, 'Portugal, and later Brazil', 'today'],
  ca: [41.4, 2.2, 'Catalonia', 'today'],
  ro: [44.4, 26.1, 'Romania', 'today'],
  roa: [45.0, 5.0, 'Western and southern Europe', 'Romance languages'],

  // Greek
  grc: [37.97, 23.73, 'Greece and the eastern Mediterranean', 'c. 800 BCE to 300 CE'],
  'grk-pro': [40.0, 22.0, 'Southern Balkans', 'c. 2000 BCE (reconstructed)'],
  gkm: [41.0, 28.97, 'Byzantine Empire', 'c. 600 to 1450'],
  el: [37.98, 23.73, 'Greece', 'today'],

  // Celtic
  'cel-pro': [48.0, 8.0, 'Central Europe', 'c. 1000 BCE (reconstructed)'],
  xtg: [46.5, 3.0, 'Gaul (modern France)', 'c. 300 BCE to 500 CE'],
  sga: [53.5, -7.5, 'Ireland', 'c. 600 to 900'],
  ga: [53.3, -8.0, 'Ireland', 'today'],
  gd: [57.4, -5.0, 'Scottish Highlands', 'today'],
  cy: [52.4, -3.6, 'Wales', 'today'],

  // Slavic, Baltic, Uralic
  'sla-pro': [51.0, 27.0, 'Eastern Europe', 'c. 500 CE (reconstructed)'],
  cu: [41.1, 20.8, 'The Balkans', 'c. 850 to 1100'],
  orv: [50.45, 30.5, 'Kyivan Rus’', 'c. 1000 to 1400'],
  ru: [55.75, 37.6, 'Russia', 'today'],
  uk: [50.45, 30.5, 'Ukraine', 'today'],
  pl: [52.2, 21.0, 'Poland', 'today'],
  cs: [50.1, 14.4, 'Czechia', 'today'],
  sk: [48.1, 17.1, 'Slovakia', 'today'],
  sh: [44.8, 20.5, 'Western Balkans', 'today'],
  zlw: [51.0, 17.0, 'Central Europe', 'West Slavic languages'],
  lt: [54.7, 25.3, 'Lithuania', 'today'],
  hu: [47.5, 19.0, 'Hungary', 'today'],
  fi: [60.2, 24.9, 'Finland', 'today'],

  // Middle East and North Africa
  ar: [24.5, 42.0, 'Arabian Peninsula, then a vast region from Spain to Persia', 'c. 400 to today'],
  he: [31.8, 35.2, 'Land of Israel', 'today'],
  hbo: [31.8, 35.2, 'Ancient Israel and Judah', 'c. 1000 to 200 BCE'],
  arc: [33.5, 36.3, 'The Levant and Mesopotamia', 'c. 900 BCE to 700 CE'],
  syc: [37.15, 38.8, 'Upper Mesopotamia', 'c. 100 to 800'],
  akk: [33.1, 44.4, 'Mesopotamia', 'c. 2500 to 500 BCE'],
  sux: [31.3, 46.0, 'Southern Mesopotamia', 'c. 3000 to 2000 BCE'],
  egy: [26.0, 32.5, 'Egypt', 'c. 3000 BCE to 300 CE'],
  cop: [30.0, 31.2, 'Egypt', 'c. 200 to 1300'],
  ota: [41.0, 28.97, 'Ottoman Empire', 'c. 1300 to 1928'],
  tr: [39.9, 32.9, 'Turkey', 'today'],
  fa: [32.65, 51.67, 'Persia (Iran)', 'today'],
  'fa-cls': [32.65, 51.67, 'Persia and Central Asia', 'c. 800 to 1800'],
  pal: [29.6, 52.5, 'Persia', 'c. 300 BCE to 900 CE'],
  peo: [29.9, 52.9, 'Achaemenid Persia', 'c. 600 to 300 BCE'],

  // South Asia
  'iir-pro': [52.0, 60.0, 'Central Asian steppe', 'c. 2000 BCE (reconstructed)'],
  'inc-pro': [32.0, 70.0, 'Northwestern South Asia', 'c. 1800 BCE (reconstructed)'],
  sa: [27.0, 80.0, 'Northern India', 'c. 1500 BCE onward'],
  pi: [25.6, 85.1, 'Northern India', 'c. 300 BCE onward'],
  pra: [25.5, 80.0, 'Northern India', 'c. 500 BCE to 1000 CE'],
  'pra-sau': [27.5, 77.7, 'Around Mathura, northern India', 'c. 300 to 1000'],
  pgd: [34.0, 72.0, 'Gandhara (modern Pakistan and Afghanistan)', 'c. 300 BCE to 300 CE'],
  hi: [28.6, 77.2, 'Northern India', 'today'],
  ur: [28.6, 77.2, 'Northern India and Pakistan', 'today'],
  'inc-hnd': [28.6, 77.2, 'Northern India', 'c. 1500 to today'],
  bn: [23.7, 90.4, 'Bengal', 'today'],
  mr: [19.0, 75.0, 'Maharashtra', 'today'],
  ta: [11.0, 78.5, 'Tamil Nadu and Sri Lanka', 'today'],
  te: [16.5, 80.6, 'Andhra Pradesh and Telangana', 'today'],
  ml: [10.5, 76.5, 'Kerala', 'today'],
  dra: [13.0, 78.0, 'Southern India', 'Dravidian languages'],

  // East and Southeast Asia, Pacific
  zh: [34.3, 108.9, 'China', 'today'],
  cmn: [39.9, 116.4, 'Northern China', 'today'],
  yue: [23.1, 113.3, 'Guangdong and Hong Kong', 'today'],
  nan: [24.5, 118.1, 'Southern Fujian and Taiwan', 'today'],
  'nan-hbl': [24.5, 118.1, 'Southern Fujian and Taiwan', 'today'],
  zhx: [34.0, 110.0, 'China', 'Sinitic languages'],
  ltc: [34.3, 108.9, 'China', 'c. 600 to 1000'],
  och: [34.6, 112.4, 'Yellow River valley', 'c. 1200 to 200 BCE'],
  ja: [35.7, 139.7, 'Japan', 'today'],
  ko: [37.6, 127.0, 'Korea', 'today'],
  ms: [3.1, 101.7, 'Malay Peninsula and archipelago', 'today'],
  id: [-6.2, 106.8, 'Indonesia', 'today'],
  tl: [14.6, 121.0, 'Philippines', 'today'],
  haw: [21.3, -157.8, 'Hawaiʻi', 'today'],
  mi: [-38.1, 176.2, 'Aotearoa New Zealand', 'today'],

  // Africa
  sw: [-6.2, 39.2, 'East African coast', 'today'],

  // The Americas
  nci: [19.43, -99.13, 'Central Mexico (Aztec Empire)', 'c. 1300 to 1700'],
  nah: [19.43, -99.13, 'Central Mexico', 'today'],
  'azc-nah-pro': [21.5, -102.5, 'Mexico', '(reconstructed)'],
  qu: [-13.5, -72.0, 'Andes', 'today'],
  tpw: [-23.0, -45.0, 'Coast of Brazil', 'c. 1500 to 1800'],
};

// Rough fallbacks when we only know the family, keyed by code prefix.
const FAMILY = {
  gem: 'gem', gmw: 'gem-pro', gmq: 'non', roa: 'roa', itc: 'la', cel: 'cel-pro',
  sla: 'sla-pro', zle: 'orv', zlw: 'zlw', zls: 'cu', inc: 'sa', ira: 'fa',
  sem: 'arc', grk: 'grc', azc: 'nci', zhx: 'zhx', dra: 'dra', ine: 'ine-pro',
  la: 'la', fr: 'fr', nan: 'nan', grc: 'grc', ar: 'ar', fa: 'fa', de: 'de', es: 'es', en: 'en',
};

export function langInfo(code) {
  if (!code) return null;
  let entry = L[code];
  let approximateFromFamily = false;
  if (!entry) {
    const fam = FAMILY[code.split('-')[0]];
    if (fam && L[fam]) {
      entry = L[fam];
      approximateFromFamily = true;
    }
  }
  if (!entry) return null;
  const [lat, lon, region, era] = entry;
    // "today" only describes modern languages; it reads oddly mid-story.
  const shownEra = approximateFromFamily || era === 'today' ? null : era;
  return { lat, lon, region, era: shownEra, approximateFromFamily };
}

export function isReconstructed(code, term) {
  return /-pro$/.test(code || '') || (term || '').startsWith('*');
}

export const ENGLISH = { lang: 'en', langName: 'English' };
