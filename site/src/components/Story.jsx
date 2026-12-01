import { useEffect, useMemo, useRef, useState } from 'react';
import WorldMap from './WorldMap.jsx';
import { buildSteps, countLanguages, relationInfo, CERTAINTY } from '../lib/story.js';
import { wiktionaryUrl } from '../lib/data.js';

function Term({ step }) {
  return (
    <span className="term" lang={step.lang === 'en' ? 'en' : undefined}>
      {step.term || <em className="term-missing">form not recorded</em>}
    </span>
  );
}

function StepCard({ step, next, index, total, innerRef, active }) {
  const rel = next ? relationInfo(step.rel) : null;
  const firstStep = index === 0;
  return (
    <section
      ref={innerRef}
      data-index={index}
      className={`step ${active ? 'is-active' : ''} ${step.modern ? 'step-modern' : ''}`}
      aria-label={`Step ${index + 1} of ${total}: ${step.langName}`}
    >
      <div className="step-meta">
        <span className="step-num">
          {index + 1}/{total}
        </span>
        <span className="step-lang">{step.langName}</span>
        {step.info?.era && <span className="step-era">{step.info.era}</span>}
      </div>

      <p className="step-lede">
        {step.modern
          ? 'And today, in English:'
          : firstStep
            ? 'The trail begins with'
            : 'Then it became'}
      </p>
      <h3 className="step-term">
        <Term step={step} />
      </h3>
      {step.translit && <p className="step-translit">romanized as “{step.translit}”</p>}
      {step.alts?.length > 0 && <p className="step-alts">also written {step.alts.join(', ')}</p>}
      {step.gloss && <p className="step-gloss">meaning “{step.gloss}”</p>}

      <div className="chips">
        {step.reconstructed && (
          <span
            className="chip chip-recon"
            title="No written records survive. Linguists rebuilt this form by comparing its descendants; the asterisk (*) marks it as reconstructed."
          >
            Reconstructed *
          </span>
        )}
        {step.proposed && (
          <span className="chip chip-proposed" title="A leading theory, not an established fact.">
            Proposed
          </span>
        )}
        {step.info?.approximateFromFamily && (
          <span className="chip" title="We placed this on the map by its language family, so the location is very rough.">
            Location very rough
          </span>
        )}
      </div>

      {next && (
        <p className="step-hop">
          <span className={`hop-rel rel-${(step.rel || '').replace(/\s+/g, '-')}`} title={rel.help}>
            {rel.label}
          </span>{' '}
          {rel.verb} <strong>{next.langName}</strong>
          {next.modern ? '.' : ' …'}
        </p>
      )}
    </section>
  );
}

function Spellings({ steps, oldSpellings }) {
  const withTerms = steps.filter((s) => s.term);
  if (withTerms.length < 2 && !oldSpellings?.length) return null;
  return (
    <section className="panel spellings" aria-labelledby="spell-h">
      <h2 id="spell-h">How the spelling changed</h2>
      <ol className="spell-line">
        {withTerms.map((s, i) => (
          <li key={i}>
            <span className="spell-term">{s.term}</span>
            {s.translit && <span className="spell-translit">{s.translit}</span>}
            <span className="spell-lang">{s.langName}</span>
          </li>
        ))}
      </ol>
      {oldSpellings?.length > 0 && (
        <p className="muted">
          Older or archaic English spellings: <span className="old-spellings">{oldSpellings.join(', ')}</span>
        </p>
      )}
    </section>
  );
}

function Cousins({ word, entry, ety, known, onPick }) {
  const english = entry.cousins || [];
  const doublets = (ety.doublets || []).filter((d) => d !== word);
  const cognates = ety.cognates || [];
  if (!english.length && !doublets.length && !cognates.length) return null;
  return (
    <section className="panel cousins" aria-labelledby="cousin-h">
      <h2 id="cousin-h">Cousin words</h2>
      {doublets.length > 0 && (
        <>
          <h3>Same ancestor, different road into English</h3>
          <p className="muted">These “doublets” come from the same source word but arrived by a separate route.</p>
          <ul className="word-chips">
            {doublets.map((d) => (
              <li key={d}>
                {known.has(d) ? (
                  <button type="button" onClick={() => onPick(d)}>
                    {d}
                  </button>
                ) : (
                  <span>{d}</span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {english.filter((c) => !doublets.includes(c.word)).length > 0 && (
        <>
          <h3>English words that share an ancestor</h3>
          <ul className="word-chips">
            {english
              .filter((c) => !doublets.includes(c.word))
              .map((c) => (
                <li key={c.word}>
                  <button type="button" onClick={() => onPick(c.word)} title={`Shared ancestor: ${c.via}`}>
                    {c.word}
                  </button>
                </li>
              ))}
          </ul>
        </>
      )}
      {cognates.length > 0 && (
        <>
          <h3>Relatives in other languages</h3>
          <ul className="cognates">
            {cognates.map((c, i) => (
              <li key={i}>
                <span className="cog-term">{c.term}</span>
                <span className="cog-lang">{c.langName}</span>
                {c.gloss && <span className="cog-gloss">“{c.gloss}”</span>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default function Story({ word, entry, known, onPick }) {
  const [etyIdx, setEtyIdx] = useState(0);
  const etys = entry.etymologies;
  const ety = etys[Math.min(etyIdx, etys.length - 1)];
  const steps = useMemo(() => buildSteps(word, ety), [word, ety]);
  const [active, setActive] = useState(0);
  const refs = useRef([]);

  useEffect(() => {
    setEtyIdx(0);
  }, [word]);

  useEffect(() => {
    setActive(0);
    refs.current = refs.current.slice(0, steps.length);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) {
          const idx = Number(visible[visible.length - 1].target.dataset.index);
          setActive(idx);
        }
      },
      // On narrow screens the map sits on top, so watch a band lower down.
      {
        rootMargin: window.matchMedia('(max-width: 820px)').matches ? '-68% 0px -28% 0px' : '-45% 0px -50% 0px',
        threshold: 0,
      },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [steps]);

  const certainty = CERTAINTY[ety.certainty];
  const nLangs = countLanguages(steps);
  const hasChain = steps.length > 1;

  return (
    <article className="story">
      <header className="story-head">
        <p className="kicker">{ety.pos?.join(' · ')}</p>
        <h1 className="story-word">{word}</h1>
        {ety.gloss && <p className="story-gloss">{ety.gloss}</p>}
        {hasChain ? (
          <p className="story-intro">
            Wiktionary traces <strong>{word}</strong> back through {nLangs} language{nLangs === 1 ? '' : 's'}. Scroll to follow
            it, from its oldest known form to the word you use today.
          </p>
        ) : (
          <p className="story-intro">
            Wiktionary doesn’t list a step-by-step path for this word, but it does have a note on where it came from. You’ll
            find it below.
          </p>
        )}

        {etys.length > 1 && (
          <div className="ety-tabs" role="tablist" aria-label="Separate origins">
            <span className="muted">This spelling has {etys.length} unrelated origins:</span>
            {etys.map((e, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === etyIdx}
                className={i === etyIdx ? 'is-on' : ''}
                onClick={() => setEtyIdx(i)}
                type="button"
              >
                {i + 1}. {e.pos?.[0]}
                {e.gloss ? `: ${e.gloss.slice(0, 40)}${e.gloss.length > 40 ? '…' : ''}` : ''}
              </button>
            ))}
          </div>
        )}

        {certainty && (
          <aside className={`certainty certainty-${ety.certainty}`} role="note">
            <strong>{certainty.title}.</strong> {certainty.body}
          </aside>
        )}
      </header>

      {hasChain && (
        <div className="scrolly">
          <div className="scrolly-map">
            <WorldMap steps={steps} active={active} />
          </div>
          <div className="scrolly-steps">
            {steps.map((s, i) => (
              <StepCard
                key={`${etyIdx}-${i}`}
                step={s}
                next={steps[i + 1]}
                index={i}
                total={steps.length}
                active={i === active}
                innerRef={(el) => (refs.current[i] = el)}
              />
            ))}
            <p className="order-note muted">
              The order follows Wiktionary’s entry. Some steps may be influences on the word rather than direct ancestors;
              the full note below has the details.
            </p>
          </div>
        </div>
      )}

      <Spellings steps={steps} oldSpellings={ety.oldSpellings} />
      <Cousins word={word} entry={entry} ety={ety} known={known} onPick={onPick} />

      <section className="panel source" aria-labelledby="note-h">
        <h2 id="note-h">The full note from Wiktionary</h2>
        {ety.text.split('\n').map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className="attribution">
          Source:{' '}
          <a href={wiktionaryUrl(word)} target="_blank" rel="noopener noreferrer">
            “{word}” on Wiktionary
          </a>
          , by Wiktionary contributors, licensed under{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">
            CC BY-SA 4.0
          </a>
          . Extracted with Wiktextract via kaikki.org. This page shortens and restructures the entry; the original has the full
          detail and references.
        </p>
      </section>
    </article>
  );
}
