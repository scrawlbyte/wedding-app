import { Capacitor } from '@capacitor/core';

/**
 * Get the base URL for API calls
 * In Capacitor (mobile), this should point to your deployed server
 * In web, it uses relative paths or NEXT_PUBLIC_BASE_URL
 */
export function getApiBaseUrl(): string {
  // Check if we're running in Capacitor (mobile app)
  if (Capacitor.isNativePlatform()) {
    // In mobile, use the deployed server URL
    // You can set this via environment variable or hardcode your production URL
    const serverUrl = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BASE_URL;
    
    if (!serverUrl) {
      console.warn('⚠️ NEXT_PUBLIC_API_URL or NEXT_PUBLIC_BASE_URL not set for mobile. API calls may fail.');
      // Fallback - you should set this to your deployed server
      return 'https://yourweddingfilm-f1315f85fe61.herokuapp.com';
    }
    
    return serverUrl;
  }
  
  // In web, use relative paths (Next.js will handle them)
  // Or use NEXT_PUBLIC_BASE_URL if you need absolute URLs
  return process.env.NEXT_PUBLIC_BASE_URL || '';
}

/**
 * Helper to make API calls that work in both web and mobile
 */
export async function apiFetch(path: string, options?: RequestInit): Promise<Response> {
  const baseUrl = getApiBaseUrl();
  
  if (baseUrl && Capacitor.isNativePlatform()) {
    // Ensure baseUrl doesn't end with / and path starts with /
    const cleanBaseUrl = baseUrl.replace(/\/$/, '');
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return fetch(`${cleanBaseUrl}${cleanPath}`, options);
  }
  
  // Use relative path in web (Next.js will handle it)
  return fetch(path, options);
}

/**
 * Check if running in Capacitor
 */
export function isCapacitor(): boolean {
  return Capacitor.isNativePlatform();
}

