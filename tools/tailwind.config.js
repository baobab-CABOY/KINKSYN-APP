// Tailwind config for the prebuilt css/tailwind.css (was inline in index.html for the Play CDN).
// Rebuild after changing classes: tools/build-css.sh  (CI fails if css/tailwind.css is stale).
module.exports = {
  darkMode: 'class',
  content: ['./index.html', './js/**/*.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'], mono: ['JetBrains Mono', 'monospace'] },
      colors: { obsidian: { bg: '#08080c', panel: '#101016', card: '#15151d', border: 'rgba(255, 255, 255, 0.08)' } }
    }
  }
};
