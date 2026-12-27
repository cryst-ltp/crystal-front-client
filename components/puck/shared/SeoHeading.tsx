import type { HTMLAttributes } from "react";
import { resolveHeadingTag, type HeadingTag } from "./headingTag";

type SeoHeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  /** Tag chosen in the editor (h1–h6). Invalid or empty values use `fallback`. */
  as?: unknown;
  /** Tag used when nothing was chosen — keep this equal to the section's original tag. */
  fallback?: HeadingTag;
};

/** Renders a heading whose tag (h1–h6) is chosen in the Puck editor. Styling is unchanged. */
export function SeoHeading({ as, fallback = "h2", ...rest }: SeoHeadingProps) {
  const Tag = resolveHeadingTag(as, fallback);
  return <Tag {...rest} />;
}
