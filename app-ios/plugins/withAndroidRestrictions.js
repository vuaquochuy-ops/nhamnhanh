const {withAndroidManifest, withDangerousMod} = require('expo/config-plugins');
const fs = require('node:fs/promises');
const path = require('node:path');

/** Áp chính sách CNG cho mọi biến thể, kể cả template debug mặc định của Expo. */
module.exports = function withAndroidRestrictions(config) {
  config = withAndroidManifest(config, config => {
    config.modResults.manifest.application[0].$['android:usesCleartextTraffic'] = 'false';
    return config;
  });
  return withDangerousMod(config, ['android', async config => {
    for(const variant of ['debug', 'debugOptimized']) {
      const file = path.join(config.modRequest.platformProjectRoot, 'app/src', variant, 'AndroidManifest.xml');
      let text;
      try {text = await fs.readFile(file, 'utf8');} catch(error) {if(error.code === 'ENOENT') continue; throw error;}
      text = text.replace(/\s*<uses-permission\b[^>]*android:name="android\.permission\.SYSTEM_ALERT_WINDOW"[^>]*\/\s*>/g, '');
      text = text.replace(/android:usesCleartextTraffic="true"/g, 'android:usesCleartextTraffic="false"');
      await fs.writeFile(file, text);
    }
    return config;
  }]);
};
