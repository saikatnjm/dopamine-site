import Script from "next/script";
import { getCloudflareBeaconToken } from "@/lib/site";

// Cloudflare Web Analytics: cookieless page views and load speed, counted in the
// visitor's browser (no server work). Renders nothing outside production.
export function CloudflareAnalytics() {
  const token = getCloudflareBeaconToken();
  if (!token) return null;

  return (
    <Script
      id="cf-beacon"
      type="module"
      strategy="afterInteractive"
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token })}
    />
  );
}
