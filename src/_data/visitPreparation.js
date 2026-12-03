import fs from 'node:fs';

export default JSON.parse(fs.readFileSync(new URL('./visit-preparation.json', import.meta.url), 'utf8'));
