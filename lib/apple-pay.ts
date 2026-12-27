import type { ApplePayIntentData } from "@/lib/redux/api/ordersApi";

type IntentSource = Partial<ApplePayIntentData> & {
  payment?: Partial<ApplePayIntentData>;
};

/**
 * Reads the intent out of whichever shape the API replies with — the fields may
 * sit at the top of `data` (intent endpoints) or under `data.payment` (order
 * endpoints). Anything without a client secret, or flagged for another
 * provider, is not an Apple Pay intent.
 */
export function normalizeApplePayIntent(
  response: unknown
): ApplePayIntentData | null {
  const body = (response as { data?: IntentSource })?.data ?? (response as IntentSource);
  const source = body?.payment ?? body;

  if (!source?.client_secret) return null;
  if (source.provider && source.provider !== "apple_pay") return null;

  return { ...source, client_secret: source.client_secret };
}

/**
 * Where Stripe lands after confirmation. The API's `redirect_url` wins — it is
 * the only side that knows the order id. Stripe requires an absolute URL and
 * appends `payment_intent` / `redirect_status` to whatever it is given.
 */
export function applePayReturnUrl(intent: ApplePayIntentData): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";

  if (intent.redirect_url) {
    return /^https?:\/\//i.test(intent.redirect_url)
      ? intent.redirect_url
      : new URL(intent.redirect_url, origin).toString();
  }

  const url = new URL("/payment/success", origin);
  if (intent.payment_intent_id) {
    url.searchParams.set("payment_intent", intent.payment_intent_id);
  }
  if (intent.amount !== undefined) {
    url.searchParams.set("amount", String(intent.amount));
  }
  if (intent.currency) {
    url.searchParams.set("currency", intent.currency);
  }
  return url.toString();
}

/**
 * Distinguishes "the request never reached the server" (CORS, offline, TLS —
 * Safari reports these as `TypeError: Load failed`) from an API rejection, so
 * a wallet failure points at the right thing.
 */
export function applePayErrorMessage(err: unknown): string {
  const errObj = err as {
    status?: number | string;
    error?: string;
    data?: { message?: string; errors?: Record<string, string[]> };
    message?: string;
  };

  if (errObj?.status === "FETCH_ERROR") {
    return "Could not reach the payment server. Please check your connection and try again.";
  }

  const validationMsg = errObj?.data?.errors
    ? Object.values(errObj.data.errors).flat().join(", ")
    : null;

  return (
    errObj?.data?.message ||
    validationMsg ||
    errObj?.message ||
    errObj?.error ||
    "Apple Pay could not be started. Please try again."
  );
}
