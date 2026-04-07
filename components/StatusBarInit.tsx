"use client";

import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';

/** Amber bar + Capacitor LIGHT style (black time/battery). Native BridgeViewController also locks iOS darkContent. */
async function applyStatusBarStyle() {
  await StatusBar.setBackgroundColor({ color: '#FEF3C7' });
  await StatusBar.setStyle({ style: Style.Light });
  await StatusBar.setOverlaysWebView({ overlay: false });
  await StatusBar.show();
}

export default function StatusBarInit() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const timeoutIds: number[] = [];

    const run = async () => {
      try {
        await applyStatusBarStyle();
        // Re-run so bar **color** wins after late plugin init (glyph color is fixed in BridgeViewController).
        [250, 800, 2000].forEach((ms) => {
          timeoutIds.push(window.setTimeout(() => void applyStatusBarStyle(), ms));
        });
      } catch (error) {
        console.error('Error initializing StatusBar:', error);
      }
    };

    void run();

    return () => {
      timeoutIds.forEach((id) => clearTimeout(id));
    };
  }, []);

  // Re-apply when returning to the app (e.g. from Photos / camera).
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const onVisible = () => {
      if (document.visibilityState === 'visible') void applyStatusBarStyle();
    };

    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);

    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, []);

  return null;
}

