import { useMemo } from 'react';
import { suggest } from '../lib/data.js';

export default function NotFound({ query, words, count, onPick }) {
  const isPhrase = /\s/.test(query);
  const looksOdd = !/^[a-z'-]+$/.test(query);
  const suggestions = useMemo(() => suggest(query.replace(/\s+/g, ''), words, 8), [query, words]);

  return (
    <section className="notfound" aria-live="polite">
      <p className="kicker">Not in the collection yet</p>
      <h1>
        We don’t have the history of “<span className="nf-word">{query}</span>” yet.
      </h1>
      <p>
        This explorer covers {count ? count.toLocaleString() : 'a growing number of'} English words, drawn from Wiktionary,
        and the collection is expanding. We would rather say we don’t know than guess, so if a word’s history isn’t well
        documented, it isn’t shown.
      </p>
      <ul className="nf-reasons muted">
        {isPhrase && <li>We cover single words, not phrases. Try one word at a time.</li>}
        {!isPhrase && looksOdd && <li>Words with numbers, symbols or accented letters aren’t covered yet.</li>}
        <li>Slang and very new words aren’t covered yet. Their histories deserve care, and we want to get them right.</li>
        <li>Names of people and places aren’t included.</li>
      </ul>

      {suggestions.length > 0 && (
        <>
          <h2>Words we do have that look similar</h2>
          <ul className="word-chips">
            {suggestions.map((w) => (
              <li key={w}>
                <button type="button" onClick={() => onPick(w)}>
                  {w}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
