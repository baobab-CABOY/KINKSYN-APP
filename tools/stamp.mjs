// Ties every file of a release together: index.html asks for css, js and data with ?v=<APP_VERSION>, and an import map does the
// same for every module, so a browser never mixes new and old cached files after an update. Run after a version bump or a new
// js file (tools/test-all.sh runs it; CI fails if stale).   node tools/stamp.mjs [--strip]  (--strip prints an unstamped page)
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const root = new URL('../', import.meta.url);
const v = readFileSync(new URL('js/config.js', root), 'utf8').match(/APP_VERSION = '([^']+)'/)[1];
const files = execSync('git ls-files --cached --others --exclude-standard js', { cwd: root, encoding: 'utf8' }).split('\n').filter(f => f.endsWith('.js')).sort();
let html = readFileSync(new URL('index.html', root), 'utf8');
html = html.replace(/\n  <!-- stamp -->[\s\S]*?<!-- \/stamp -->/, '').replace(/((?:href|src)="(?:css|js)\/[^"?]+)\?v=[^"]*"/g, '$1"');
if (process.argv.includes('--strip')) { process.stdout.write(html); process.exit(0); }
html = html.replace(/((?:href|src)="(?:css|js)\/[^"?]+)"/g, `$1?v=${v}"`);
const map = { imports: Object.fromEntries(files.map(f => [`./${f}`, `./${f}?v=${v}`])) };
html = html.replace('</title>', `</title>\n  <!-- stamp --><script type="importmap">${JSON.stringify(map)}</script><!-- /stamp -->`);
writeFileSync(new URL('index.html', root), html);
