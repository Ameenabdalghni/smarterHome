const path = require('path');

module.exports = {
  i18n: {
    locales: ['ar', 'en', 'he'],
    defaultLocale: 'en',
    localeDetection: false,
  },
  fallbackLng: {
    default: ['en'],
  },
  nonExplicitSupportedLngs: true,
  localePath: path.resolve('./public/locales'), // <-- Add this line for absolute path
};
