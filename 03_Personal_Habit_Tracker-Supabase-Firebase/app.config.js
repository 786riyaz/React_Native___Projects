// Adds the Firebase file (needed for push on Android) only when it is present
const fs = require('fs');

module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    ...(fs.existsSync('./google-services.json') && { googleServicesFile: './google-services.json' }),
  },
});
