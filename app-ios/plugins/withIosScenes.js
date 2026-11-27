const {withAppDelegate, withInfoPlist} = require('expo/config-plugins');

/** Expo forwards scene events to the existing app delegate and linking handlers. */
module.exports = function withIosScenes(config) {
  config = withInfoPlist(config, config => {
    config.modResults.UIApplicationSceneManifest = {
      UIApplicationSupportsMultipleScenes: false,
      UISceneConfigurations: {
        UIWindowSceneSessionRoleApplication: [{
          UISceneConfigurationName: 'Default Configuration',
          UISceneDelegateClassName: 'EXExpoAppSceneDelegate',
        }],
      },
    };
    return config;
  });
  return withAppDelegate(config, config => {
    if (config.modResults.language !== 'swift') {
      throw new Error('Nhẩm Nhanh scene lifecycle requires the Swift Expo app delegate.');
    }
    let source = config.modResults.contents;
    if (!source.includes('ExpoReactNativeFactoryProvider')) {
      source = source.replace(
        'class AppDelegate: ExpoAppDelegate {',
        'class AppDelegate: ExpoAppDelegate, ExpoReactNativeFactoryProvider {',
      );
    }
    const legacyWindow = /#if os\(iOS\) \|\| os\(tvOS\)\s+window = UIWindow\(frame: UIScreen\.main\.bounds\)[\s\S]*?factory\.startReactNative\([\s\S]*?launchOptions: launchOptions\)\s*#endif/;
    source = source.replace(legacyWindow, '// ExpoAppSceneDelegate creates the window and starts React Native.');
    if (!source.includes('ExpoAppDelegate, ExpoReactNativeFactoryProvider') ||
        source.includes('window = UIWindow(frame: UIScreen.main.bounds)')) {
      throw new Error('The Expo app delegate template changed. Review scene lifecycle before building.');
    }
    config.modResults.contents = source;
    return config;
  });
};
