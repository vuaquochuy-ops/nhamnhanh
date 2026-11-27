const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
const box = {module: {exports: {}}, require(name) {
  assert.equal(name, 'expo/config-plugins');
  return {
    withInfoPlist(config, callback) {
      config.modResults = config.plist;
      callback(config);
      config.plist = config.modResults;
      return config;
    },
    withAppDelegate(config, callback) {
      config.modResults = config.delegate;
      callback(config);
      config.delegate = config.modResults;
      return config;
    },
  };
}};
vm.runInNewContext(fs.readFileSync(path.join(root, 'plugins/withIosScenes.js'), 'utf8'), box);
const contents = `
class AppDelegate: ExpoAppDelegate {
  var window: UIWindow?
  var reactNativeFactory: RCTReactNativeFactory?
  func start(launchOptions: [UIApplication.LaunchOptionsKey: Any]?) {
    let factory = ExpoReactNativeFactory(delegate: delegate)
    reactNativeFactory = factory
#if os(iOS) || os(tvOS)
    window = UIWindow(frame: UIScreen.main.bounds)
    factory.startReactNative(withModuleName: "main", in: window, launchOptions: launchOptions)
#endif
  }
  func openURL() { RCTLinkingManager.application(app, open: url, options: options) }
  func universalURL() { RCTLinkingManager.application(application, continue: userActivity, restorationHandler: restorationHandler) }
}
`;
const plugin = box.module.exports;
const config = {plist: {CFBundleIdentifier: 'com.nhamnhanh.app'}, delegate: {language: 'swift', contents}};
plugin(config);
const first = config.delegate.contents;
plugin(config);
assert.equal(config.delegate.contents, first, 'Repeated prebuild stays idempotent');
assert(first.includes('ExpoAppDelegate, ExpoReactNativeFactoryProvider'));
assert(!first.includes('window = UIWindow(frame: UIScreen.main.bounds)'));
assert(!first.includes('factory.startReactNative('), 'Scene delegate owns the single React root');
assert(first.includes('reactNativeFactory = factory'));
assert(first.includes('RCTLinkingManager.application(app, open: url'));
assert(first.includes('RCTLinkingManager.application(application, continue: userActivity'));
const scene = config.plist.UIApplicationSceneManifest;
assert.equal(scene.UIApplicationSupportsMultipleScenes, false);
assert.equal(scene.UISceneConfigurations.UIWindowSceneSessionRoleApplication[0].UISceneDelegateClassName, 'EXExpoAppSceneDelegate');
const bad = {plist: {}, delegate: {language: 'swift', contents: 'class ChangedDelegate {}'}};
assert.throws(() => plugin(bad), /template changed/);
console.log('PASS iOS scenes: prebuild idempotent, one React root, Expo forwarding, unchanged link handlers and template drift rejected');
