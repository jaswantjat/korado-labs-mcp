export const SEARCH_URL = "https://korado-labs--b2b-people-phone-finder.apify.actor/search";
export const ENRICH_URL = "https://korado-labs--b2b-people-phone-finder.apify.actor/enrich";
export const SKIP_URL = "https://korado-labs--us-real-estate-skip-trace.apify.actor/skip-trace";
export const ADS_URL =
  "https://api.apify.com/v2/acts/korado_labs~meta-google-tiktok-ad-spy/run-sync-get-dataset-items?timeout=300";

export function bearer(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}
