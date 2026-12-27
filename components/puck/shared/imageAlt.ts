/**
 * Image alt text for Puck components.
 *
 * Every image an editor uploads gets an "Image Alt Text" input next to it
 * (see `imageAltField`). When that input — or any other alt source — is empty,
 * the site-wide default below is used, so no rendered <img> ever ships without alt.
 */

export const DEFAULT_IMAGE_ALT = "Crystal Valet | Car Valeting Ireland | Car Wash Specialists";

/** First non-empty candidate, else the site default. */
export function altText(...candidates: Array<string | null | undefined>): string {
  for (const c of candidates) {
    const v = typeof c === "string" ? c.trim() : "";
    if (v) return v;
  }
  return DEFAULT_IMAGE_ALT;
}

/** Puck text field for alt text; place it right after the image field. */
export function imageAltField(label = "Image Alt Text") {
  return {
    type: "text" as const,
    label,
    placeholder: DEFAULT_IMAGE_ALT,
  };
}
