# StreamBox IPTV

مشغّل IPTV مبني بـ Expo وReact Native، يعمل على الهاتف وعلى **Android TV** و**Google TV** بنفس الشيفرة والملف نفسه (APK واحد).

> التطبيق مشغّل فقط ولا يتضمن أي قنوات أو قوائم تشغيل. أضف قوائم M3U التي تملك حق استخدامها.

## المزايا

- قراءة قوائم M3 / M3U8 (الاسم، الشعار، المجموعة).
- تصفح بالريموت (D-pad) مع تمييز واضح للعنصر المحدد.
- مجموعات، بحث، ومفضلة (ضغط مطوّل على القناة).
- مشغّل ملء الشاشة: على التلفاز **زر أعلى = القناة التالية**، **زر أسفل = السابقة**، **OK = إظهار المعلومات**.
- قوائم تشغيل متعددة، وتخزين محلي.
- يبقي الشاشة شغّالة أثناء التشغيل.

## التشغيل المحلي

المتطلبات: Node 20+ وJDK 17 وAndroid SDK.

```bash
npm install
npx expo install --fix      # يضبط إصدارات حزم Expo على نسخة SDK الصحيحة

# هاتف أو محاكي عادي
npm run android

# Android TV / Google TV (محاكي TV أو جهاز متصل بـ adb)
npm run prebuild:tv
npm run android:tv
```

## بناء APK

محليًا:

```bash
npm run prebuild:tv
cd android
./gradlew assembleRelease      # على ويندوز: gradlew assembleRelease
# الناتج: android/app/build/outputs/apk/release/
```

عبر GitHub Actions: ادفع المشروع إلى GitHub ثم شغّل **Actions ← Build Android APK ← Run workflow**، وحمّل الـ APK من Artifacts.
ملاحظة: نسخة release تُوقَّع بمفتاح debug افتراضي، وهذا مناسب للتثبيت المباشر فقط. للنشر على Google Play أنشئ مفتاحك الخاص.

## التثبيت على التلفاز

1. فعّل **Developer options ← USB/Network debugging** على الجهاز.
2. `adb connect <TV_IP>:5555`
3. `adb install -r app-release.apk`

يظهر التطبيق في قائمة تطبيقات Android TV / Google TV بشعار البانر.

## إضافة قائمة تشغيل على التلفاز

كتابة رابط طويل بالريموت صعبة، وأمامك ثلاث طرق:

- استخدم تطبيق **Google TV** على الهاتف كلوحة مفاتيح.
- أو لوحة مفاتيح بلوتوث.
- أو ضع الرابط وقت البناء: انسخ `.env.example` إلى `.env` واملأ `EXPO_PUBLIC_DEFAULT_PLAYLIST_URL`، وسيُضاف تلقائيًا عند أول تشغيل. على GitHub استخدم Secret باسم `DEFAULT_PLAYLIST_URL`.
  لا ترفع ملف `.env` ولا تضع روابط خاصة في المستودع.

## قبل النشر

- غيّر `APP_ID` في `app.config.ts` إلى معرّف حزمة خاص بك.
- `usesCleartextTraffic` يسمح بروابط http، واحذفه إن كانت كل مصادرك https.
- Apple TV غير مدعوم في هذا المشروع (يستهدف Android فقط).

## هيكل المشروع

```
app/            الشاشات (الرئيسية، المشغّل، الإعدادات)
components/     أزرار وبطاقات تدعم التركيز بالريموت
lib/            محلّل M3U، التخزين، الحالة العامة، النصوص، الثيم
assets/images/  الأيقونات وبانر التلفاز
```
