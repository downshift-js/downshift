module.exports = {
  preset: '@react-native/jest-preset',
  rootDir: __dirname,
  // React Native loads its components on first use, so the first test of a file
  // also compiles them. With an empty cache on CI, that can take over 5 seconds.
  testTimeout: 30000,
  transform: {
    // Use only the React Native preset. The root babel.config.js is for the
    // library build and would otherwise be merged in.
    '^.+\\.(js|ts|tsx)$': [
      require.resolve('babel-jest'),
      {
        configFile: false,
        babelrc: false,
        presets: [require.resolve('@react-native/babel-preset')],
      },
    ],
  },
}
