const { resolve } = require('node:path');
const { defineConfig } = require('vite');

module.exports = defineConfig({
  build: {
    rolldownOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        howToCompare: resolve(__dirname, 'how-to-compare/index.html'),
        beautyFashion: resolve(__dirname, 'use-cases/beauty-fashion/index.html'),
        photoEditing: resolve(__dirname, 'use-cases/photo-editing/index.html'),
      },
    },
  },
});
