"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Elements,
  ExpressCheckoutElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import {
  loadStripe,
  type Stripe,
  type StripeElementsOptions,
  type StripeExpressCheckoutElementConfirmEvent,
  type StripeExpressCheckoutElementOptions,
  type StripeExpressCheckoutElementReadyEvent,
} from "@stripe/stripe-js";

/**
 * What the parent hands back once the buyer authorises in the Apple Pay sheet:
 * a PaymentIntent to confirm against, and where Stripe should land afterwards.
 */
export interface ApplePayIntent {
  clientSecret: string;
  returnUrl: string;
  /** The account the intent belongs to, when the API reports it. */
  publishableKey?: string;
}

interface ApplePaymentProps {
  /** Minor units — 2500 = €25.00. */
  amount: number;
  stripeKey: string;
  currency?: string;
  /** Shown as the line item in the wallet sheet. */
  label?: string;
  /**
   * Pre-created PaymentIntent. When omitted the element runs in deferred mode
   * and asks `onConfirm` for one after the buyer authorises.
   */
  clientSecret?: string;
  /** Required with `clientSecret`; ignored otherwise. */
  returnUrl?: string;
  /**
   * Called after the buyer authorises, before the charge. Create the order /
   * PaymentIntent here and return its client secret; return null to abort.
   */
  onConfirm?: () => Promise<ApplePayIntent | null>;
  /** Runs on tap, before the sheet opens. Return false to block it. */
  onBeforeConfirm?: () => boolean;
  onError?: (err: unknown) => void;
  onCancel?: () => void;
}

// One Stripe instance per publishable key — reloading the SDK on every render
// would tear the element down mid-checkout.
const stripeByKey = new Map<string, Promise<Stripe | null>>();
const getStripe = (key: string): Promise<Stripe | null> => {
  let instance = stripeByKey.get(key);
  if (!instance) {
    instance = loadStripe(key);
    stripeByKey.set(key, instance);
  }
  return instance;
};

const ELEMENT_OPTIONS: StripeExpressCheckoutElementOptions = {
  buttonHeight: 44,
  buttonTheme: { applePay: "black" },
  buttonType: { applePay: "buy" },
  // maxRows must be 0 for overflow "never" - Stripe rejects any other pairing.
  layout: { maxColumns: 1, maxRows: 0, overflow: "never" },
  paymentMethods: {
    applePay: "always",
    googlePay: "never",
    amazonPay: "never",
    paypal: "never",
    link: "never",
    klarna: "never",
  },
};

function ApplePayCheckout({
  label,
  amount,
  clientSecret,
  returnUrl,
  onConfirm,
  onBeforeConfirm,
  onError,
  onCancel,
}: Omit<ApplePaymentProps, "stripeKey" | "currency">) {
  const stripe = useStripe();
  const elements = useElements();

  const [unavailable, setUnavailable] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Read through a ref so a re-render never swaps the handler mid-sheet.
  const latest = useRef({ clientSecret, returnUrl, onConfirm, onBeforeConfirm, onError, label, amount });
  useEffect(() => {
    latest.current = { clientSecret, returnUrl, onConfirm, onBeforeConfirm, onError, label, amount };
  });

  const handleReady = useCallback((event: StripeExpressCheckoutElementReadyEvent) => {
    console.log("[ApplePay] ready", event.availablePaymentMethods);
    setUnavailable(
      event.availablePaymentMethods?.applePay
        ? null
        : "Apple Pay is not available on this device. Please use another method."
    );
  }, []);

  const handleConfirm = async (event: StripeExpressCheckoutElementConfirmEvent) => {
    const { clientSecret: secretProp, returnUrl: returnUrlProp } = latest.current;
    console.log("[ApplePay] confirm", { secretProp, returnUrlProp });
    if (!stripe || !elements) {
      event.paymentFailed({ reason: "fail" });
      return;
    }

    try {
      // Deferred mode validates and collects wallet data before the intent exists.
      if (!secretProp) {
        const { error: submitError } = await elements.submit();
        if (submitError) {
          event.paymentFailed({ reason: "fail", message: submitError.message });
          setErrorMessage(submitError.message ?? "Apple Pay could not be completed.");
          latest.current.onError?.(submitError);
          return;
        }
      }

      let secret = secretProp;
      let redirectTo = returnUrlProp;

      if (!secret) {
        const intent = await latest.current.onConfirm?.();
        if (!intent?.clientSecret) {
          // Parent already surfaced the reason (validation, API error, …).
          event.paymentFailed({ reason: "fail" });
          return;
        }
        secret = intent.clientSecret;
        redirectTo = intent.returnUrl;
      }

      if (!redirectTo) {
        event.paymentFailed({ reason: "fail" });
        setErrorMessage("Payment could not be completed. Please try another method.");
        latest.current.onError?.("No return_url supplied for Apple Pay confirmation.");
        return;
      }

      // Redirects on success; only resolves here when confirmation fails.
      const { error } = await stripe.confirmPayment({
        elements,
        clientSecret: secret,
        confirmParams: { return_url: redirectTo },
      });

      event.paymentFailed({ reason: "fail", message: error.message });
      setErrorMessage(error.message ?? "Payment failed. Please try another method.");
      latest.current.onError?.(error);
    } catch (err) {
      console.error("[ApplePay] confirm error:", err);
      event.paymentFailed({ reason: "fail" });
      setErrorMessage("Payment could not be completed. Please try another method.");
      latest.current.onError?.(err);
    }
  };

  return (
    <div>
      <ExpressCheckoutElement
        options={ELEMENT_OPTIONS}
        onReady={handleReady}
        onLoadError={(event) => {
          console.error("[ApplePay] load error", event.error);
          setUnavailable("Apple Pay could not be loaded. Please use another method.");
          latest.current.onError?.(event.error);
        }}
        onClick={(event) => {
          // Must resolve or reject within 1s of the tap, so keep this synchronous.
          const before = latest.current.onBeforeConfirm;
          if (before && !before()) {
            event.reject();
            return;
          }
          setErrorMessage(null);
          // With a pre-created intent Stripe already knows the total; line items
          // that don't sum to it exactly are rejected.
          event.resolve(
            latest.current.clientSecret
              ? undefined
              : {
                lineItems: [
                  { name: latest.current.label ?? "Total", amount: latest.current.amount },
                ],
              }
          );
        }}
        onConfirm={handleConfirm}
        onCancel={() => onCancel?.()}
      />

      {unavailable && (
        <p className="text-xs text-center text-gray-400 py-2">{unavailable}</p>
      )}

      {errorMessage && (
        <p className="mt-2 text-xs text-center text-red-600">{errorMessage}</p>
      )}
    </div>
  );
}

export default function ApplePayment({
  amount,
  stripeKey,
  currency = "eur",
  clientSecret,
  ...rest
}: ApplePaymentProps) {
  const hasAmount = Number.isInteger(amount) && amount > 0;

  // Deferred mode keeps the button on screen from first paint — the intent is
  // created when the buyer taps. Payment method types are left to the account
  // default: declaring them here would have to match the PaymentIntent the API
  // creates later, and a mismatch fails the confirmation.
  const options = useMemo<StripeElementsOptions>(
    () =>
      clientSecret
        ? { clientSecret }
        : {
          mode: "payment",
          amount,
          currency: currency.toLowerCase(),
        },
    [clientSecret, amount, currency]
  );

  if (!stripeKey || !hasAmount) {
    return <div className="w-full h-11 rounded-lg bg-gray-100 animate-pulse" />;
  }

  return (
    <Elements stripe={getStripe(stripeKey)} options={options}>
      <ApplePayCheckout amount={amount} clientSecret={clientSecret} {...rest} />
    </Elements>
  );
}
