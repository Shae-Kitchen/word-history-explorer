export default function About({ meta }) {
  return (
    <article className="about">
      <p className="kicker">About and credits</p>
      <h1>Where these stories come from</h1>

      <h2>The data</h2>
      <p>
        Every word history on this site comes from{' '}
        <a href="https://en.wiktionary.org/" target="_blank" rel="noopener noreferrer">
          English Wiktionary
        </a>
        , the free dictionary written by volunteers. Wiktionary’s etymologies are researched and cited by its contributors, and
        each word page here links back to its original entry so you can check the sources.
      </p>
      <p>
        The Wiktionary pages were turned into structured data by{' '}
        <a href="https://github.com/tatuylonen/wiktextract" target="_blank" rel="noopener noreferrer">
          Wiktextract
        </a>
        , an open-source tool by Tatu Ylonen, and downloaded from{' '}
        <a href="https://kaikki.org/" target="_blank" rel="noopener noreferrer">
          kaikki.org
        </a>
        .{meta?.built ? ` This copy of the data was processed on ${meta.built}.` : ''}
      </p>
      <p className="cite">
        Tatu Ylonen. 2022. Wiktextract: Wiktionary as Machine-Readable Structured Data. In <em>Proceedings of the 13th
        Conference on Language Resources and Evaluation (LREC)</em>, pages 1317–1325, Marseille.
      </p>

      <h2>License</h2>
      <p>
        Wiktionary text is by{' '}
        <a href="https://en.wiktionary.org/wiki/Special:History" target="_blank" rel="noopener noreferrer">
          Wiktionary contributors
        </a>{' '}
        and is available under the{' '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">
          Creative Commons Attribution-ShareAlike 4.0 License (CC BY-SA 4.0)
        </a>
        . This site shortens, reorders and restructures that text into stories. Those adapted word histories, and the data
        files this site loads, are shared under the same CC BY-SA 4.0 license.
      </p>

      <h2>The map</h2>
      <p>
        Coastlines come from{' '}
        <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">
          Natural Earth
        </a>{' '}
        (public domain), packaged by{' '}
        <a href="https://github.com/topojson/world-atlas" target="_blank" rel="noopener noreferrer">
          world-atlas
        </a>{' '}
        (ISC License). The dot for each language and its date range were added by hand for this site. They are rough guides,
        not research findings: languages spread across wide areas and changed gradually, and the homelands of reconstructed
        languages like Proto-Indo-European are still debated.
      </p>

      <h2>Being honest about what we know</h2>
      <ul>
        <li>
          When Wiktionary marks an origin as <strong>unknown</strong> or <strong>uncertain</strong>, or uses words like
          “probably”, the story says so at the top.
        </li>
        <li>
          Forms with an asterisk (*) are <strong>reconstructed</strong>: no written record survives, and linguists rebuilt
          them by comparing later languages.
        </li>
        <li>Words with too little documented history to tell a story are left out instead of padded.</li>
        <li>Slang isn’t covered yet. We’d rather add it carefully than get it wrong.</li>
      </ul>

      <h2>Software</h2>
      <p>
        Built with React and Vite (MIT License), d3-geo and topojson-client (ISC License). Typefaces: Fraunces and Inter
        (SIL Open Font License), served by Google Fonts.
      </p>
    </article>
  );
}
