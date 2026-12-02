module.exports = {
  presets: ['@react-native/babel-preset'],
  plugins: [
    [
      'module-resolver',
      {
        root: ['.'],
        alias: {
          '@core': './src/core',
          '@ui': './src/ui',
          '@platform': './src/platform',
          '@assets': './assets',
        },
      },
    ],
  ],
};
