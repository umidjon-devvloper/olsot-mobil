import { Redirect } from 'expo-router';

/**
 * Kirish nuqtasi — ilova doim bosh sahifa (tabs)da ochiladi.
 * Login majburiy emas; buyurtma bergandagina kerak bo'ladi.
 */
export default function Index() {
  return <Redirect href="/(tabs)" />;
}
