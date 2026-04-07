import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lorenzovideo.weddingapp',
  appName: 'Your Wedding Album',
  webDir: 'out', // Next.js static export output directory
  server: {
    // For development with local server
    // url: 'http://localhost:4300',
    // cleartext: true,
    
    // For production, uncomment and set to your deployed server URL
    url: 'https://yourweddingfilm-f1315f85fe61.herokuapp.com',
    cleartext: false,
  },
  android: {
    buildOptions: {
      keystorePath: undefined,
      keystoreAlias: undefined,
    },
    allowMixedContent: true, // Allow mixed content (HTTP/HTTPS)
  },
  ios: {
    scheme: 'weddingapp',
    contentInset: 'automatic',
  },
  plugins: {
    // LIGHT = black glyphs on light bar (Capacitor naming). Kept in sync with StatusBar + BridgeViewController.
    SystemBars: {
      style: 'LIGHT',
    },
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#ffffff',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      iosSpinnerStyle: 'small',
      spinnerColor: '#999999',
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#FEF3C7',
      overlaysWebView: false,
    },
  },
};

export default config;

