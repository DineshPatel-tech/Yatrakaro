# 🚀 Build APK - Simple Steps

## Prerequisites
- [Android Studio](https://developer.android.com/studio) installed
- [Node.js](https://nodejs.org/) installed

## Steps to Build APK

### 1. Export & Clone
- Click **"Export to GitHub"** in Lovable
- Clone your repo:
```bash
git clone <your-repo-url>
cd <your-repo-name>
```

### 2. Install & Setup
```bash
npm install
npx cap add android
npm run build
npx cap sync
```

### 3. Open in Android Studio
```bash
npx cap open android
```

### 4. Build APK
In Android Studio:
1. Go to **Build → Build Bundle(s) / APK(s) → Build APK(s)**
2. Wait for the build to finish
3. Click **"locate"** in the notification to find your APK
4. The APK will be at: `android/app/build/outputs/apk/debug/app-debug.apk`

### 5. Install on Phone
- Transfer the APK to your Android phone
- Open it and tap **Install**
- You may need to enable "Install from unknown sources" in settings

## 🔄 After Making Changes in Lovable
Every time you update your app in Lovable:
```bash
git pull
npm install
npm run build
npx cap sync
```
Then rebuild the APK in Android Studio.

## 📱 Quick Test on Connected Device
If you have a phone connected via USB with USB debugging enabled:
```bash
npx cap run android
```

## ⚡ Without Android Studio (using command line)
```bash
cd android
./gradlew assembleDebug
```
APK will be at: `android/app/build/outputs/apk/debug/app-debug.apk`
