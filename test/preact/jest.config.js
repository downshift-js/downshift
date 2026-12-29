const jestConfig = require('kcd-scripts/config').jest

module.exports = Object.assign(jestConfig, {
  roots: ['.'],
  testEnvironment: 'jsdom',
  transform: {
    '^.+\\.(js|jsx|mjs)$': ['babel-jest', {rootMode: 'upward'}],
  },
  // Preact 11 only ships ES modules.
  transformIgnorePatterns: [
    'node_modules/(?!(@testing-library/preact|preact)/)',
  ],
  moduleNameMapper: {
    '^preact(/(.*)|$)': 'preact$1',
  },
})
