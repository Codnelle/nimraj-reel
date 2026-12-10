import { defineConfig } from 'vite';

// Preload the four Latin faces the page sets in, so they arrive before anything else
// is fetched (the opening waits for them before it starts).
// GitHub Pages serves the site from the root of nimishawedsrajat.in; the build is told so with --base=/
let base = '/';
const preloadFonts = {
  configResolved(c) { base = c.base; },
  name: 'preload-fonts',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      if (!ctx.bundle) return html;
      return Object.keys(ctx.bundle)
        .filter((f) => /(bodoni-moda|newsreader)-latin-opsz-(normal|italic)-.*\.woff2$/.test(f))
        .map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `${ctx.server ? '/' : base}${f}`, crossorigin: '' }, injectTo: 'head' }));
    },
  },
};

// The site is index.html alone; _archive/ holds the first version and is never scanned or built.
export default defineConfig({
  plugins: [preloadFonts],
  optimizeDeps: { entries: ['index.html'] },
  server: { watch: { ignored: ['**/_archive/**'] } },
});
