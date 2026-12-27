"use client";

import React, { Suspense, useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  FiCreditCard,
  FiUser,
  FiGift,
  FiLock,
  FiShield,
  FiTag,
  FiChevronRight,
} from "react-icons/fi";
import {
  useCreateVoucherOrderMutation,
  useCreateVoucherApplePayIntentMutation,
  SUBMIT_FROM,
  type SubmitFrom,
} from "@/lib/redux/api/ordersApi";
import toast from "react-hot-toast";
import GooglePayment from "@/app/components/GooglePayButton";
import Link from "next/link";
import { useGetVoucherQuery } from "@/lib/redux/api/vouchersApi";
import { isValidIrishPhone, normalizeIrishPhone } from "@/lib/irishPhone";
import { useGetSiteByDateQuery } from "@/lib/redux/api/siteDetailsApi";
import { useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/lib/redux/store";
import ApplePayment, { type ApplePayIntent } from "@/app/components/ApplePayment";
import {
  normalizeApplePayIntent,
  applePayReturnUrl,
  applePayErrorMessage,
} from "@/lib/apple-pay";
import { useGetPublicSettingsQuery } from "@/lib/redux/api/settingsApi";
import { PAYMENT_OPTIONS, type PaymentMethod } from "@/app/components/paymentOptions";
import PageDataLayer from "@/components/analytics/PageDataLayer";
import {
  stashCheckout,
  trackAddPaymentInfo,
  trackBeginCheckout,
  voucherItem,
  type CheckoutContext,
} from "@/lib/analytics/ecommerce";

const VOUCHER_CHECKOUT: CheckoutContext = { checkout_type: "gift_voucher" };

// Same result pages the backend returns card payments to
const voucherResultUrl = (result: "success" | "failed", customerVoucherId: number | string) =>
  `/voucher/payment/${result}?customer_voucher_id=${customerVoucherId}`;


interface FormState {
  name: string;
  email: string;
  phone: string;
  recipient_name: string;
  recipient_email: string;
  voucher_message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  recipient_name?: string;
  recipient_email?: string;
  voucher_message?: string;
}

// ── Inner component that uses useSearchParams ──────────────────────────────
function GiftVoucherCheckoutInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [payment, setPayment] = useState<PaymentMethod>("stripe");

  const [googlePayToken, setGooglePayToken] = useState<string>("");
  const [googlePayReady, setGooglePayReady] = useState(false);

  const [applePayToken, setApplePayToken] = useState<string>("");
  const [applePayReady, setApplePayReady] = useState(false);

  const [walletSubmitting, setWalletSubmitting] = useState(false);

  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  // ── Refs for scroll-to-field on wallet validation ─────────────────────────
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const recipientNameRef = useRef<HTMLInputElement>(null);
  const recipientEmailRef = useRef<HTMLInputElement>(null);
  const voucherMessageRef = useRef<HTMLTextAreaElement>(null);
  const termsRef = useRef<HTMLDivElement>(null);

  const voucherId = searchParams.get("voucherId") ?? "";
  const voucherName = searchParams.get("voucherName") ?? "Gift Voucher";
  const voucherPrice = searchParams.get("voucherPrice") ?? "0";
  const voucherDescription = searchParams.get("voucherDescription") ?? "";
  const voucherCategory = searchParams.get("voucherCategory") ?? "";
  const voucherMessageFromUrl = searchParams.get("voucherMessage") ?? "";

  const { user: rawUser, isAuthenticated } = useSelector(
    (s: RootState) => s.customerAuth,
  );

  const voucherIdNum = parseInt(voucherId, 10);
  const { data: voucherData, isLoading: voucherLoading } = useGetVoucherQuery(voucherIdNum, {
    skip: !voucherIdNum,
  });
  const voucher = voucherData?.data;

  // Server price is authoritative; URL price is only a first-paint fallback
  const priceValue = voucher?.amount ?? voucherPrice;
  const productPrice = parseFloat(priceValue.toString()) || 0;
  const amountString = productPrice.toFixed(2);   // "25.00"  ← passed to GooglePayment/ApplePayment
  const priceFormatted = `EUR ${amountString}`;      // "EUR 25.00" ← UI display only
  const resolvedVoucherName = voucher?.name || voucherName;
  const serviceValue = parseFloat(voucher?.balance ?? "") || 0;

  // ── Analytics: id/name/price come from the server-loaded voucher (URL values are only a first-paint fallback) ──
  const checkoutItem = React.useMemo(
    () =>
      voucher
        ? voucherItem({
            voucherId: voucher.id ?? voucherIdNum,
            name: voucher.name || resolvedVoucherName,
            price: voucher.amount,
            category: voucherCategory || null,
          })
        : null,
    [voucher, voucherIdNum, resolvedVoucherName, voucherCategory]
  );
  const beginCheckoutSent = useRef(false);
  useEffect(() => {
    if (beginCheckoutSent.current || !checkoutItem || voucher?.status !== "active") return;
    beginCheckoutSent.current = true;
    trackBeginCheckout([checkoutItem], VOUCHER_CHECKOUT);
  }, [checkoutItem, voucher?.status]);

  // Stripe key for Google Pay / Apple Pay comes from GET vouchers/{id}
  // (`stripe_public_key`). Only if it's missing do we fall back to the key of
  // the voucher's first site — same source the booking page uses.
  const voucherOwnKey =
    voucher?.stripe_public_key?.trim() || voucher?.voucher_stripe_public_key?.trim() || null;
  const fallbackSiteId = voucher?.sites?.[0]?.id;
  const today = new Date();
  const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const { data: fallbackSiteData } = useGetSiteByDateQuery(
    { siteId: String(fallbackSiteId ?? ""), entryDate: todayISO },
    { skip: !!voucherOwnKey || !fallbackSiteId }
  );
  const fallbackSiteKey: string | null =
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (fallbackSiteData as any)?.data?.site_products?.[0]?.site?.stripe_public_key ??
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (fallbackSiteData as any)?.data?.site?.stripe_public_key ??
    null;
  const stripeKey = voucherOwnKey ?? fallbackSiteKey;

  // ── Payment methods enabled in settings (same rules as booking page) ──────
  const { data: settingsData, isLoading: settingsLoading } = useGetPublicSettingsQuery(undefined);
  const paymentMethodsConfig = settingsData?.data?.payment_methods;

  useEffect(() => {
    if (!paymentMethodsConfig) return;
    if (!paymentMethodsConfig[payment]) {
      const firstAvailable = PAYMENT_OPTIONS.find((o) => paymentMethodsConfig[o.id]);
      if (firstAvailable) setPayment(firstAvailable.id);
    }
  }, [paymentMethodsConfig, payment]);

  const visiblePaymentOptions = React.useMemo(() => {
    if (!paymentMethodsConfig) return [];
    return PAYMENT_OPTIONS.filter((option) => paymentMethodsConfig[option.id] === true);
  }, [paymentMethodsConfig]);

  const canShowGooglePay = !!paymentMethodsConfig?.google_pay && !!stripeKey && productPrice > 0;
  const canShowApplePay = !!paymentMethodsConfig?.apple_pay && !!stripeKey && productPrice > 0;
  const hasAnyPaymentMethod =
    visiblePaymentOptions.length > 0 || canShowGooglePay || canShowApplePay;

  const [form, setForm] = useState<FormState>({
    name: rawUser?.name || "",
    email: rawUser?.email || "",
    phone: normalizeIrishPhone(rawUser?.phone || ""),
    recipient_name: "",
    recipient_email: "",
    voucher_message: voucherMessageFromUrl,
  });

  const [sameAsBuyer, setSameAsBuyer] = useState(false);

  // Keep recipient in sync with buyer details while "send to myself" is ticked
  useEffect(() => {
    if (!sameAsBuyer) return;
    setForm((prev) =>
      prev.recipient_name === prev.name && prev.recipient_email === prev.email
        ? prev
        : { ...prev, recipient_name: prev.name, recipient_email: prev.email }
    );
    setErrors((prev) => ({ ...prev, recipient_name: undefined, recipient_email: undefined }));
  }, [sameAsBuyer, form.name, form.email]);

  const handleSameAsBuyerChange = (checked: boolean) => {
    setSameAsBuyer(checked);
    if (!checked) {
      setForm((prev) => ({ ...prev, recipient_name: "", recipient_email: "" }));
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const [createVoucherOrder, { isLoading: isSubmitting }] =
    useCreateVoucherOrderMutation();
  const [createVoucherApplePayIntent] = useCreateVoucherApplePayIntentMutation();

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!form.name.trim()) newErrors.name = "Full name is required.";
    if (!form.email.trim()) newErrors.email = "Email is required.";
    else if (!emailRegex.test(form.email))
      newErrors.email = "Enter a valid email address.";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required.";
    else if (!isValidIrishPhone(form.phone))
      newErrors.phone = "Please enter a valid Irish phone number.";
    if (!form.recipient_name.trim())
      newErrors.recipient_name = "Recipient name is required.";
    if (!form.recipient_email.trim())
      newErrors.recipient_email = "Recipient email is required.";
    else if (!emailRegex.test(form.recipient_email))
      newErrors.recipient_email = "Enter a valid recipient email.";
    if (!form.voucher_message.trim())
      newErrors.voucher_message = "Voucher message is required.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ── Wallet gating: same shape as BookingContent's canUseWallet ────────────
  const canUseWallet =
    !!form.name.trim() &&
    !!form.email.trim() &&
    !!form.phone.trim() &&
    !!form.recipient_name.trim() &&
    !!form.recipient_email.trim() &&
    !!form.voucher_message.trim() &&
    accepted;

  const scrollToField = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // ── Runs before Google/Apple Pay sheet opens; blocks + tells user what's missing ──
  const validateBeforeWallet = (): boolean => {
    if (!form.name.trim()) {
      toast.error("Full Name is required.");
      scrollToField(nameRef);
      nameRef.current?.focus();
      return false;
    }
    if (!form.email.trim()) {
      toast.error("Email Address is required.");
      scrollToField(emailRef);
      emailRef.current?.focus();
      return false;
    }
    if (!form.phone.trim()) {
      toast.error("Phone Number is required.");
      scrollToField(phoneRef);
      phoneRef.current?.focus();
      return false;
    }
    if (!isValidIrishPhone(form.phone)) {
      toast.error("Please enter a valid Irish phone number.");
      scrollToField(phoneRef);
      phoneRef.current?.focus();
      return false;
    }
    if (!form.recipient_name.trim()) {
      toast.error("Recipient name is required.");
      scrollToField(recipientNameRef);
      recipientNameRef.current?.focus();
      return false;
    }
    if (!form.recipient_email.trim()) {
      toast.error("Recipient email is required.");
      scrollToField(recipientEmailRef);
      recipientEmailRef.current?.focus();
      return false;
    }
    if (!form.voucher_message.trim()) {
      toast.error("Voucher message is required.");
      scrollToField(voucherMessageRef);
      voucherMessageRef.current?.focus();
      return false;
    }
    if (!accepted) {
      toast.error("You must accept the Terms & Conditions to continue.");
      scrollToField(termsRef);
      return false;
    }
    return true;
  };

  // ── Shared error → toast (same message resolution as booking page) ────────
  const showOrderError = (err: unknown) => {
    const errObj = err as {
      data?: { message?: string; errors?: Record<string, string[]> };
      message?: string;
      error?: string;
    };
    const validationMsg = errObj?.data?.errors
      ? Object.values(errObj.data.errors).flat().join(", ")
      : null;
    toast.error(
      validationMsg ||
      errObj?.data?.message ||
      errObj?.message ||
      errObj?.error ||
      "Order failed. Please check your information and try again."
    );
  };

  const buildVoucherPayload = (
    method: PaymentMethod,
    tokens?: { googleToken?: string; appleToken?: string },
    source: SubmitFrom = SUBMIT_FROM
  ) => {
    const gToken = tokens?.googleToken ?? googlePayToken;
    const aToken = tokens?.appleToken ?? applePayToken;

    return {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: `+353${form.phone}`,
      recipient_name: form.recipient_name.trim(),
      recipient_email: form.recipient_email.trim(),
      voucher_id: voucherIdNum,
      payment_method: method,
      submit_from: source,
      voucher_message: form.voucher_message.trim(),
      ...(method === "google_pay" && gToken && { google_pay_token: gToken }),
      ...(method === "apple_pay" && aToken && { apple_pay_token: aToken }),
    };
  };

  // ── Shared order submission (manual submit + Google Pay auto-submit) ──────
  // Mirrors booking page submitOrder: validates, creates the order, then
  // redirects to the gateway / success / failed page. Rethrows on failure so
  // wallet buttons can show their failed state.
  const submitVoucherOrder = async (
    method: PaymentMethod,
    tokens?: { googleToken?: string; appleToken?: string }
  ): Promise<void> => {
    if (!voucherIdNum || !voucher) {
      toast.error("Voucher information missing. Please go back and try again.");
      throw new Error("No voucher");
    }
    if (!validate()) {
      toast.error("Please fill in all required fields.");
      throw new Error("Invalid form");
    }
    if (!accepted) {
      toast.error("You must accept the Terms & Conditions to continue.");
      scrollToField(termsRef);
      throw new Error("Terms not accepted");
    }

    if (checkoutItem) trackAddPaymentInfo([checkoutItem], method, VOUCHER_CHECKOUT);

    try {
      const response = await createVoucherOrder(
        buildVoucherPayload(method, tokens)
      ).unwrap();

      const paymentUrl =
        response.data?.payment?.payment_url ||
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (response.data?.payment as any)?.redirect_url;
      const orderId = response.data?.order?.id;
      const orderMethod = response.data?.order?.payment_method;
      // Voucher orders create a CustomerVoucher; its id keys vouchers/{id}/status
      const customerVoucherId = response.data?.customer_voucher?.id ?? orderId;

      if (
        method === "google_pay" || orderMethod === "google_pay" ||
        method === "apple_pay" || orderMethod === "apple_pay"
      ) {
        const isPaid = response.data?.payment?.status === "paid";
        if (isPaid) {
          router.push(voucherResultUrl("success", customerVoucherId));
        } else {
          router.push(voucherResultUrl("failed", customerVoucherId));
          throw new Error("Payment was not confirmed.");
        }
      } else if (paymentUrl) {
        toast.success("Redirecting to payment…");
        window.location.assign(paymentUrl);
      } else if (customerVoucherId) {
        router.push(voucherResultUrl("success", customerVoucherId));
      } else {
        toast.error("Payment URL not received. Please contact support.");
      }
    } catch (err: unknown) {
      console.error("Voucher order error:", err);
      showOrderError(err);
      throw err;
    }
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (payment === "google_pay" && !googlePayToken) {
      toast.error("Please complete Google Pay authentication first.");
      return;
    }
    if (payment === "apple_pay") {
      toast.error("Use the Apple Pay button above to complete your payment.");
      return;
    }
    try {
      await submitVoucherOrder(payment);
    } catch {
      // error toast already shown in submitVoucherOrder
    }
  };

  /**
   * The Apple Pay button mounts from the amount alone, so it is on screen the
   * moment an Apple device opens the page. The PaymentIntent needs the whole
   * order payload, which only exists once the form is filled — so it is created
   * here, inside the open wallet sheet, and confirmed against straight away.
   */
  const createApplePayIntentForVoucher = async (): Promise<ApplePayIntent | null> => {
    if (!voucherIdNum || !voucher) {
      toast.error("Voucher information missing. Please go back and try again.");
      return null;
    }

    if (checkoutItem) trackAddPaymentInfo([checkoutItem], "apple_pay", VOUCHER_CHECKOUT);

    try {
      const response = await createVoucherApplePayIntent(
        buildVoucherPayload("apple_pay")
      ).unwrap();

      const intent = normalizeApplePayIntent(response);
      if (!intent) {
        toast.error("Apple Pay is not available for this order right now.");
        return null;
      }

      // In case the return URL is /payment/success?payment_intent=… rather than the voucher result page.
      if (checkoutItem) {
        stashCheckout(intent.payment_intent_id, {
          value: productPrice,
          items: [checkoutItem],
          payment_type: "apple_pay",
          context: VOUCHER_CHECKOUT,
        });
      }

      return {
        clientSecret: intent.client_secret,
        returnUrl: applePayReturnUrl(intent),
        publishableKey: intent.stripe_public_key,
      };
    } catch (err) {
      console.error("[ApplePay] intent request failed:", err);
      toast.error(applePayErrorMessage(err));
      return null;
    }
  };

  const analytics = (
    <PageDataLayer
      ready={!voucherLoading}
      page_type="checkout"
      page_template="app"
      content_type="gift_voucher"
      breadcrumb={["Home", "Gift Vouchers", resolvedVoucherName]}
    />
  );

  // ── Guard: unknown / inactive voucher ─────────────────────────────────────
  if (!voucherIdNum || (!voucherLoading && (!voucher || voucher.status !== "active"))) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        {analytics}
        <div className="text-center bg-white p-10 rounded-2xl shadow-xl max-w-md w-full">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Voucher not available</h2>
          <p className="text-sm text-gray-500 mb-6">
            This gift voucher could not be found or is no longer on sale.
          </p>
          <Link
            href="/"
            className="inline-block bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-red-700 transition"
          >
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  const siteNames = voucher?.sites?.map((s) => s.name) ?? [];

  return (
    <main className="min-h-screen bg-slate-50 font-sans">
      {analytics}
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* ── LEFT COLUMN ── */}
          <div className="space-y-5">
            <Section step={1} title="Your Details" icon={<FiUser size={18} />}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  ref={nameRef}
                  label="Full Name"
                  name="name"
                  placeholder="John Doe"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  error={errors.name}
                  required
                />
                <Field
                  ref={emailRef}
                  label="Email Address"
                  name="email"
                  placeholder="john@example.com"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  error={errors.email}
                  required
                />
                <IrishPhoneField
                  ref={phoneRef}
                  value={form.phone}
                  onChange={(local) => {
                    setForm((prev) => ({ ...prev, phone: local }));
                    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                  }}
                  onBlur={() => {
                    if (form.phone && !isValidIrishPhone(form.phone)) {
                      setErrors((prev) => ({ ...prev, phone: "Please enter a valid Irish phone number." }));
                    }
                  }}
                  error={errors.phone}
                />
              </div>
            </Section>

            <Section step={2} title="Recipient & Message" icon={<FiGift size={18} />}>
              <label className="mb-4 flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-700 select-none">
                <input
                  type="checkbox"
                  checked={sameAsBuyer}
                  onChange={(e) => handleSameAsBuyerChange(e.target.checked)}
                  className="h-4 w-4 cursor-pointer accent-primary"
                />
                Send this voucher to myself (use my details)
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  ref={recipientNameRef}
                  label="Recipient Name"
                  name="recipient_name"
                  placeholder="Jane Doe"
                  type="text"
                  value={form.recipient_name}
                  onChange={handleChange}
                  error={errors.recipient_name}
                  required
                  readOnly={sameAsBuyer}
                />
                <Field
                  ref={recipientEmailRef}
                  label="Recipient Email"
                  name="recipient_email"
                  placeholder="jane@example.com"
                  type="email"
                  value={form.recipient_email}
                  onChange={handleChange}
                  error={errors.recipient_email}
                  required
                  readOnly={sameAsBuyer}
                />
                <div className="sm:col-span-2">
                  <TextareaField
                    ref={voucherMessageRef}
                    label="Message on Voucher"
                    name="voucher_message"
                    placeholder="Write a personal message…"
                    value={form.voucher_message}
                    onChange={handleChange}
                    error={errors.voucher_message}
                    required
                  />
                </div>
              </div>
            </Section>

            <Section step={3} title="Payment Method" subtitle="Choose how you would like to pay" icon={<FiCreditCard size={18} />}>
              {settingsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-24 rounded-xl border-2 border-gray-200 bg-gray-100 animate-pulse" />
                  ))}
                </div>
              ) : !hasAnyPaymentMethod ? (
                <p className="text-sm text-red-500">
                  No payment methods are currently available. Please contact support.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {visiblePaymentOptions.map((option) => {
                    const isSelected = payment === option.id;
                    return (
                      <label
                        key={option.id}
                        className={`relative flex flex-col items-start gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 select-none ${isSelected
                          ? "border-blue-500 bg-blue-50 shadow-md"
                          : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                          }`}
                      >
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={option.id}
                          checked={isSelected}
                          onChange={() => {
                            setPayment(option.id);
                            setGooglePayToken("");
                            setGooglePayReady(false);
                            setApplePayToken("");
                            setApplePayReady(false);
                          }}
                          className="sr-only"
                        />
                        <div className="flex items-center justify-between w-full">
                          {option.icon}
                          <span
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${isSelected
                              ? "border-blue-500 bg-blue-500"
                              : "border-gray-300 bg-white"
                              }`}
                          >
                            {isSelected && <span className="w-2 h-2 rounded-full bg-white block" />}
                          </span>
                        </div>
                        <div>
                          <p className={`text-sm font-semibold leading-tight ${isSelected ? "text-blue-700" : "text-gray-800"}`}>
                            {option.label}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">{option.description}</p>
                        </div>
                      </label>
                    );
                  })}

                  {/* ── Google Pay card ── */}
                  {canShowGooglePay && (
                    <div
                      onClick={() => {
                        if (!canUseWallet) {
                          validateBeforeWallet();
                          return;
                        }
                        setPayment("google_pay");
                        setApplePayToken("");
                        setApplePayReady(false);
                      }}
                      className={`rounded-xl border-2 p-4 transition-all duration-200 ${payment === "google_pay" ? "border-blue-500 bg-blue-50 shadow-md" : "border-gray-200 bg-white"}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className={`text-sm font-semibold ${payment === "google_pay" ? "text-blue-700" : "text-gray-800"}`}>
                            Google Pay
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {walletSubmitting && payment === "google_pay" ? "Processing your order…" : "Pay with your Google account"}
                          </p>
                        </div>
                        {googlePayReady && payment === "google_pay" && !walletSubmitting && (
                          <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 border border-green-200 px-2 py-1 rounded-full">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                            Authenticated
                          </span>
                        )}
                      </div>

                      {/* ── Wallet gated: overlay blocks popup until form valid ── */}
                      <div className="relative">
                        <GooglePayment
                          amount={amountString}
                          stripeKey={stripeKey || ""}
                          currency="EUR"
                          countryCode="IE"
                          onSuccess={async (token) => {
                            setGooglePayToken(token);
                            setGooglePayReady(true);
                            setPayment("google_pay");
                            setWalletSubmitting(true);
                            try {
                              await submitVoucherOrder("google_pay", { googleToken: token });
                            } catch {
                              // error toast already shown inside submitVoucherOrder
                            } finally {
                              setWalletSubmitting(false);
                            }
                          }}
                          onError={() => {
                            toast.error("Google Pay failed. Try another method.");
                          }}
                          onCancel={() => {
                            setGooglePayToken("");
                            setGooglePayReady(false);
                            setPayment("stripe");
                          }}
                        />
                        {!canUseWallet && (
                          <div
                            className="absolute inset-0 z-10 cursor-pointer"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              validateBeforeWallet();
                            }}
                            role="button"
                            aria-label="Complete required fields to use Google Pay"
                          />
                        )}
                      </div>
                    </div>
                  )}

                  {/* ── Apple Pay card ── */}
                  {canShowApplePay && stripeKey && (
                    <div
                      onClick={() => {
                        if (!canUseWallet) {
                          validateBeforeWallet();
                          return;
                        }
                        setPayment("apple_pay");
                        setGooglePayToken("");
                        setGooglePayReady(false);
                      }}
                      className={`rounded-xl border-2 p-4 transition-all duration-200 ${payment === "apple_pay" ? "border-blue-500 bg-blue-50 shadow-md" : "border-gray-200 bg-white"}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className={`text-sm font-semibold ${payment === "apple_pay" ? "text-blue-700" : "text-gray-800"}`}>
                            Apple Pay
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {walletSubmitting && payment === "apple_pay" ? "Processing your order…" : "Pay with Touch ID / Face ID"}
                          </p>
                        </div>
                        {applePayReady && payment === "apple_pay" && !walletSubmitting && (
                          <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 border border-green-200 px-2 py-1 rounded-full">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                            Authenticated
                          </span>
                        )}
                      </div>

                      {/* ── Wallet gated: onBeforeConfirm blocks the sheet until form valid ── */}
                      <div className="relative">
                        <ApplePayment
                          amount={Math.round(productPrice * 100)}
                          stripeKey={stripeKey}
                          currency="eur"
                          label={resolvedVoucherName || "Gift Voucher"}
                          onBeforeConfirm={() => {
                            setPayment("apple_pay");
                            setGooglePayToken("");
                            setGooglePayReady(false);
                            return validateBeforeWallet();
                          }}
                          onConfirm={async () => {
                            setApplePayReady(true);
                            setWalletSubmitting(true);
                            try {
                              return await createApplePayIntentForVoucher();
                            } finally {
                              setWalletSubmitting(false);
                            }
                          }}
                          onError={() => {
                            toast.error("Apple Pay failed. Try another method.");
                          }}
                          onCancel={() => {
                            setApplePayReady(false);
                            setPayment("stripe");
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Section>
          </div>

          {/* ── RIGHT COLUMN – Order Summary ── */}
          <div className="lg:sticky lg:top-24 lg:self-start space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
              {/* Gift card visual */}
              <div className="p-5 pb-0">
                <div className="relative h-44 overflow-hidden rounded-xl bg-gradient-to-br from-[#1F3A8A] to-[#2563eb] shadow-lg">
                  {voucher?.thumbnail ? (
                    <img
                      src={voucher.thumbnail}
                      alt={resolvedVoucherName}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <FiGift size={56} className="text-white/30" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#1F3A8A]">
                    Gift Voucher
                  </span>
                  <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3 text-white">
                    <p className="line-clamp-2 text-base font-bold leading-tight">{resolvedVoucherName}</p>
                    <div className="shrink-0 text-right">
                      <p className="text-2xl font-black">€{amountString}</p>
                      {serviceValue > 0 && (
                        <p className="mt-1 inline-block rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-md">
                          Service Value €{serviceValue.toFixed(2)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-5">
                {siteNames.length > 0 && (
                  <div className="flex items-start gap-2 text-xs text-slate-500">
                    <FiTag size={14} className="mt-0.5 shrink-0 text-[#0A4DA2]" />
                    <span>
                      Redeemable at{" "}
                      <span className="font-semibold text-slate-700">
                        {siteNames.length === 1 ? siteNames[0] : `${siteNames.length} locations`}
                      </span>
                    </span>
                  </div>
                )}

                {voucherDescription && (
                  <p className="text-xs leading-relaxed text-slate-500 line-clamp-3">{voucherDescription}</p>
                )}

                {/* Message preview */}
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Your Message
                  </span>
                  <p className={`text-sm italic ${form.voucher_message ? "text-slate-700" : "text-slate-400"}`}>
                    {form.voucher_message ? `“${form.voucher_message}”` : "Your personal message will appear here…"}
                  </p>
                  {form.recipient_name && (
                    <p className="mt-2 text-xs font-semibold text-slate-500">To: {form.recipient_name}</p>
                  )}
                </div>

                {/* Totals */}
                <div className="space-y-1.5 border-t border-slate-100 pt-4 text-sm text-slate-500">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{priceFormatted}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (0%)</span>
                    <span>€0.00</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-base font-bold text-slate-900">Total</span>
                    <span className="text-2xl font-black text-[#0A4DA2]">€{amountString}</span>
                  </div>
                </div>

                {/* Terms */}
                <div
                  ref={termsRef}
                  className={`rounded-xl border-2 p-3 transition-colors ${accepted ? "border-blue-200 bg-blue-50/50" : "border-slate-200 bg-white"}`}
                >
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={accepted}
                      onChange={(e) => setAccepted(e.target.checked)}
                      className="sr-only"
                    />
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition ${accepted ? "border-blue-500 bg-blue-500" : "border-slate-300 bg-white"}`}
                    >
                      {accepted && (
                        <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>
                    <span className="text-xs leading-relaxed text-slate-600">
                      I have read and accept the{" "}
                      <Link
                        href="/terms-conditions"
                        target="_blank"
                        className="font-semibold text-blue-600 underline underline-offset-2 hover:text-blue-700"
                        onClick={(e) => e.stopPropagation()}
                      >
                        Terms &amp; Conditions
                      </Link>
                      <span className="text-red-500"> *</span>
                    </span>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isSubmitting || walletSubmitting || !hasAnyPaymentMethod}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 text-base font-bold text-white shadow-lg shadow-blue-900/20 transition-all hover:-translate-y-0.5 hover:shadow-xl disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting || walletSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Processing…
                    </>
                  ) : (
                    <>
                      <FiLock size={16} />
                      Pay €{amountString}
                      <FiChevronRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Trust row */}
            <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-slate-500">
              <div className="rounded-xl border border-slate-200 bg-white px-2 py-3">
                <FiLock className="mx-auto mb-1 text-[#0A4DA2]" size={16} />
                Secure payment
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-2 py-3">
                <FiShield className="mx-auto mb-1 text-[#0A4DA2]" size={16} />
                Protected data
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-2 py-3">
                <FiGift className="mx-auto mb-1 text-[#0A4DA2]" size={16} />
                Instant email
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// ── Loading skeleton shown during Suspense ─────────────────────────────────
function CheckoutSkeleton() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 rounded-2xl bg-white shadow-sm animate-pulse" />
            ))}
          </div>
          <div className="h-[520px] rounded-2xl bg-white shadow-sm animate-pulse" />
        </div>
      </div>
    </main>
  );
}

// ── Default export wrapped in Suspense ─────────────────────────────────────
export default function GiftVoucherCheckoutPage() {
  return (
    <Suspense fallback={<CheckoutSkeleton />}>
      <GiftVoucherCheckoutInner />
    </Suspense>
  );
}

/* ── Sub-components ───────────────────────────────────────────────────────── */

function Section({
  title,
  subtitle,
  step,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  step?: number;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0A4DA2]">
          {icon}
        </span>
        <div className="flex-1">
          <h2 className="text-base font-bold text-slate-900">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        {step && (
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Step {step}/3
          </span>
        )}
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  );
}

const inputClass = (error?: string) =>
  `w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 transition focus:outline-none focus:ring-4 ${error
    ? "border-red-400 focus:border-red-500 focus:ring-red-100"
    : "border-slate-300 hover:border-slate-400 focus:border-blue-500 focus:ring-blue-100"
  }`;

// ── forwardRef so parent can scrollIntoView + focus on wallet validation ──
const Field = React.forwardRef<
  HTMLInputElement,
  {
    label: string;
    name: string;
    placeholder: string;
    type: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    error?: string;
    required?: boolean;
    readOnly?: boolean;
  }
>(function Field(
  { label, name, placeholder, type, value, onChange, error, required, readOnly },
  ref
) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      <input
        id={name}
        ref={ref}
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
        className={`${inputClass(error)}${readOnly ? " !bg-slate-100 cursor-not-allowed" : ""}`}
      />
      {error && <p className="mt-1 text-xs font-medium text-red-500">{error}</p>}
    </div>
  );
});

const TextareaField = React.forwardRef<
  HTMLTextAreaElement,
  {
    label: string;
    name: string;
    placeholder: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
    error?: string;
    required?: boolean;
  }
>(function TextareaField(
  { label, name, placeholder, value, onChange, error, required },
  ref
) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      <textarea
        id={name}
        ref={ref}
        rows={4}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`${inputClass(error)} resize-none`}
      />
      {error && <p className="mt-1 text-xs font-medium text-red-500">{error}</p>}
    </div>
  );
});

// ── Irish phone input: flag + fixed +353 prefix (same as booking page) ────
const IrishPhoneField = React.forwardRef<
  HTMLInputElement,
  {
    value: string;
    onChange: (local: string) => void;
    onBlur?: () => void;
    error?: string;
  }
>(function IrishPhoneField({ value, onChange, onBlur, error }, ref) {
  return (
    <div>
      <label htmlFor="phone" className="mb-1.5 block text-sm font-semibold text-slate-700">
        Phone Number<span className="text-red-500"> *</span>
      </label>
      <div
        className={`flex overflow-hidden rounded-xl border bg-white transition focus-within:ring-4 ${error
          ? "border-red-400 focus-within:border-red-500 focus-within:ring-red-100"
          : "border-slate-300 hover:border-slate-400 focus-within:border-blue-500 focus-within:ring-blue-100"
          }`}
      >
        <div className="flex shrink-0 items-center gap-2 border-r border-slate-200 bg-slate-50 px-3">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40" className="h-5 w-7 shrink-0 overflow-hidden rounded-sm shadow-sm" aria-label="Ireland">
            <rect width="20" height="40" fill="#169B62" />
            <rect x="20" width="20" height="40" fill="#FFFFFF" />
            <rect x="40" width="20" height="40" fill="#FF883E" />
          </svg>
          <span className="select-none text-sm font-semibold text-slate-600">+353</span>
        </div>
        <input
          id="phone"
          ref={ref}
          type="tel"
          name="phone"
          inputMode="numeric"
          autoComplete="tel-national"
          value={value}
          onChange={(e) => onChange(normalizeIrishPhone(e.target.value))}
          onBlur={onBlur}
          placeholder="87 000 0000"
          className="w-full bg-transparent px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
        />
      </div>
      {error && <p className="mt-1 text-xs font-medium text-red-500">{error}</p>}
    </div>
  );
});
