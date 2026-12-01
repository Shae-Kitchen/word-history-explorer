import { langInfo, isReconstructed } from './languages.js';

// Plain-language explanations for Wiktionary's relationship labels.
export const RELATIONS = {
  inherited: {
    label: 'Inherited',
    verb: 'passed down into',
    help: 'Handed down naturally from parent language to child language, generation after generation.',
  },
  borrowed: {
    label: 'Borrowed',
    verb: 'borrowed into',
    help: 'Taken over from another language, usually through contact such as trade, conquest or travel.',
  },
  'learned borrowing': {
    label: 'Learned borrowing',
    verb: 'borrowed by scholars into',
    help: 'Borrowed on purpose by educated writers, usually from Latin or Greek texts rather than speech.',
  },
  'semi-learned borrowing': {
    label: 'Semi-learned borrowing',
    verb: 'borrowed, partly through books, into',
    help: 'Borrowed from a classical language but then reshaped by everyday speech.',
  },
  'unadapted borrowing': {
    label: 'Unadapted borrowing',
    verb: 'borrowed unchanged into',
    help: 'Borrowed with its original spelling and form largely kept.',
  },
  'orthographic borrowing': {
    label: 'Borrowed spelling',
    verb: 'borrowed in writing into',
    help: 'Borrowed through its written form.',
  },
  derived: {
    label: 'Derived',
    verb: 'passed into',
    help: 'A source further back in the chain. Wiktionary uses “derived” when the exact route (inherited or borrowed) isn’t specified.',
  },
  calque: {
    label: 'Calque',
    verb: 'translated piece by piece into',
    help: 'Copied by translating each part of the word, rather than borrowing the word itself.',
  },
  'partial calque': {
    label: 'Partial calque',
    verb: 'partly translated into',
    help: 'Partly translated and partly borrowed.',
  },
  'semantic loan': {
    label: 'Semantic loan',
    verb: 'lent its meaning to',
    help: 'An existing word took on a new meaning under the influence of another language.',
  },
  transliteration: {
    label: 'Transliteration',
    verb: 'was spelled out in',
    help: 'Written in a new alphabet, letter by letter.',
  },
};

export function relationInfo(rel) {
  return RELATIONS[rel] || { label: rel, verb: 'passed into', help: '' };
}

/**
 * Turn one etymology into an ordered list of story steps, oldest first,
 * ending with the modern English word.
 */
export function buildSteps(word, ety) {
  const older = [...(ety.stages || [])].reverse();
  const steps = older.map((s) => ({
    ...s,
    info: langInfo(s.lang),
    reconstructed: isReconstructed(s.lang, s.term),
  }));
  steps.push({
    lang: 'en',
    langName: 'English',
    term: word,
    gloss: null,
    rel: null,
    info: langInfo('en'),
    modern: true,
  });
  // Each step (except the last) says how the form moved to the next step.
  // Wiktionary attaches the relation to the older form ("borrowed from X"),
  // so the relation of step i describes the hop from i to i+1.
  return steps;
}

export function countLanguages(steps) {
  return new Set(steps.map((s) => s.langName)).size;
}

export const CERTAINTY = {
  unknown: {
    title: 'Origin unknown',
    body: 'Wiktionary records that this word’s ultimate origin is unknown. The steps below are the part of its history that can be traced; anything earlier is lost.',
  },
  uncertain: {
    title: 'Origin uncertain',
    body: 'Scholars don’t agree on part of this history. Steps marked “proposed” are leading theories rather than settled facts, so read the full note below before treating them as certain.',
  },
  hedged: {
    title: 'Some steps are probable, not certain',
    body: 'Wiktionary describes part of this history with words like “probably” or “possibly”. The full note below explains what is known and what is still debated.',
  },
};
