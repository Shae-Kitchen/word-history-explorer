import { useCallback, useEffect, useState } from 'react';
import SearchBar from './components/SearchBar.jsx';
import Story from './components/Story.jsx';
import NotFound from './components/NotFound.jsx';
import About from './components/About.jsx';
import { loadIndex, loadWord, normalize } from './lib/data.js';

const FEATURED = ['salary', 'nice', 'muscle', 'disaster', 'companion', 'window', 'algebra', 'clue', 'ketchup', 'avocado', 'silly', 'school'];

function readHash() {
  const h = decodeURIComponent(window.location.hash.replace(/^#\/?/, ''));
  if (h === 'about') return { page: 'about' };
  if (h.startsWith('w/')) return { page: 'word', word: h.slice(2) };
  return { page: 'home' };
}

export default function App() {
  const [route, setRoute] = useState(readHash);
  const [index, setIndex] = useState(null);
  const [indexError, setIndexError] = useState(null);
  const [state, setState] = useState({ status: 'idle' });

  useEffect(() => {
    const on = () => setRoute(readHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  useEffect(() => {
    loadIndex().then(setIndex, (e) => setIndexError(e.message));
  }, []);

  useEffect(() => {
    if (route.page !== 'word' || !index) return;
    const w = normalize(route.word);
    if (!index.set.has(w)) {
      setState({ status: 'missing', word: w });
      return;
    }
    setState({ status: 'loading', word: w });
    let alive = true;
    loadWord(w).then(
      (entry) => alive && setState(entry ? { status: 'ok', word: w, entry } : { status: 'missing', word: w }),
      () => alive && setState({ status: 'error', word: w }),
    );
    return () => {
      alive = false;
    };
  }, [route, index]);

  useEffect(() => {
    const t =
      route.page === 'word' ? `${normalize(route.word)} · Word History Explorer` : route.page === 'about' ? 'About · Word History Explorer' : 'Word History Explorer';
    document.title = t;
    window.scrollTo({ top: 0 });
  }, [route]);

  const go = useCallback((w) => {
    window.location.hash = `#/w/${encodeURIComponent(normalize(w))}`;
  }, []);

  const words = index?.words;
  const featured = index ? FEATURED.filter((w) => index.set.has(w)).slice(0, 8) : [];

  return (
    <div className="app">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <a href="#/" className="brand" aria-label="Word History Explorer home">
          <span className="brand-mark" aria-hidden="true">
            ⁂
          </span>{' '}
          Word History Explorer
        </a>
        {route.page !== 'home' && (
          <div className="topbar-search">
            <SearchBar initial={route.page === 'word' ? normalize(route.word) : ''} words={words} onSearch={go} />
          </div>
        )}
        <nav>
          <a href="#/about">About &amp; credits</a>
        </nav>
      </header>

      <main id="main">
        {indexError && (
          <p className="error" role="alert">
            {indexError} Run <code>npm run data:sample</code> (or the full build) to create the data files.
          </p>
        )}

        {route.page === 'home' && (
          <section className="home">
            <p className="kicker">Every word has a past</p>
            <h1 className="home-title">Where did your words come from?</h1>
            <p className="home-sub">
              Type an English word to follow it back through time, across languages and places, to the oldest form anyone
              can trace.
            </p>
            <SearchBar words={words} onSearch={go} big />
            {featured.length > 0 && (
              <div className="featured">
                <span className="muted">Try:</span>
                <ul className="word-chips">
                  {featured.map((w) => (
                    <li key={w}>
                      <button type="button" onClick={() => go(w)}>
                        {w}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {index && (
              <p className="muted small">
                {index.words.length.toLocaleString()} English word histories so far, from Wiktionary. Slang is not covered
                yet.
              </p>
            )}
          </section>
        )}

        {route.page === 'about' && <About meta={index?.meta} />}

        {route.page === 'word' && (
          <>
            {(state.status === 'loading' || (!index && !indexError)) && <p className="loading">Looking it up…</p>}
            {state.status === 'ok' && <Story word={state.word} entry={state.entry} known={index.set} onPick={go} />}
            {state.status === 'missing' && index && (
              <NotFound query={state.word} words={index.words} count={index.words.length} onPick={go} />
            )}
            {state.status === 'error' && (
              <p className="error" role="alert">
                Something went wrong loading “{state.word}”. Please try again.
              </p>
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <p>
          Word histories from{' '}
          <a href="https://en.wiktionary.org/" target="_blank" rel="noopener noreferrer">
            Wiktionary
          </a>{' '}
          contributors, available under{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">
            CC BY-SA 4.0
          </a>
          , extracted by{' '}
          <a href="https://github.com/tatuylonen/wiktextract" target="_blank" rel="noopener noreferrer">
            Wiktextract
          </a>{' '}
          via{' '}
          <a href="https://kaikki.org/" target="_blank" rel="noopener noreferrer">
            kaikki.org
          </a>
          . Map data:{' '}
          <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">
            Natural Earth
          </a>{' '}
          (public domain). <a href="#/about">Full credits</a>
        </p>
      </footer>
    </div>
  );
}
