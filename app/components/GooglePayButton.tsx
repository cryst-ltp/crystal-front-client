// components/GooglePayment.tsx
"use client";

import GooglePayButton from "@google-pay/button-react";

interface GooglePaymentProps {
  amount: string;
  stripeKey: string;
  currency?: string;
  countryCode?: string;
  onSuccess: (token: string, paymentData: google.payments.api.PaymentData) => void;
  onError?: (err: unknown) => void;
  onCancel?: () => void;
}

export default function GooglePayment({
  amount,
  stripeKey,
  currency = "EUR",
  countryCode = "IE",
  onSuccess,
  onError,
  onCancel,
}: GooglePaymentProps) {
  const isProduction = process.env.NEXT_PUBLIC_ENV === "production";
  const activeStripeKey = isProduction
    ? stripeKey
    : process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";

  const handleLoadPaymentData = async (
    paymentData: google.payments.api.PaymentData
  ) => {
    try {
      const tokenStr =
        paymentData.paymentMethodData.tokenizationData.token;

      const parsed = JSON.parse(tokenStr);

      if (!parsed?.id) {
        console.error("Google Pay: token missing 'id' field", parsed);
        onError?.("Invalid token format from Google Pay.");
        return;
      }
      await onSuccess(parsed.id, paymentData);
    } catch {
      onError?.("Failed to parse Google Pay token.");
    }
  };

  return (
    <GooglePayButton
      environment={
        process.env.NEXT_PUBLIC_ENV === "production"
          ? "PRODUCTION"
          : "TEST"
      }
      paymentRequest={{
        apiVersion: 2,
        apiVersionMinor: 0,
        allowedPaymentMethods: [
          {
            type: "CARD",
            parameters: {
              allowedAuthMethods: ["PAN_ONLY", "CRYPTOGRAM_3DS"],
              allowedCardNetworks: [
                "AMEX",
                "DISCOVER",
                "MASTERCARD",
                "VISA",
              ],
            },
            tokenizationSpecification: {
              type: "PAYMENT_GATEWAY",
              parameters: {
                gateway: "stripe",
                "stripe:version": "2024-10-28.acacia",
                "stripe:publishableKey": activeStripeKey,
              },
            },
          },
        ],
        merchantInfo: {
          merchantId:
            process.env.NEXT_PUBLIC_GOOGLE_PAY_MERCHANT_ID ?? "",
          merchantName:
            process.env.NEXT_PUBLIC_GOOGLE_PAY_MERCHANT_NAME ?? "",
        },
        transactionInfo: {
          totalPriceStatus: "FINAL",
          totalPriceLabel: "Total",
          totalPrice: amount,         // "25.00" string
          currencyCode: currency,     // "EUR"
          countryCode: countryCode,   // "IE"
        },
      }}
      buttonColor="black"
      buttonType="book"
      buttonRadius={10}
      buttonSizeMode="fill"
      className="w-full"
      onLoadPaymentData={handleLoadPaymentData}
      onError={(err) => {
        const googleErr = err as { statusCode?: string };
        // User নিজে cancel করলে error দেখাবো না
        if (googleErr?.statusCode === "CANCELED") {
          onCancel?.();
          return;
        }
        console.error("Google Pay Error:", err);
        onError?.(err);
      }}
    />
  );
}