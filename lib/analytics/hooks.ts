"use client";

import { useCallback, useEffect, useRef } from "react";
import { trackViewItemList } from "./ecommerce";
import { trackFormEvent, trackSearch, type FormDescriptor } from "./events";
import type { EcommerceItem } from "./types";

/**
 * view_item_list, once per distinct list content (re-fires only if the listed
 * items change, e.g. the customer switches site or a date changes the catalogue).
 * `items` may be a fresh array on every render — dedup is by content signature.
 */
export function useItemListTracking(
  listId: string,
  listName: string,
  items: EcommerceItem[],
  enabled = true
): void {
  const signature = `${listId}|${items
    .map((i) => `${i.item_id ?? i.item_name}:${i.location_id ?? ""}:${i.price ?? ""}`)
    .join(",")}`;
  const sent = useRef<string | null>(null);

  useEffect(() => {
    if (!enabled || !items.length || sent.current === signature) return;
    sent.current = signature;
    trackViewItemList(listId, listName, items);
  }, [enabled, signature, listId, listName, items]);
}

/**
 * Contact / enquiry form funnel. Attach `viewRef` to the form container;
 * call `start()` on the first input change, then submit/success/error.
 * Pass a stable descriptor (module constant). Form field values are never sent.
 */
export function useFormTracking<T extends Element>(form: FormDescriptor) {
  const viewRef = useRef<T | null>(null);
  const started = useRef(false);

  // New form (e.g. enquiry tab switch) → a new start is allowed.
  useEffect(() => {
    started.current = false;
  }, [form]);

  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    let seen = false;
    const fire = () => {
      if (seen) return;
      seen = true;
      trackFormEvent("view", form);
    };
    if (typeof IntersectionObserver === "undefined") {
      fire();
      return;
    }
    // "Viewed" = half the form is visible, or it fills half the screen (tall forms never reach 50%).
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some(
          (e) =>
            e.isIntersecting &&
            (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= window.innerHeight * 0.5)
        );
        if (visible) {
          fire();
          io.disconnect();
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [form]);

  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    trackFormEvent("start", form);
  }, [form]);
  const submit = useCallback(() => trackFormEvent("submit", form), [form]);
  const success = useCallback(() => {
    started.current = false;
    trackFormEvent("success", form);
  }, [form]);
  const error = useCallback(
    (error_type: "validation" | "api") => trackFormEvent("error", form, { error_type }),
    [form]
  );

  return { viewRef, start, submit, success, error };
}

/** `search` once the customer stops typing (1s), for terms of 2+ characters. */
export function useSearchTracking(term: string, category: string, resultsCount: number): void {
  const lastSent = useRef("");
  useEffect(() => {
    const t = term.trim().toLowerCase();
    if (t.length < 2 || t === lastSent.current) return;
    const id = setTimeout(() => {
      lastSent.current = t;
      trackSearch(t, category, resultsCount);
    }, 1000);
    return () => clearTimeout(id);
  }, [term, category, resultsCount]);
}
