#!/usr/bin/env bash
# ============================================================
#  Ol-Sot — iOS IPA build (EAS Build)
#  Bir buyruq:   bash build-ios.sh
#  Profil bilan: bash build-ios.sh preview
#  Faqat so'rovlarга javob bering (login parol, Apple credentials).
# ============================================================
set -e
cd "$(dirname "$0")"

PROFILE="${1:-production}"

echo "🍏  Ol-Sot — iOS IPA build"
echo "──────────────────────────────────────────"

# 1) eas-cli bormi?
if ! command -v eas >/dev/null 2>&1; then
  echo "❌ eas-cli topilmadi. O'rnating:  npm install -g eas-cli"
  exit 1
fi

# whoami — toza natija
who_now() {
  eas whoami 2>/dev/null | grep -viE "available|upgrade|npm install|outdated|Proceeding" | tr -d '[:space:]' | tail -1
}

# 2) Login — bo'lmasa, shu yerda login qilamiz
WHO=$(who_now)
if [ -z "$WHO" ]; then
  echo "🔐 EAS'ga login qilinmagan. Endi login qilamiz (Expo email + parol):"
  eas login
  WHO=$(who_now)
fi
if [ -z "$WHO" ]; then
  echo "❌ Login muvaffaqiyatsiz. Qayta urinib ko'ring: eas login"
  exit 1
fi

OWNER=$(grep -oE '"owner": *"[^"]*"' app.json | sed -E 's/.*"([^"]*)"$/\1/')
echo "👤 Login akkaunt : $WHO"
echo "📦 app.json owner: ${OWNER:-yoq}"
echo "🎯 Build profili : $PROFILE"

# 3) Owner mos kelmasa — ogohlantirish
if [ -n "$OWNER" ] && [ "$OWNER" != "$WHO" ]; then
  echo ""
  echo "⚠️  Login akkaunt ($WHO) app.json owner ($OWNER) bilan mos EMAS."
  echo "    Loyiha egasi shu akkaunt bo'lsa — davom eting."
  read -r -p "    Davom etamizmi? (ha/yo'q) " ans
  case "$ans" in ha|yes|y|Y|Ha|HA) ;; *) echo "To'xtatildi. To'g'ri akkaunt bilan qayta login: eas login"; exit 1;; esac
fi

# 4) Build (EAS bulutida)
echo ""
echo "🚀 iOS build boshlanmoqda (EAS bulutida, ~10-20 daqiqa)..."
echo "   Apple credentials so'ralса — javob bering (birinchi marta)."
echo ""
eas build --platform ios --profile "$PROFILE"

# 5) Keyingi qadam
echo ""
echo "✅ Build tugadi! IPA havolasi yuqorida."
echo ""
echo "📤 App Store'ga yuklash:"
echo "   • Avtomatik:  eas submit --platform ios --profile production"
echo "   • Yoki: IPA'ni yuklab, Transporter (Mac App Store) orqali tashlang."
