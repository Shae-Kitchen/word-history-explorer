# Data license and credits

## Word histories: CC BY-SA 4.0

All etymology content shown on the site, the sample file in
`pipeline/sample/`, and the data files produced by `pipeline/build_data.py`
(`site/public/data/`) are adapted from **English Wiktionary**
(<https://en.wiktionary.org/>), written by Wiktionary contributors.

Wiktionary text is available under the
[Creative Commons Attribution-ShareAlike 4.0 International License](https://creativecommons.org/licenses/by-sa/4.0/)
(CC BY-SA 4.0). The build script shortens, filters and restructures that text
(for example, it removes cognate lists from the prose and turns etymology
templates into a step-by-step chain). These adapted works are shared under
the same license, CC BY-SA 4.0.

Every word page on the site links to its original Wiktionary entry, and the
site footer and About page carry the license notice.

## Extraction: Wiktextract and kaikki.org

The Wiktionary dump was converted to JSON by
[Wiktextract](https://github.com/tatuylonen/wiktextract) and downloaded from
[kaikki.org](https://kaikki.org/dictionary/rawdata.html). As requested by its
author, please cite:

> Tatu Ylonen. 2022. Wiktextract: Wiktionary as Machine-Readable Structured
> Data. In *Proceedings of the 13th Conference on Language Resources and
> Evaluation (LREC)*, pages 1317–1325, Marseille.

## Map

- Coastlines: [Natural Earth](https://www.naturalearthdata.com/), public domain.
- Packaged as TopoJSON by [world-atlas](https://github.com/topojson/world-atlas), ISC License.
- Language locations and date ranges in `site/src/lib/languages.js` were
  written by hand for this project as rough guides. They are not from
  Wiktionary.

## Fonts

Fraunces and Inter, SIL Open Font License 1.1, served by Google Fonts.
