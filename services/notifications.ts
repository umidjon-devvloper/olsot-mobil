import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { authApi } from './authApi';

/**
 * Push Notification Service - Expo SDK 54
 *
 * SDK 54 dagi yangiliklar:
 * - expo-notifications 0.32.x
 * - shouldShowBanner / shouldShowList ishlatish (shouldShowAlert deprecated)
 * - Push notifications Expo Go'da Android'da ishlamaydi (development build kerak)
 */

// Foreground'da notification ko'rsatish
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

/**
 * Expo project ID'ni olish
 * app.json -> extra.eas.projectId dan
 */
const getProjectId = (): string | undefined => {
  return (
    Constants.expoConfig?.extra?.eas?.projectId ||
    Constants.easConfig?.projectId
  );
};

export const registerForPushNotifications = async (): Promise<string | null> => {
  if (!Device.isDevice) {
    console.log('Push notification faqat real qurilmada ishlaydi');
    return null;
  }

  // Android channel - SDK 54 da o'zgarish yo'q
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF6B35',
      sound: 'default',
    });
  }

  // Permission so'rash
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return null;
  }

  try {
    const projectId = getProjectId();
    if (!projectId || projectId === 'your-project-id') {
      console.warn('⚠️ EAS projectId sozlanmagan. Push notifications ishlashi uchun app.json -> extra.eas.projectId ni to\'g\'ri qiymat bilan almashtiring.');
      console.warn('⚠️ Buyruq: npx eas init (yoki Expo dashboard\'dan project ID oling)');
      return null;
    }

    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    return tokenData.data;
  } catch (error: any) {
    console.error('❌ Push token olishda xato:', error.message);
    console.warn('⚠️ Push notifications development muhitda ishlamasligi mumkin');
    return null;
  }
};

/**
 * Token'ni olish va backend'ga yuborish
 */
export const setupPushNotifications = async () => {
  try {
    const token = await registerForPushNotifications();
    if (token) {
      await authApi.savePushToken(token);
      console.log('✅ Push notification token saqlandi');
    } else {
      console.log('ℹ️ Push notifications sozlanmagan (development muhit)');
    }
    return token;
  } catch (error: any) {
    console.error('❌ Push setup xato:', error.message);
    return null;
  }
};

/**
 * Notification listener
 */
export const addNotificationListener = (
  onReceive: (notification: Notifications.Notification) => void,
  onResponse: (response: Notifications.NotificationResponse) => void
) => {
  const receiveSub = Notifications.addNotificationReceivedListener(onReceive);
  const responseSub = Notifications.addNotificationResponseReceivedListener(onResponse);

  return () => {
    receiveSub.remove();
    responseSub.remove();
  };
};
