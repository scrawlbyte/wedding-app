"use client";

import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

export default function StatusBarInit() {
  useEffect(() => {
    const initStatusBar = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          await StatusBar.setStyle({ style: Style.Dark });
          await StatusBar.setBackgroundColor({ color: '#FEF3C7' }); // amber-50
          await StatusBar.setOverlaysWebView({ overlay: false });
          await StatusBar.show();
        } catch (error) {
          console.error('Error initializing StatusBar:', error);
        }
      }
    };

    initStatusBar();
  }, []);

  return null;
}

