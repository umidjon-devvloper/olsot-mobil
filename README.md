# 📱 Marketplace Mobile App (Expo SDK 54)

Telefon va aksessuarlar marketplace mobile ilovasi.
**Expo SDK 54 + React Native 0.81 + React 19.1 + TypeScript**.

## ✨ Xususiyatlar

- 🎨 **Professional dizayn** — Dark/Light mode, smooth animations, blur effects
- 🌍 **3 til** — O'zbek, Rus, Ingliz (avtomatik aniqlash)
- 🔐 **Auth** — Telefon + parol bilan ro'yxatdan o'tish (JWT)
- 🚀 **3 ta onboarding** — Animated, parallax effects
- 🏠 **Home** — Featured, kategoriyalar, yangi mahsulotlar, AI banner
- 📂 **Categories** — Filter, qidiruv, kategoriya bo'yicha
- ❤️ **Favorites** — Sevimlilarni saqlash
- 🤖 **AI Yordamchi** — GPT integratsiya, mahsulot tavsiyalari
- 👤 **Profile** — Til, mavzu, notification sozlamalari
- 🛍️ **Product Detail** — Image gallery (parallax), spec'lar, similar
- 🔔 **Push Notifications** — Yangi mahsulot, admin xabarlari

## 🛠 Texnologiyalar (SDK 54)

| Texnologiya | Versiya |
|-------------|---------|
| Expo SDK | 54.x |
| React Native | 0.81.4 |
| React | 19.1.0 |
| Expo Router | 6.x (typed routes) |
| TypeScript | 5.9.x |
| Reanimated | 4.1.x (worklets bilan) |
| Zustand | 5.x |
| TanStack Query | 5.59+ |
| i18next | 24.x |
| Lucide Icons | 0.468+ |

## ⚠️ SDK 54 dagi muhim o'zgarishlar

### 1. Reanimated v4 - Babel plugin KERAK EMAS

Eski SDK (53 va undan past) da `babel.config.js`'da bu bo'lardi:
```js
plugins: ['react-native-reanimated/plugin']
```

**SDK 54'da olib tashlash kerak!** Reanimated v4 + worklets v0.5+ avtomatik ishlaydi.

### 2. `react-native-worklets` - peer dependency

Reanimated v4 endi `react-native-worklets` paketini talab qiladi. Loyiha allaqachon o'rnatilgan (`0.5.1` versiya) — barcha SDK Expo Go versiyasiga moslashtirilgan.

⚠️ **Versiya mismatch xatosi olsangiz**: Worklets versiyasi mos kelmaydi. `npx expo install react-native-worklets` bilan to'g'rilang.

### 3. Edge-to-edge avtomatik

Android 16+ uchun majburiy. `app.json`'da:
```json
"android": { "edgeToEdgeEnabled": true }
```

### 4. Node.js >= 20.19.4

```bash
node --version  # 20.19.4 yoki yuqori bo'lishi kerak
```

### 5. Yangi Architecture (ixtiyoriy)

SDK 54 — bu **oxirgi versiya** legacy arxitekturani qo'llab-quvvatlaydigan. SDK 55 da **majburiy** bo'ladi. Hozirgi loyihada:
```json
"newArchEnabled": false
```

Yoqib ko'rish uchun `true` qiling. Asosan ishlaydi, ba'zi muammolar bo'lishi mumkin.

## 📋 Talablar

- **Node.js >= 20.19.4**
- **npm >= 10** yoki **yarn 1.22+**
- iOS uchun: **Xcode 26** (yoki Expo Go)
- Android uchun: **Android Studio** (yoki Expo Go)

## 🚀 O'rnatish

### 1. Paketlarni o'rnatish

```bash
cd mobile
npm install
```

⚠️ Agar `ERESOLVE` xatosi bo'lsa:
```bash
npm install --legacy-peer-deps
```

### 2. Backend URL'ni sozlash

`constants/config.ts`'da:

```typescript
API_URL: 'http://YOUR_BACKEND_IP:5000/api'
```

Variantlar:
- **Android Emulator**: `http://10.0.2.2:5000/api`
- **iOS Simulator**: `http://localhost:5000/api`
- **Real device**: `http://YOUR_LOCAL_IP:5000/api`
- **Production**: `https://your-domain.com/api`

Yoki `.env` fayl orqali:
```
EXPO_PUBLIC_API_URL=http://192.168.1.5:5000/api
```

### 3. Expo Project ID

Push notification uchun zarur. Avval EAS account yarating: https://expo.dev

```bash
npx eas-cli init
```

Bu `app.json`'da `extra.eas.projectId`'ni avtomatik to'ldiradi.

### 4. Asset'lar

`assets/` papkasida quyidagi rasmlar bo'lishi kerak (vaqtinchalik dummy bo'ladi):
- `icon.png` (1024x1024)
- `splash.png`
- `adaptive-icon.png`
- `favicon.png`
- `notification-icon.png` (oq foreground)

### 5. Ishga tushirish

```bash
# Development server
npx expo start

# Yoki to'g'ridan-to'g'ri
npx expo start --android
npx expo start --ios
npx expo start --tunnel  # Real qurilma uchun
```

QR kodni **Expo Go** ilovasi bilan skaner qiling.

⚠️ **Eslatma**: Expo Go SDK 54 uchun yangilangan bo'lishi kerak. Eski Expo Go versiyalari ishlamaydi!

## 📁 Loyiha strukturasi

```
mobile/
├── app/                          # Expo Router (file-based routing)
│   ├── _layout.tsx               # Root layout (auth guard, providers)
│   ├── onboarding.tsx            # 3 ta onboarding
│   ├── (auth)/                   # Auth group
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── (tabs)/                   # Tab navigatsiya
│   │   ├── _layout.tsx           # Custom blur tab bar
│   │   ├── index.tsx             # Home
│   │   ├── categories.tsx        # Kategoriyalar + qidiruv
│   │   ├── ai.tsx                # AI Chat
│   │   ├── favorites.tsx         # Sevimlilar
│   │   └── profile.tsx           # Profil + sozlamalar
│   └── product/
│       └── [id].tsx              # Mahsulot batafsil
├── components/
│   ├── ui/                       # Asosiy UI komponentlar
│   └── product/
├── services/                     # API client
├── store/                        # Zustand 5
├── hooks/
├── locales/                      # i18next 24
├── constants/
├── utils/
├── app.json                      # SDK 54 config
├── babel.config.js               # ⚠️ Reanimated plugin OLIB TASHLANGAN
├── tsconfig.json
└── package.json
```

## 🔔 Push Notifications setup

1. **EAS Build account** yarating: https://expo.dev
2. **Project ID** qo'shing:
   ```bash
   npx eas-cli init
   ```
3. **Real qurilmada test qiling** — push notification simulatorda ishlamaydi
4. Backend `.env`'da Expo Server SDK sozlangan bo'lishi kerak

## 🚧 Build va Deploy

### Development build (recommended for SDK 54)

```bash
# EAS Build
npx eas-cli build --profile development --platform android
npx eas-cli build --profile development --platform ios
```

### Production build

```bash
npx eas-cli build --profile production --platform all
```

### App Store / Play Store submit

```bash
npx eas-cli submit --platform ios
npx eas-cli submit --platform android
```

## 🐛 Tez-tez uchraydigan muammolar (SDK 54)

### 1. "Mismatched JavaScript and native versions of worklets"

**Sabab**: `react-native-worklets` versiya mos kelmadi.

**Yechim**:
```bash
npx expo install react-native-worklets
```

### 2. "[Reanimated] Failed to validate worklets version"

**Sabab**: Babel'da eski plugin qolib ketgan.

**Yechim**: `babel.config.js`'dan `react-native-reanimated/plugin`'ni olib tashlang:

```js
// ❌ NOTO'G'RI (SDK 53 va past)
plugins: ['react-native-reanimated/plugin']

// ✅ TO'G'RI (SDK 54)
plugins: []
```

### 3. "Network request failed"

- Backend ishlayotganini tekshiring
- API_URL to'g'ri (Android emulator → `10.0.2.2`)
- Backend CORS sozlamalarini tekshiring

### 4. "Push token can only be obtained on physical devices"

Push notification faqat real qurilmada ishlaydi.

### 5. "ERESOLVE could not resolve" o'rnatishda

```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### 6. iOS build xatolari

Xcode 26 RC yoki yuqori versiya kerak. EAS Build ishlatish tavsiya etiladi:
```bash
npx eas-cli build --profile development --platform ios
```

### 7. Eski Expo Go ishlamaydi

Expo Go ilovasini App Store / Play Store'dan **eng yangi versiyaga yangilang**. Eski versiyalar SDK 54 bilan mos emas.

## 🔄 Eski SDK'dan migrate qilish

Agar siz boshqa loyihangizni SDK 53 → 54 ga o'tkazsangiz:

```bash
# 1. Expo'ni yangilash
npm install expo@latest

# 2. Hamma paketlarni mos versiyaga keltirish
npx expo install --fix

# 3. Babel plugin'ni olib tashlash
# babel.config.js dan 'react-native-reanimated/plugin' ni o'chirish

# 4. expo-doctor bilan tekshirish
npx expo-doctor@latest
```

## 📝 Litsenziya

Private
