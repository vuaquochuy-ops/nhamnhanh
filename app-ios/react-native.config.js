// 1.0.3: quảng cáo và AppsFlyer chỉ có trên iOS (spec 2.3, Huy chốt 27/11). Không link hai SDK này vào Android để
// Android không cần App ID/không khởi tạo; JS chỉ require SDK khi Platform.OS === 'ios'.
module.exports = {
  dependencies: {
    'react-native-google-mobile-ads': { platforms: { android: null } },
    'react-native-appsflyer': { platforms: { android: null } },
  },
};
