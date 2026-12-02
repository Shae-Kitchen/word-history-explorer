# Word History Explorer

Type an English word and scroll through its history: the languages it passed
through, where they were spoken, how the spelling changed, and the words it is
related to. All word histories come from [Wiktionary](https://en.wiktionary.org/),
so every story links back to a cited, community-maintained source.

A portfolio project. Static site, no backend, no accounts, no cost to host.

## What's in a word page

- **Scrolling story** from the oldest traceable form to modern English, one
  card per language, with how the word moved on (inherited, borrowed, calque…).
- **Map** that pans and zooms to each language's rough home region as you scroll.
  Reconstructed languages (the ones with `*` forms) get a dashed ring, because
  their homelands are estimates.
- **Spelling through time**, plus older English spellings Wiktionary records.
- **Cousin words**: doublets (same source, different route into English),
  English words that share an ancestor, and relatives in other languages.
- **Honesty notes**: when Wiktionary marks an origin as unknown, uncertain, or
  "probably", the page says so up front, and proposed steps are labeled.
- **Full Wiktionary note** with a link to the original entry and the license.

When a word isn't covered, the site says so plainly, explains why (slang,
names, phrases and poorly documented words are left out for now), and suggests
similar words it does have.

## How it works

```
kaikki.org dump (.jsonl.gz, ~2.9 GB)
        │
        ▼
pipeline/build_data.py   (Python, standard library only)
  • keeps English single words that have an etymology, skips slang-only entries
  • turns Wiktionary etymology templates (inh, bor, der, …) into a chain of stages
  • flags uncertain origins, collects cognates and doublets, finds English cousins
  • writes small JSON files:
        site/public/data/index.json        every covered word
        site/public/data/meta.json         build info + list of shards
        site/public/data/words/<prefix>.json  word histories, split by prefix
        │
        ▼
site/  (React + Vite, JSX)
  loads index.json once, then only the one shard a search needs
```

## Running it locally

Requires Node 20+ and Python 3.9+.

```bash
cd site
npm install
npm run data:sample   # builds data from the 34-word sample in pipeline/sample/
npm run dev           # http://localhost:5173
```

## Building the full dataset

The full dump is large, so this is usually done by the GitHub Action
(`.github/workflows/build-and-deploy.yml`, run it from the Actions tab). To do
it on your own computer instead:

```bash
curl -LO https://kaikki.org/dictionary/raw-wiktextract-data.jsonl.gz
python3 pipeline/build_data.py raw-wiktextract-data.jsonl.gz --out site/public/data
cd site && npm run build      # static site in site/dist/
```

The script streams the gzipped file, so it never needs to be unpacked. Useful
options: `--min-text` / `--min-stages` (how much history a word needs before
it's included), `--max-cousins`, `--max-shard-words`.

## Hosting

`site/dist/` is a plain static folder; any static host works.

**GitHub Pages:** in the repo's Settings → Pages, set *Source* to
**GitHub Actions** (not "Deploy from a branch"), then run the
"Build data and deploy" workflow. It builds the full dataset and publishes it.

**Other hosts (Cloudflare Pages, Netlify, Vercel):** point them at the repo
root, build command `npm run build`, output folder `site/dist`. A host that
builds straight from the repo doesn't download the full Wiktionary dump, so it
falls back to the 34-word sample in `site/sample-data/`. For the full dataset,
upload the `site` artifact from a workflow run instead.

The workflow deploys to GitHub Pages (free for public repositories). Cloudflare Pages and
Netlify are free alternatives that also work with private repositories.

## Licenses

- **Code**: MIT, see [LICENSE](LICENSE).
- **Word histories and data files**: adapted from Wiktionary, CC BY-SA 4.0,
  extracted with Wiktextract via kaikki.org. See [DATA-LICENSE.md](DATA-LICENSE.md).
- **Map**: Natural Earth (public domain) via world-atlas (ISC).

## Known limitations

- Wiktionary's coverage varies. Common words are well documented; rarer ones
  can be thin, and those are skipped rather than padded.
- Steps are shown in the order Wiktionary lists them. Occasionally a listed
  source is an influence rather than a direct ancestor; the full note on each
  page has the detail.
- Map locations and dates are hand-made approximations, labeled as such.
