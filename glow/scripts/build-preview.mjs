// Turns the web export (dist/) into preview/, a copy that works when hosted in a subfolder,
// such as a private Claude artifact link you can open on your phone.
//
//   npx expo export --platform web && node scripts/build-preview.mjs
//
// Expo's web build assumes it is served from the root of a domain ("/_expo/...", "/assets/...").
// This makes those paths relative, embeds the icon font, and resets the address to "/" so the
// app's routes match. Needs `asyncRoutes.web: false` in app.json so every screen is in one bundle.
import { cpSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
const out = join(root, 'preview');

rmSync(out, { recursive: true, force: true });
cpSync(dist, out, { recursive: true });
// Some hosts reserve names that start with "_", so the bundle folder is renamed.
renameSync(join(out, '_expo'), join(out, 'bundle'));

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

for (const file of walk(out)) {
  if (file.endsWith('.map')) {
    rmSync(file);
    continue;
  }
  if (!/\.(js|html)$/.test(file)) continue;
  const text = readFileSync(file, 'utf8')
    .replaceAll('"/_expo/', '"bundle/')
    .replaceAll('"/assets/', '"assets/')
    .replaceAll('href="/favicon.ico"', 'href="favicon.ico"')
    .replace(/\n\/\/# sourceMappingURL=.*$/m, '');
  writeFileSync(file, inlineFonts(text));
}

// Embed font files so icons still load where the host blocks cross-origin font requests.
function inlineFonts(text) {
  return text.replace(/"(assets\/[^"]+\.ttf)"/g, (match, rel) => {
    const data = readFileSync(join(out, rel)).toString('base64');
    return `"data:font/ttf;base64,${data}"`;
  });
}

const boot = `<script>
(function () {
  // Resolve the app's files next to this page, then show the app's home route.
  var dir = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '');
  var base = document.createElement('base');
  base.href = dir;
  document.head.appendChild(base);
  try { if (location.pathname !== '/') history.replaceState(null, '', '/'); } catch (e) {}
})();
</script>
    <meta name="claude:search" content="Glow is a self-care habit tracker for a daily glow-up. You pick areas like skin, hair, body, style, sleep and confidence, check off small daily habits, read beauty and grooming tips, and watch your streak on a progress calendar. Warm rose and stone colors in a phone-style layout." />
    <meta name="theme-color" content="#FAF7F4" />`;

const indexPath = join(out, 'index.html');
writeFileSync(
  indexPath,
  readFileSync(indexPath, 'utf8')
    .replace('<meta charset="utf-8" />', `<meta charset="utf-8" />\n    ${boot}`)
    .replace('<meta httpEquiv="X-UA-Compatible" content="IE=edge" />\n', ''),
);

console.log(`Preview written to ${out}`);
