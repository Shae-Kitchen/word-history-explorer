// Makes sure site/public/data exists before a build.
// The full dataset is produced by pipeline/build_data.py (see the GitHub
// Action). If a host builds straight from the repo without it, fall back to
// the small committed sample so the site still works.
import { existsSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = join(site, 'public', 'data');
if (existsSync(join(data, 'index.json'))) {
  console.log('Using existing data in public/data');
} else {
  cpSync(join(site, 'sample-data'), data, { recursive: true });
  console.log('No full dataset found: using the 34-word sample. Run the "Build data and deploy" GitHub Action for the full one.');
}
