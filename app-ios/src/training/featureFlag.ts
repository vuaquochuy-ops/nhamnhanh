import {Platform} from 'react-native';
// App nhúng thư viện DOM hiện có; web giữ cờ triển khai production/staging.
export const trainingLibraryEnabled=Platform.OS!=='web'||process.env.EXPO_PUBLIC_APP_ENV==='staging'||process.env.EXPO_PUBLIC_TRAINING_LIBRARY_ENABLED==='1';
