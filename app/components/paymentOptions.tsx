import React from "react";

export type PaymentMethod = "stripe" | "paypal" | "google_pay" | "apple_pay";

// Card-style payment options shared by booking and gift voucher checkout.
// Google Pay / Apple Pay are rendered separately since they mount wallet buttons.
export const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
    {
      id: "stripe",
      label: "Stripe",
      description: "Visa, Mastercard, Amex & more",
      icon: (
        <svg viewBox="0 0 38 24" className="w-10 h-6" aria-hidden="true">
          <rect width="38" height="24" rx="4" fill="#635BFF" />
          <path
            d="M17.5 9.5c0-.8.7-1.1 1.8-1.1 1.6 0 3.6.5 5.2 1.4V6.2c-1.7-.7-3.5-1-5.2-1C16 5.2 14 6.6 14 9.6c0 4.6 6.3 3.8 6.3 5.8 0 .9-.8 1.2-1.9 1.2-1.7 0-3.8-.7-5.5-1.7v3.7c1.9.8 3.7 1.2 5.5 1.2 4.2 0 7-2.1 7-5.2-.1-5-6.4-4-6.4-5.9z"
            fill="white"
          />
        </svg>
      ),
    },
    {
      id: "paypal",
      label: "PayPal",
      description: "Fast & secure checkout",
      icon: (
        <svg viewBox="0 0 38 24" className="w-10 h-6" aria-hidden="true">
          <rect width="38" height="24" rx="4" fill="#009CDE" />
          <path
            d="M22.8 8.5c0 2.2-1.5 3.8-3.8 3.8h-1.5l-.7 3.7H14l2-10.5h4.5c1.8 0 2.9 1 2.9 2.8l-.6.2z"
            fill="white"
          />
          <path
            d="M25.5 8.2c.3 1.8-.5 3.7-2.5 4.5-.5.2-1 .3-1.6.3h-1l-.7 3.5h-2.5l1-5.5h2c2 0 3.3-1.2 3.5-3 .8.3 1.5.8 1.8 2.2z"
            fill="#012169"
            opacity="0.7"
          />
        </svg>
      ),
    },
  ];
