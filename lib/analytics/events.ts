/**
 * Non-ecommerce interaction events. Never pass form field values to these helpers.
 */

import { looksLikePII, pushEvent } from "./data-layer";
import type { FormId } from "./types";

export interface FormDescriptor {
  form_id: FormId;
  form_name: string;
  /** "contact" | "enquiry" */
  form_type: string;
}

export type FormStage = "view" | "start" | "submit" | "success" | "error";

/** contact_form_view / _start / _submit / _success / _error */
export function trackFormEvent(
  stage: FormStage,
  form: FormDescriptor,
  extra: { error_type?: "validation" | "api" } = {}
): void {
  pushEvent(`contact_form_${stage}`, { ...form, ...extra });
}

/** GA4 recommended `login`. */
export function trackLogin(method: string): void {
  pushEvent("login", { method });
}

/**
 * GA4 recommended `search`. The term is dropped if it looks like personal data,
 * and capped at 100 characters.
 */
export function trackSearch(term: string, category: string, resultsCount: number): void {
  const t = term.trim().slice(0, 100);
  if (t.length < 2 || looksLikePII(t)) return;
  pushEvent("search", {
    search_term: t.toLowerCase(),
    search_category: category,
    search_results_count: resultsCount,
  });
}
