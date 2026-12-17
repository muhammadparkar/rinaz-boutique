// Store base currency: prices are stored, edited and charged in this currency (minor units).
export const CURRENCY = "INR" as const;
// Rate used once to convert the original USD list prices to INR (brand brief).
export const USD_TO_INR = 83.5;
export const LOCALE = "en-US" as const;

/** Shown wherever a product has no photo yet (storefront cards, product pages, admin thumbnails). */
export const PLACEHOLDER_IMAGE = "/products/placeholder.webp";
