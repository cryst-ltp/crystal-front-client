"use client";

/**
 * Declares the current page to the Data Layer.
 *
 * Render exactly one per route. It pushes `page_data` once per navigation, as
 * soon as `ready` is true (client-fetched pages pass ready={!isLoading}).
 * Every route in the site renders one — see docs/ANALYTICS_DATA_LAYER.md.
 */

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { pushPageData } from "@/lib/analytics/page-view";
import type { ArticleData, LocationData, PageInfoInput, SiteData } from "@/lib/analytics/types";

export interface PageDataLayerProps extends PageInfoInput {
  ready?: boolean;
  article?: ArticleData;
  location?: LocationData;
  site?: SiteData;
  /** CSS selector of the rendered article body; its words are counted into article.article_word_count. */
  articleBodySelector?: string;
}

function countWords(selector: string): number | undefined {
  const text = document.querySelector(selector)?.textContent ?? "";
  const words = text.split(/\s+/).filter(Boolean).length;
  return words > 0 ? words : undefined;
}

export default function PageDataLayer(props: PageDataLayerProps) {
  const pathname = usePathname();
  const pushedFor = useRef<string | null>(null);

  // Runs on every render (props are fresh objects) but pushes once per page
  // instance and path — this also absorbs React StrictMode's double effects.
  useEffect(() => {
    const { article, location, site, articleBodySelector, ready = true, ...page } = props;
    if (!ready || pushedFor.current === pathname) return;
    pushedFor.current = pathname;

    const articleData =
      article && articleBodySelector
        ? { ...article, article_word_count: countWords(articleBodySelector) }
        : article;

    pushPageData(page, { article: articleData, location, site });
  }, [props, pathname]);

  return null;
}
