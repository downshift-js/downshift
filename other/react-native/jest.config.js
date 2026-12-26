module.exports = {
  preset: '@react-native/jest-preset',
  rootDir: __dirname,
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
