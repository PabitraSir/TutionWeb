"use client";

import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

interface AdBannerProps {
  slotId?: string;
  enabled?: boolean;
  publisherId?: string;
  label?: string;
}

/**
 * Future-ready Google AdSense slot.
 * Renders cleanly only when AdSense is enabled in site-config or Admin Settings.
 */
export function AdBanner({
  slotId = siteConfig.adsense.slots.landingBanner,
  enabled = siteConfig.adsense.enabled,
  publisherId = siteConfig.adsense.publisherId,
}: AdBannerProps) {
  const isReady =
    enabled && publisherId && !publisherId.includes("XXXX") && Boolean(slotId);

  useEffect(() => {
    if (!isReady) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // Ignore AdSense init errors during development
    }
  }, [isReady]);

  if (!isReady) {
    return null;
  }

  return (
    <div className="my-6 flex justify-center">
      <div className="w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 text-center shadow-xs">
        <span className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-slate-400">
          Advertisement
        </span>
        <ins
          className="adsbygoogle block"
          style={{ display: "block" }}
          data-ad-client={publisherId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}
