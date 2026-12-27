/**
 * Shared "Heading tag" picker for Puck components.
 *
 * Lets editors choose the HTML tag (H1–H6) of a section title without
 * changing how it looks — the visual size stays the same, only the SEO /
 * accessibility level changes.
 */

export type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

const VALID_TAGS: readonly HeadingTag[] = ["h1", "h2", "h3", "h4", "h5", "h6"];

const HEADING_TAG_OPTIONS = [
  { label: "H1 – Main page title (use only once per page)", value: "h1" },
  { label: "H2 – Section title (recommended)", value: "h2" },
  { label: "H3 – Sub-section title", value: "h3" },
  { label: "H4 – Small heading", value: "h4" },
  { label: "H5 – Smaller heading", value: "h5" },
  { label: "H6 – Smallest heading", value: "h6" },
];

/** Build a heading tag dropdown with a custom label (useful when a component has several titles). */
export function makeHeadingTagField(label = "Heading Tag (SEO) — look stays the same") {
  return {
    type: "select" as const,
    label,
    options: HEADING_TAG_OPTIONS,
  };
}

/** Default heading tag dropdown. */
export const headingTagField = makeHeadingTagField();

/** Returns a safe heading tag, falling back when the saved value is missing or invalid. */
export function resolveHeadingTag(
  value: unknown,
  fallback: HeadingTag = "h2"
): HeadingTag {
  return VALID_TAGS.includes(value as HeadingTag) ? (value as HeadingTag) : fallback;
}
