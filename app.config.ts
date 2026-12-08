import type { ExpoConfig } from "expo/config";

// IMPORTANT: change this to your own reverse-domain ID before publishing to a store.
const APP_ID = "space.manus.streambox.t269586663195574";

const config: ExpoConfig = {
  name: "StreamBox IPTV",
  slug: "streambox",
  version: "1.0.0",
  orientation: "default",
  icon: "./assets/images/icon.png",
  scheme: "streambox",
  userInterfaceStyle: "dark",
  ios: {
    supportsTablet: true,
    bundleIdentifier: APP_ID,
    buildNumber: "1",
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
      // IPTV streams are often plain http://
      NSAppTransportSecurity: { NSAllowsArbitraryLoads: true },
    },
  },
  android: {
    package: APP_ID,
    versionCode: 1,
    adaptiveIcon: {
      backgroundColor: "#0B0F1A",
      foregroundImage: "./assets/images/android-icon-foreground.png",
      backgroundImage: "./assets/images/android-icon-background.png",
      monochromeImage: "./assets/images/android-icon-monochrome.png",
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    // Must come first. It only changes the native project when EXPO_TV=1
    // (or isTV: true), and keeps the build usable on phones too.
    [
      "@react-native-tvos/config-tv",
      {
        androidTVBanner: "./assets/images/tv-banner.png",
        androidTVRequired: false,
      },
    ],
    "expo-router",
    [
      "expo-video",
      {
        supportsBackgroundPlayback: true,
        supportsPictureInPicture: true,
      },
    ],
    [
      "expo-splash-screen",
      {
        image: "./assets/images/splash-icon.png",
        imageWidth: 200,
        resizeMode: "contain",
        backgroundColor: "#0B0F1A",
      },
    ],
    [
      "expo-build-properties",
      {
        android: {
          buildArchs: ["armeabi-v7a", "arm64-v8a", "x86_64"],
          minSdkVersion: 24,
          // Android 9+ blocks http:// streams unless cleartext is enabled.
          usesCleartextTraffic: true,
        },
      },
    ],
  ],
  experiments: {
    // Typed routes are off to keep type-checking independent of generated files.
    typedRoutes: false,
  },
};

export default config;
