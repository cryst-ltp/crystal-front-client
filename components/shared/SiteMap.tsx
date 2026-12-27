"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Turns the admin-entered site `map_url` into an embeddable Google Maps URL.
 * Accepts: the embed link ("/maps/embed?pb=..."), the whole <iframe ...>
 * snippet, or a normal Google Maps link ("/maps/place/...", "?q=...", "@lat,lng").
 * Returns null for anything else (e.g. maps.app.goo.gl short links, which
 * Google does not allow inside an iframe).
 */
export function getMapEmbedUrl(mapUrl?: string | null): string | null {
  const raw = mapUrl?.trim();
  if (!raw) return null;
  const src = raw.match(/src=["']([^"']+)["']/i)?.[1] ?? raw;
  const url = src.replace(/&amp;/g, "&");
  if (!/^https:\/\/(www\.|maps\.)?google\.[a-z.]+\/maps/i.test(url)) return null;

  // Already embeddable
  if (/\/maps\/embed/i.test(url) || /[?&]output=embed/i.test(url)) return url;

  // Normal Maps link → build an embed URL from the place name or coordinates
  const place = url.match(/\/maps\/place\/([^/@?]+)/i)?.[1];
  const coords = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  let q: string | null = null;
  try {
    const params = new URL(url).searchParams;
    q = params.get("q") ?? params.get("query");
  } catch {
    q = null;
  }
  const query = place
    ? decodeURIComponent(place.replace(/\+/g, " "))
    : q ?? (coords ? `${coords[1]},${coords[2]}` : null);
  return query
    ? `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`
    : null;
}

/**
 * "Open in Google Maps" link for the same place shown in the embed:
 * uses the place name (or coordinates) inside map_url, else the address.
 */
export function getMapLinkUrl(mapUrl?: string | null, address?: string | null): string | null {
  const embed = getMapEmbedUrl(mapUrl);
  if (embed) {
    const placeName = embed.match(/!2s([^!]+)/)?.[1];
    if (placeName) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(decodeURIComponent(placeName))}`;
    }
    const lng = embed.match(/!2d(-?[\d.]+)/)?.[1];
    const lat = embed.match(/!3d(-?[\d.]+)/)?.[1];
    if (lat && lng) return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    const q = embed.match(/[?&]q=([^&]+)/)?.[1];
    if (q) return `https://www.google.com/maps/search/?api=1&query=${q}`;
  }
  return address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : null;
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * The one Google Map used for every site page. Renders nothing when the site
 * has no usable `map_url`, so no page ever falls back to a different map.
 */
export default function SiteMap({
  mapUrl,
  title,
  className = "",
}: {
  mapUrl?: string | null;
  title: string;
  className?: string;
}) {
  const embedUrl = getMapEmbedUrl(mapUrl);
  const [loaded, setLoaded] = useState(false);

  // Show the loader again whenever the site (and so the map) changes
  useEffect(() => {
    setLoaded(false);
  }, [embedUrl]);

  if (!embedUrl) return null;

  return (
    <div
      className={`relative w-full h-72 md:h-80 rounded-2xl overflow-hidden border border-gray-200 shadow-md bg-gray-100 ${className}`}
    >
      {!loaded && (
        <div className="absolute inset-0 z-10 bg-gray-100 animate-pulse flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
            <MapPin className="text-gray-400 w-5 h-5" />
          </div>
          <div className="flex items-center gap-2 text-gray-400 text-xs font-medium">
            <span className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
            Loading map…
          </div>
        </div>
      )}
      <iframe
        key={embedUrl}
        title={`Map of ${title}`}
        src={embedUrl}
        className="absolute inset-0 w-full h-full border-0"
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}
