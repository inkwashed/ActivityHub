/* Run before publishing builder changes. Content hashes invalidate stale assets. */
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname, '..');
const defaults = ['.', 'apps/post', 'apps/my-restaurant', 'apps/my-restaurant/basic.html', 'apps/pizza', 'apps/pizza/basic.html', 'apps/parfait', 'apps/parfait/basic.html', 'apps/sandwich', 'apps/sandwich/basic.html', 'apps/avatar', 'apps/avatar/basic.html', '_dev/builder', '_dev/builder/basic.html', 'apps/class-supplies', 'apps/class-supplies/basic.html', 'apps/paper-craft', 'apps/paper-craft/basic.html', 'apps/my-town', 'apps/my-town/basic.html', 'apps/school-tour', 'apps/sentence-explorer', 'myblog/NH1-5', 'myblog/NH6-5', 'myblog/NH6-6', 'myblog/NH6-6/basic.html', 'myblog/NH2-4', 'myblog/journal', 'docs/style-guide.html', 'shared/app-recover.html'];
const check = process.argv.includes('--check');
const requested = process.argv.slice(2).filter(arg => arg !== '--check');
for (const app of requested.length ? requested : defaults) {
  if (!defaults.includes(app)) throw new Error(`Unknown app: ${app}`);
  const file = path.join(root, app.endsWith('.html') ? app : path.join(app, 'index.html'));
  const html = fs.readFileSync(file, 'utf8');
  // Inline the canonical status artwork: external SVG <use> can be blank on
  // local-file pages or if the external asset is unavailable. Keep one source.
  let prepared = html;
  if (html.includes('id="work-file-status"') || html.includes('id="basic-work-files"')) {
    const source = fs.readFileSync(path.join(root, 'shared/icons/file-sync.svg'), 'utf8');
    let shapes = source.match(/<svg[^>]*>([\s\S]*?)<\/svg>/)[1].replace(/id="sync-/g, 'class="sync-');
    if (html.includes('id="basic-work-files"')) shapes = shapes.replace(/<path class="sync-attention"[^>]*\/>/g, '');
    prepared = prepared.replace(/(<(?:button|a) id="(?:work-file-status|basic-work-files)"[^>]*>)<svg[\s\S]*?<\/svg>/, '$1<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + shapes + '</svg>');
  }
  const updated = prepared.replace(/\b(src|href)="([^"?#]+\.(?:js|css|svg))(?:\?v=[^"#]+)?"/g, (match, attr, url) => {
    if (/^(?:[a-z]+:|\/\/)/i.test(url)) return match;
    const asset = path.resolve(path.dirname(file), url);
    const version = createHash('sha256').update(fs.readFileSync(asset)).digest('hex').slice(0, 12);
    return `${attr}="${url}?v=${version}"`;
  });
  if (updated !== html) {
    if (check) { console.error(`${app}: stale asset versions`); process.exitCode = 1; }
    else fs.writeFileSync(file, updated);
  }
  if (!check) console.log(`${app}: asset versions synchronized`);
}
