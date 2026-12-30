/**
 * Cấu hình Capacitor để đóng gói Vanhna Hub thành ứng dụng Android (.apk/.aab) và iOS (.ipa).
 * Khởi tạo nền tảng bằng:
 *   npm install -D @capacitor/cli @capacitor/core @capacitor/android @capacitor/ios
 *   npx cap add android && npx cap add ios
 *   npm run mobile:sync
 */

const config = {
  appId: 'io.github.vietanhnguyenkhac29tech.vanhnahub',
  appName: 'Vanhna Hub',
  webDir: '../dist',
  backgroundColor: '#f6f4ef',
  server: {
    androidScheme: 'https',
    iosScheme: 'capacitor'
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#f6f4ef'
  },
  ios: {
    contentInset: 'always',
    backgroundColor: '#f6f4ef'
  }
};

export default config;
