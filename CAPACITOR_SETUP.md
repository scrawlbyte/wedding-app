# Capacitor Setup Guide

This guide explains how to build Android and iOS apps from your Next.js wedding app using Capacitor.

## 📋 Prerequisites

- Node.js installed
- For Android: Android Studio and Android SDK
- For iOS: Xcode (macOS only)
- Your Next.js app deployed to a server (required for API routes)

## 🚀 Quick Start

### 1. Install Dependencies

Dependencies are already installed. If you need to reinstall:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
```

### 2. Configure Server URL

Your app uses **Server Mode**, which means the mobile app loads your Next.js app from a deployed server URL. This is necessary because your app has API routes.

**Option A: Environment Variable (Recommended)**

Create a `.env.local` file or set environment variable:

```bash
CAPACITOR_SERVER_URL=https://yourweddingfilm-f1315f85fe61.herokuapp.com
```

**Option B: Direct Configuration**

Edit `capacitor.config.ts` and set the `server.url`:

```typescript
server: {
  url: 'https://your-deployed-server.com',
  cleartext: false, // true for http://, false for https://
}
```

### 3. Build and Sync

Since you're using Server Mode, you don't need to build Next.js. Just sync Capacitor:

```bash
npm run cap:sync
```

Or manually:

```bash
npx cap sync
```

## 📱 Development Workflow

### Android Development

1. **Open Android Studio:**
   ```bash
   npm run cap:open:android
   # or
   npx cap open android
   ```

2. **Run the app:**
   - Connect an Android device or start an emulator
   - Click "Run" in Android Studio

3. **For development with local server:**
   - Update `capacitor.config.ts`:
     ```typescript
     server: {
       url: 'http://10.0.2.2:4300', // Android emulator localhost
       cleartext: true,
     }
     ```
   - Or use your computer's local IP: `http://192.168.x.x:4300`
   - Run `npx cap sync` after changes

### iOS Development

1. **Open Xcode:**
   ```bash
   npm run cap:open:ios
   # or
   npx cap open ios
   ```
   
   **Note:** Capacitor 8 uses Swift Package Manager (SPM), so you can open directly in Xcode - no need to run `pod install`!

2. **Run the app:**
   - Select a simulator or connected device
   - Click "Run" in Xcode
   - Xcode will automatically resolve SPM dependencies on first build

3. **For development with local server:**
   - Update `capacitor.config.ts`:
     ```typescript
     server: {
       url: 'http://localhost:4300', // iOS simulator can use localhost
       cleartext: true,
     }
     ```
   - Or use your computer's local IP: `http://192.168.x.x:4300`
   - Run `npx cap sync` after changes

## 🔧 Configuration

### App Details

Edit `capacitor.config.ts` to customize:

- **appId**: Your app's bundle identifier (e.g., `com.weddingapp.app`)
- **appName**: Display name of your app
- **webDir**: Directory with web assets (not used in Server Mode)

### API Calls

Your app uses relative API paths (`/api/...`). In Server Mode, these work automatically because the app loads from your server.

If you need to make API calls to a different server, use the helper in `lib/capacitor.ts`:

```typescript
import { apiFetch } from '@/lib/capacitor';

// Instead of:
fetch('/api/something')

// Use:
apiFetch('/api/something')
```

## 🏗️ Building for Production

### Android

1. **Generate a signed APK/AAB:**
   - Open Android Studio
   - Build → Generate Signed Bundle / APK
   - Follow the wizard to create a keystore (first time) or use existing

2. **Or use command line:**
   ```bash
   cd android
   ./gradlew assembleRelease
   # APK will be in android/app/build/outputs/apk/release/
   ```

3. **For Google Play (AAB):**
   ```bash
   cd android
   ./gradlew bundleRelease
   # AAB will be in android/app/build/outputs/bundle/release/
   ```

### iOS

#### Privacy usage strings (required for camera / uploads)

If the app uses the camera or photo library (e.g. `<input type="file" capture>`), **`ios/App/App/Info.plist` must include** Apple’s usage descriptions. **Without them, iOS terminates the app** when the user taps “Take photo” — a common App Review rejection.

Ensure these keys exist (copy is user-facing in the permission dialog):

- `NSCameraUsageDescription` — taking photos/videos
- `NSPhotoLibraryUsageDescription` — choosing from the library
- `NSMicrophoneUsageDescription` — recording video with audio

After editing `Info.plist`, rebuild and submit a new binary.

#### Status bar icons look white on iOS (Dark Mode)

Capacitor 8 includes a **SystemBars** plugin whose default style is `DEFAULT`, which follows the system appearance — on **Dark Mode**, the status bar time/battery become **white**. To always use **black** icons (dark content) on your light header, `capacitor.config.ts` sets `plugins.SystemBars.style` to `'LIGHT'` (same mapping as `@capacitor/status-bar`: LIGHT → iOS `darkContent`). Run `npx cap sync ios` after changing this.

The native project also uses a **`BridgeViewController`** subclass of `CAPBridgeViewController` with `overrideUserInterfaceStyle = .light` so the WebView’s trait collection stays **light** even when the phone is in Dark Mode — otherwise iOS often keeps **white** status bar text.

#### Home screen name not “Your Wedding Album”

`CFBundleDisplayName` in `ios/App/App/Info.plist` must match the name you want under the icon (it was previously “Wedding App”). Xcode’s `INFOPLIST_KEY_CFBundleDisplayName` should match; after `npx cap sync`, confirm **Info** in Xcode. Remove the old app from the home screen and reinstall if iOS caches the old label.

1. **Open Xcode:**
   ```bash
   npm run cap:open:ios
   ```

2. **Configure signing:**
   - Select your project in Xcode
   - Go to "Signing & Capabilities"
   - Select your team and provisioning profile

3. **Archive and upload:**
   - Product → Archive
   - Distribute App → App Store Connect / Ad Hoc / Enterprise

## 📝 Important Notes

### Server Mode vs Static Export

**Current Setup: Server Mode** ✅
- App loads from deployed server URL
- API routes work automatically
- No need to build/export Next.js
- Requires internet connection

**Alternative: Static Export** (if you want offline support)
- Export Next.js as static: `next export` (add to `next.config.ts`)
- Point API calls to external server
- More complex setup, but works offline

### Environment Variables

For mobile apps, set these in your deployed server's environment:
- `NEXT_PUBLIC_BASE_URL` - Your server URL
- `NEXT_PUBLIC_API_URL` - API server URL (if different)

### API Routes

Your Next.js API routes (`/app/api/*`) run on your server, not in the mobile app. This is why Server Mode is required.

### File Uploads

File uploads should work, but make sure:
- Your server handles CORS properly
- File size limits are appropriate for mobile
- Upload endpoints are accessible from mobile

## 🐛 Troubleshooting

### "Sync could not run--missing out directory"

This is normal in Server Mode. The `out` directory is only needed for static exports.

### App shows blank screen

1. Check `capacitor.config.ts` server URL is correct
2. Verify your server is accessible from the device
3. Check browser console in Android Studio/Xcode for errors
4. Ensure `cleartext: true` for HTTP URLs

### API calls failing

1. Verify server URL in `capacitor.config.ts`
2. Check CORS settings on your server
3. Use `lib/capacitor.ts` helpers for API calls
4. Check network permissions in AndroidManifest.xml / Info.plist

### Build errors

1. Run `npx cap sync` after any changes
2. Clean build folders:
   - Android: `cd android && ./gradlew clean`
   - iOS: Clean build folder in Xcode
3. Update Capacitor: `npm update @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios`

## 📚 Useful Commands

```bash
# Sync web assets to native projects
npm run cap:sync

# Copy web assets (without updating native dependencies)
npm run cap:copy

# Update Capacitor and native dependencies
npm run cap:update

# Open native IDE
npm run cap:open:android
npm run cap:open:ios
```

## 🔗 Resources

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Capacitor Android Guide](https://capacitorjs.com/docs/android)
- [Capacitor iOS Guide](https://capacitorjs.com/docs/ios)
- [Next.js with Capacitor](https://capacitorjs.com/docs/guides/nextjs)

## 📦 Next Steps

1. ✅ Capacitor is installed and configured
2. ✅ Android and iOS platforms are added
3. 🔲 Test on Android device/emulator
4. 🔲 Test on iOS device/simulator
5. 🔲 Configure app icons and splash screens
6. 🔲 Set up app signing for production
7. 🔲 Submit to app stores

---

**Note:** Since your app uses Server Mode, make sure your Next.js server is deployed and accessible before testing the mobile apps.

