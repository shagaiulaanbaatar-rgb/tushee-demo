import { build } from 'esbuild';
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { extname, join, relative, sep } from 'node:path';

// Sites Worker ESM serves a single bundle. Embed the verified Next static export
// so its fonts, generated route data and ordinary HTML share the API's origin.
const types = {
  '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.png': 'image/png', '.ico': 'image/x-icon',
};
const assets = {};
const root = 'out';
for (const file of await readdir(root, { recursive: true, withFileTypes: true })) {
  if (!file.isFile()) continue;
  const filename = join(file.parentPath, file.name);
  const key = '/' + relative(root, filename).split(sep).join('/');
  const type = types[extname(filename)] ?? 'application/octet-stream';
  const compress = /^(text\/|application\/json|image\/svg)/.test(type);
  const bytes = await readFile(filename);
  assets[key] = [type, compress, (compress ? gzipSync(bytes) : bytes).toString('base64')];
}
if (!assets['/index.html'] || !assets['/404.html']) throw Error('Missing exported pages');
await mkdir('dist/server', { recursive: true });
await build({
  entryPoints: ['worker/index.mjs'], outfile: 'dist/server/index.js', bundle: true,
  platform: 'browser', format: 'esm', target: 'es2022', minify: true,
  plugins: [{ name: 'static-export', setup(plugin) {
    plugin.onResolve({ filter: /^tushee:export$/ }, () => ({ path: 'assets', namespace: 'export' }));
    plugin.onLoad({ filter: /.*/, namespace: 'export' }, () => ({ contents: JSON.stringify(assets), loader: 'json' }));
  } }],
});
console.log('Bundled ' + Object.keys(assets).length + ' static assets with the feedback and market APIs.');
