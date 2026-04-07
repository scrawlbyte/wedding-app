/**
 * Maps App Store / Play product IDs to internal template ids (slideshow, promo, textOverlay).
 * Keep in sync with the mobile app `TEMPLATE_IAP_PRODUCT_IDS` / `IAP_PRODUCT_TO_TEMPLATE`.
 */
export const IAP_PRODUCT_ID_TO_TEMPLATE_ID: Record<string, string> = {
  "com.lorenzovideo.weddingapp.basic": "slideshow",
  "com.lorenzovideo.weddingapp.premium": "promo",
  "com.lorenzovideo.weddingapp.deluxe": "textOverlay",
};

/** Previous bundle IDs — still honored for restore / older app builds. */
export const LEGACY_IAP_PRODUCT_ID_TO_TEMPLATE_ID: Record<string, string> = {
  "com.yourweddingalbum.template.standard": "slideshow",
  "com.yourweddingalbum.template.premium": "promo",
  "com.yourweddingalbum.template.deluxe": "textOverlay",
};

export function resolveTemplateIdFromIapProductId(
  productId: string
): string | undefined {
  return (
    IAP_PRODUCT_ID_TO_TEMPLATE_ID[productId] ??
    LEGACY_IAP_PRODUCT_ID_TO_TEMPLATE_ID[productId]
  );
}
