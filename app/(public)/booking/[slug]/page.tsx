"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  MapPin,
  Calendar as CalendarIcon,
  Clock,
  User,
  Phone,
  Mail,
  Car,
  ChevronLeft,
  ChevronDown,
  Loader2,
  AlertCircle,
  CreditCard,
  ExternalLink,
  X,
} from "lucide-react";
import { Provider, useSelector } from "react-redux";
import { store } from "@/lib/redux/store";
import {
  useCreateValetOrderMutation,
  useCreateApplePayIntentMutation,
  SUBMIT_FROM,
  type SubmitFrom,
} from "@/lib/redux/api/ordersApi";
import { useGetSiteByDateQuery } from "@/lib/redux/api/siteDetailsApi";
import { useGetTimeSlotsQuery } from "@/lib/redux/api/timeSlotsApi";
import TimeSlotsDropdown from "@/components/shared/TimeSlotsDropdown";
import toast from "react-hot-toast";
import GooglePayment from "@/app/components/GooglePayButton";
import ApplePayment, { type ApplePayIntent } from "@/app/components/ApplePayment";
import { PAYMENT_OPTIONS, type PaymentMethod } from "@/app/components/paymentOptions";
import { isValidIrishPhone } from "@/lib/irishPhone";
import {
  normalizeApplePayIntent,
  applePayReturnUrl,
  applePayErrorMessage,
} from "@/lib/apple-pay";
import Link from "next/link";
import { useGetSiteProductQuery } from "@/lib/redux/api/siteProductApi ";
import type { RootState, AppDispatch } from "@/lib/redux/store";
import Calendar from "react-calendar";
import { SiteByDateResponse, SiteProduct } from "@/types/site.types";
import { useGetPublicSettingsQuery } from "@/lib/redux/api/settingsApi";
import {
  useLazyGetVoucherRedemptionQuery,
  type VoucherRedemption,
} from "@/lib/redux/api/vouchersApi";
import SiteMap, { getMapEmbedUrl, getMapLinkUrl } from "@/components/shared/SiteMap";
import PageDataLayer from "@/components/analytics/PageDataLayer";
import {
  money,
  serviceItem,
  stashCheckout,
  trackAddPaymentInfo,
  trackBeginCheckout,
  type CheckoutContext,
} from "@/lib/analytics/ecommerce";

// ─── Types ────────────────────────────────────────────────────────────────────

// "voucher" is booking-only: used when a redeemed voucher covers the full price.
type BookingPaymentMethod = PaymentMethod | "voucher";


interface FormData {
  name: string;
  email: string;
  phone: string;
  recipientName: string;
  recipientEmail: string;
  comments: string;
  carReg: string;
  returnDate: string;
}

interface CreateOrderResponse {
  data?: {
    payment?: {
      payment_url: string;
      status: string;
      redirect_url?: string;
    };
    order?: {
      id: string | number;
      payment_method?: string;
    };
  };
}

const inputCls =
  "w-full p-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition text-sm text-gray-800 placeholder:text-gray-400";

const iePhoneCls =
  "w-full p-3 border-2 border-l-0 border-gray-300 rounded-r-lg focus:border-blue-500 focus:outline-none transition text-sm text-gray-800 placeholder:text-gray-400";


// ─── Schedule Types ───────────────────────────────────────────────────────────

interface ScheduleDay {
  from: string | null;
  to: string | null;
}
interface ApiSchedule {
  monday?: ScheduleDay;
  tuesday?: ScheduleDay;
  wednesday?: ScheduleDay;
  thursday?: ScheduleDay;
  friday?: ScheduleDay;
  saturday?: ScheduleDay;
  sunday?: ScheduleDay;
}

const DAY_KEYS: { key: keyof ApiSchedule; label: string }[] = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

function formatScheduleTime(time: string | null): string {
  if (!time) return "—";
  const [hStr, mStr] = time.split(":");
  let h = parseInt(hStr, 10);
  const m = mStr ?? "00";
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${m} ${ampm}`;
}

function getScheduleForDate(schedule: ApiSchedule, date: Date | null): ScheduleDay | null {
  if (!date) return null;
  const dayName = date
    .toLocaleDateString("en-US", { weekday: "long" })
    .toLowerCase() as keyof ApiSchedule;
  return schedule[dayName] ?? null;
}

function normalizeTime(t: string | null): string {
  if (!t) return "";
  return t.slice(0, 5);
}

// ─── Inner content ────────────────────────────────────────────────────────────

function BookingContent({ slug }: { slug: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user: rawUser, isAuthenticated } = useSelector(
    (s: RootState) => s.customerAuth,
  );

  const isVoucher = slug === "voucher";

  // ── Query params ──────────────────────────────────────────────────────────
  const siteId = searchParams.get("siteId");
  const siteName = searchParams.get("siteName");

  const productId = searchParams.get("productId");
  const dateParam = searchParams.get("date");
  const timeParam = searchParams.get("time");
  const voucherMessage = searchParams.get("message");
  const productName = searchParams.get("productName") ?? "";
  const productPrice = parseFloat(searchParams.get("productPrice") ?? "0");
  const productDuration = searchParams.get("productDuration") ?? "";
  const productDescription = searchParams.get("productDescription") ?? "";
  const productImage = searchParams.get("productImage") ?? "";

  // ── Editable Date & Time (declared early for RTK Query) ─────────────────
  const [selectedDate, setSelectedDate] = useState<Date | null>(
    dateParam ? new Date(dateParam) : null
  );
  const [selectedTime, setSelectedTime] = useState<string>(timeParam ?? "");
  const [showCalendar, setShowCalendar] = useState(false);
  const [showReturnCalendar, setShowReturnCalendar] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);
  const returnCalendarRef = useRef<HTMLDivElement>(null);

  // ref 
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const timeFieldRef = useRef<HTMLDivElement>(null);
  const carRegRef = useRef<HTMLInputElement>(null);
  const recipientNameRef = useRef<HTMLInputElement>(null);
  const recipientEmailRef = useRef<HTMLInputElement>(null);
  const termsRef = useRef<HTMLDivElement>(null);

  const formatDateISO = (d: Date): string => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  // ── RTK Query ─────────────────────────────────────────────────────────────
  // use public query
  const { data: settingsData, isLoading: settingsLoading } = useGetPublicSettingsQuery(undefined);

  // No date picked yet — site details (price, Stripe key, schedule) still load for today.
  const siteQueryDate = selectedDate ? formatDateISO(selectedDate) : (dateParam || formatDateISO(new Date()));

  const siteQuery = useGetSiteByDateQuery(
    { siteId: siteId!, entryDate: siteQueryDate },
    { skip: !siteId || isVoucher }
  );
  const { data: siteData } = siteQuery as SiteByDateResponse;

  // Time slots only make sense for a date the customer actually picked.
  const { data: timeSlotsData, isLoading: timeSlotsLoading, isFetching: timeSlotsFetching } =
    useGetTimeSlotsQuery(
      { siteId: siteId!, entryDate: selectedDate ? formatDateISO(selectedDate) : "" },
      { skip: !siteId || isVoucher || !selectedDate }
    );

  const timeSlots: string[] = timeSlotsData?.data?.time_slots ?? [];

  const site = siteData?.data?.site;

  // site_products lives at data.site_products, not data.site.site_products
  const siteProduct = React.useMemo((): SiteProduct | null => {
    const products = siteData?.data?.site_products;
    if (!products) return null;
    return (
      products.find(
        (p) =>
          String(p.site_product_id) === productId ||
          String(p.id) === productId ||
          (productName && p.name === productName),
      ) ?? null
    );
  }, [siteData, productId, productName]);

  // Use the resolved site_product ID for order submission (handles PriceTable
  // which passes ValetProduct.id that differs from site_product.id)

  // ── Google Map (shared SiteMap, driven only by the admin-entered map_url) ──
  const mapsLinkUrl = getMapLinkUrl(site?.map_url, site?.address);
  const venueName = siteName || site?.navigation_title || site?.name || "";

  // ── is_dublin flag ────────────────────────────────────────────────────────
  const isDublin = !isVoucher && site?.is_dublin === 1;

  const { data: productData, isLoading, error } = useGetSiteProductQuery(
    Number(productId),
    { skip: !productId }
  );


  const resolvedSiteProductId = productData?.data?.id ?? siteProduct?.site_product_id ?? siteProduct?.id ?? parseInt(productId ?? "0");

  // Fill missing URL params from siteProduct data (PriceTable sends empty strings).
  // Price keeps the URL param (the price the user actually saw and clicked
  // "Book Now" on, e.g. from the Price Table) as authoritative, falling back
  // to the fetched siteProduct price only when the URL didn't carry one.
  const resolvedProductName = productName || (siteProduct?.name ?? "");
  const resolvedProductPrice = productPrice || (siteProduct?.price ?? 0);
  const resolvedProductDuration = productDuration || (siteProduct?.duration?.toString() ?? "");
  const resolvedProductDescription = productDescription || (siteProduct?.product?.description ?? "");
  const resolvedProductImage = productImage || (siteProduct?.product?.image ?? "");

  const hasDiscount = !!(siteProduct && siteProduct.discount > 0);

  const displayPrice = hasDiscount
    ? siteProduct.discount_price
    : resolvedProductPrice;

  const originalPrice = hasDiscount ? siteProduct.price : null;

  const stripeKey =
    productData?.data?.site?.stripe_public_key ??
    siteProduct?.site?.stripe_public_key ??
    site?.stripe_public_key ??
    null;


  // ── RTK Mutation ──────────────────────────────────────────────────────────
  const [createValetOrder, { isLoading: submitting }] =
    useCreateValetOrderMutation();
  const [createApplePayIntent] = useCreateApplePayIntentMutation();

  const [googlePayToken, setGooglePayToken] = useState<string>("");
  const [googlePayReady, setGooglePayReady] = useState(false);
  const [applePayToken, setApplePayToken] = useState<string>("");
  const [applePayReady, setApplePayReady] = useState(false);
  const [walletSubmitting, setWalletSubmitting] = useState(false);

  // ── Form state ────────────────────────────────────────────────────────────
  const [paymentMethod, setPaymentMethod] = useState<BookingPaymentMethod>("stripe");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsError, setTermsError] = useState(false);

  // ── Voucher redemption ────────────────────────────────────────────────────
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<VoucherRedemption | null>(null);
  const [fetchVoucherRedemption, { isFetching: redeemingVoucher }] =
    useLazyGetVoucherRedemptionQuery();

  const handleRedeemVoucher = async () => {
    const code = voucherCode.trim();
    if (!code) {
      toast.error("Please enter a voucher code.");
      return;
    }
    try {
      const res = await fetchVoucherRedemption(code).unwrap();
      if (!res?.status || !res.data) {
        toast.error(res?.message || "Invalid voucher code.");
        return;
      }
      if (res.data.status !== "active") {
        toast.error(res.message || `This voucher is ${res.data.status}.`);
        return;
      }
      setAppliedVoucher(res.data);
      toast.success(res.message || "Voucher applied.");
    } catch (err: unknown) {
      const errObj = err as {
        data?: { message?: string; errors?: Record<string, string[]> };
      };
      const validationMsg = errObj?.data?.errors
        ? Object.values(errObj.data.errors).flat().join(", ")
        : null;
      toast.error(errObj?.data?.message || validationMsg || "Invalid voucher code.");
    }
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setVoucherCode("");
  };

  const [form, setForm] = useState<FormData>({
    name: rawUser?.name || "",
    email: rawUser?.email || "",
    phone: rawUser?.phone || "",
    recipientName: "",
    recipientEmail: "",
    comments: "",
    carReg: "",
    returnDate: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // ── Schedule helpers ────────────────────────────────────────────────────────
  const siteSchedule: ApiSchedule = site?.schedule ?? {};
  const daySchedule = getScheduleForDate(siteSchedule, selectedDate ?? new Date());
  const timeMin = normalizeTime(daySchedule?.from ?? null);
  const timeMax = normalizeTime(daySchedule?.to ?? null);
  const isDayClosed = !timeMin || !timeMax;

  const closedDates: string[] = site?.closed_dates ?? [];

  const handleDateChange = (value: Date) => {
    setSelectedDate(value);
    setSelectedTime("");
    setShowCalendar(false);
  };

  const tileDisabled = ({ date }: { date: Date }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) return true;
    return closedDates.includes(formatDateISO(date));
  };

  // Reset time when user manually changes date (skip initial mount)
  const isInitialDateMount = useRef(true);
  useEffect(() => {
    if (isInitialDateMount.current) {
      isInitialDateMount.current = false;
      return;
    }
    setSelectedTime("");
  }, [selectedDate]);

  // Sync time from URL params (handles client-side navigation where params may arrive late)
  useEffect(() => {
    if (timeParam) {
      setSelectedTime(timeParam);
    }
  }, [timeParam]);

  // Close calendar on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node))
        setShowCalendar(false);
      if (returnCalendarRef.current && !returnCalendarRef.current.contains(e.target as Node))
        setShowReturnCalendar(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const formatDate = (d: string) =>
    d
      ? new Date(d).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
      : "";

  const minReturnDate = new Date().toISOString().split("T")[0];


  const buildOrderPayload = (
    method: BookingPaymentMethod,
    tokens?: { googleToken?: string; appleToken?: string },
    source: SubmitFrom = SUBMIT_FROM
  ) => {
    const gToken = tokens?.googleToken ?? googlePayToken;
    const aToken = tokens?.appleToken ?? applePayToken;

    return {
      name: form.name,
      email: form.email,
      entry_date: formatDateISO(selectedDate as Date),
      entry_time: selectedTime,
      site_product: resolvedSiteProductId,
      payment_method: method,
      submit_from: source,
      ...(form.phone && { phone: `+353${form.phone}` }),
      ...(isDublin && form.carReg && { registration: form.carReg }),
      ...(isDublin && form.returnDate && { return_date: form.returnDate }),
      ...(isVoucher && form.recipientName && { recipient_name: form.recipientName }),
      ...(isVoucher && form.recipientEmail && { recipient_email: form.recipientEmail }),
      ...(isVoucher && voucherMessage && { voucher_message: voucherMessage }),
      ...(!isVoucher && form.comments && { order_comments: form.comments }),
      ...(isVoucher && form.comments && { order_comments: form.comments }),
      ...(method === "google_pay" && gToken && { google_pay_token: gToken }),
      ...(method === "apple_pay" && aToken && { apple_pay_token: aToken }),
      ...(appliedVoucher && { voucher_code: appliedVoucher.unique_code }),
    };
  };

  const submitOrder = async (
    method: BookingPaymentMethod,
    tokens?: { googleToken?: string; appleToken?: string }
  ): Promise<void> => {
    if (!acceptedTerms) {
      setTermsError(true);
      toast.error("You must accept the Terms & Conditions to continue.");
      throw new Error("Terms not accepted");
    }
    if (!form.phone.trim() || !isValidIrishPhone(form.phone)) {
      toast.error("Please enter a valid Irish phone number.");
      throw new Error("Invalid phone");
    }
    if (isDublin && !form.carReg.trim()) {
      toast.error("Car Registration Number is required.");
      throw new Error("Car reg required");
    }
    if (isDublin && !form.returnDate) {
      toast.error("Return Date is required.");
      throw new Error("Return date required");
    }
    if (!selectedDate) {
      toast.error("Please select a date.");
      throw new Error("Date required");
    }
    if (!selectedTime) {
      toast.error("Please select a time.");
      throw new Error("Time required");
    }
    setTermsError(false);
    if (!productId) throw new Error("No product id");
    if (!resolvedSiteProductId || isNaN(resolvedSiteProductId)) {
      toast.error("Service could not be identified. Please go back and reselect your service.");
      throw new Error("Invalid site product id");
    }

    const paymentItems = checkoutItem ? [checkoutItem] : [];
    if (paymentItems.length) {
      trackAddPaymentInfo(paymentItems, method, analyticsContext, payableTotal);
    }

    try {
      const response = await createValetOrder(
        buildOrderPayload(method, tokens)
      ).unwrap();

      // Lets /payment/success build the purchase with real item ids after the payment round-trip.
      stashCheckout(response.data?.order?.id, {
        value: payableTotal,
        items: paymentItems,
        payment_type: method,
        context: analyticsContext,
      });

      const paymentUrl =
        response.data?.payment?.payment_url ||
        response.data?.payment?.redirect_url;

      if (method === "google_pay" || response.data?.order?.payment_method === "google_pay") {
        const isPaid = response.data?.payment?.status === "paid";
        const orderId = response.data?.order?.id;
        if (isPaid) {
          router.push(`/payment/success?order_id=${orderId}`);
        } else {
          router.push(`/payment/failed?order_id=${orderId}`);
          throw new Error("Payment was not confirmed.");
        }
      } else if (method === "apple_pay" || response.data?.order?.payment_method === "apple_pay") {
        const isPaid = response.data?.payment?.status === "paid";
        const orderId = response.data?.order?.id;
        if (isPaid) {
          router.push(`/payment/success?order_id=${orderId}`);
        } else {
          router.push(`/payment/failed?order_id=${orderId}`);
          throw new Error("Payment was not confirmed.");
        }
      } else if (paymentUrl) {
        window.location.assign(paymentUrl);
      } else {
        router.push(`/booking/status?orderId=${response.data?.order?.id}`);
      }
    } catch (err: unknown) {
      console.error("Booking submission error:", err);
      const errObj = err as {
        status?: number | string;
        data?: { message?: string; errors?: Record<string, string[]> };
        message?: string;
        error?: string;
      };
      const validationMsg = errObj?.data?.errors
        ? Object.values(errObj.data.errors).flat().join(", ")
        : null;
      const msg =
        errObj?.data?.message ||
        validationMsg ||
        errObj?.message ||
        errObj?.error ||
        "Booking failed. Please check your information and try again.";
      toast.error(msg);
      throw err; // ⚠️ এই rethrow টা must — এটা ছাড়া ApplePayment "fail" state দেখাতে পারবে না
    }
  };

  // ── Submit ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentMethod === "voucher") {
      try {
        await submitOrder("voucher");
      } catch {
        // error toast already shown in submitOrder
      }
      return;
    }
    if (paymentMethod === "google_pay" && !googlePayToken) {
      toast.error("Please complete Google Pay authentication first.");
      return;
    }
    if (paymentMethod === "apple_pay") {
      toast.error("Use the Apple Pay button above to complete your payment.");
      return;
    }
    try {
      await submitOrder(paymentMethod);
    } catch {
      // error toast already shown in submitOrder
    }
  };

  // ── Wallet validation ────────────────────────────────────────────────────
  const canUseWallet =
    !!form.name.trim() &&
    !!form.email.trim() &&
    !!form.phone.trim() &&
    acceptedTerms &&
    (isVoucher || (!!selectedDate && !!selectedTime)) &&
    (!isDublin || (!!form.carReg.trim() && !!form.returnDate)) &&
    (!isVoucher || (!!form.recipientName.trim() && !!form.recipientEmail.trim()));

  /**
   * The Apple Pay button mounts from the amount alone, so it is on screen the
   * moment an Apple device opens the page. The PaymentIntent needs the whole
   * order payload, which only exists once the form is filled — so it is created
   * here, inside the open wallet sheet, and confirmed against straight away.
   */
  const createApplePayIntentForOrder = async (): Promise<ApplePayIntent | null> => {
    if (!selectedDate || !selectedTime || !resolvedSiteProductId || isNaN(resolvedSiteProductId)) {
      toast.error("Service could not be identified. Please go back and reselect your service.");
      return null;
    }

    const paymentItems = checkoutItem ? [checkoutItem] : [];
    if (paymentItems.length) {
      trackAddPaymentInfo(paymentItems, "apple_pay", analyticsContext, payableTotal);
    }

    try {
      const response = await createApplePayIntent(
        buildOrderPayload("apple_pay")
      ).unwrap();

      const intent = normalizeApplePayIntent(response);
      if (!intent) {
        toast.error("Apple Pay is not available for this order right now.");
        return null;
      }

      // Apple Pay returns to /payment/success?payment_intent=… (no order id).
      stashCheckout(intent.payment_intent_id, {
        value: payableTotal,
        items: paymentItems,
        payment_type: "apple_pay",
        context: analyticsContext,
      });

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

  const scrollToField = (ref: React.RefObject<HTMLElement | null>) => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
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
    if (!isVoucher && !selectedDate) {
      toast.error("Please select a date.");
      scrollToField(calendarRef);
      return false;
    }
    if (!isVoucher && !selectedTime) {
      toast.error("Please select a time.");
      scrollToField(timeFieldRef);
      return false;
    }
    if (isDublin && !form.carReg.trim()) {
      toast.error("Car Registration Number is required.");
      scrollToField(carRegRef);
      carRegRef.current?.focus();
      return false;
    }
    if (isDublin && !form.returnDate) {
      toast.error("Return Date is required.");
      scrollToField(returnCalendarRef);
      return false;
    }
    if (isVoucher && !form.recipientName.trim()) {
      toast.error("Recipient name is required.");
      scrollToField(recipientNameRef);
      recipientNameRef.current?.focus();
      return false;
    }
    if (isVoucher && !form.recipientEmail.trim()) {
      toast.error("Recipient email is required.");
      scrollToField(recipientEmailRef);
      recipientEmailRef.current?.focus();
      return false;
    }
    if (!acceptedTerms) {
      setTermsError(true);
      toast.error("You must accept the Terms & Conditions to continue.");
      scrollToField(termsRef);
      return false;
    }
    return true;
  };

  // check true false payment method
  const paymentMethodsConfig = settingsData?.data?.payment_methods;

  useEffect(() => {
    if (!paymentMethodsConfig || paymentMethod === "voucher") return;
    const isCurrentValid = paymentMethodsConfig[paymentMethod];
    if (!isCurrentValid) {
      const firstAvailable = PAYMENT_OPTIONS.find((o) => paymentMethodsConfig[o.id]);
      if (firstAvailable) setPaymentMethod(firstAvailable.id);
    }
  }, [paymentMethodsConfig, paymentMethod]);

  const visiblePaymentOptions = React.useMemo(() => {
    if (!paymentMethodsConfig) return [];
    return PAYMENT_OPTIONS.filter((option) => paymentMethodsConfig[option.id] === true);
  }, [paymentMethodsConfig]);
  

  // ── Voucher deduction (worked in cents to avoid float drift) ─────────────
  const toCents = (n: number) => Math.round((Number(n) || 0) * 100);
  const priceCents = toCents(displayPrice);
  const voucherBalanceCents = appliedVoucher ? toCents(Number(appliedVoucher.remaining_balance)) : 0;
  const voucherUsedCents = Math.min(voucherBalanceCents, priceCents);

  const voucherBalance = voucherBalanceCents / 100;
  const voucherUsed = voucherUsedCents / 100;
  const voucherRemainingAfter = (voucherBalanceCents - voucherUsedCents) / 100;
  const payableTotal = (priceCents - voucherUsedCents) / 100;

  // Voucher pays for the whole booking — no payment step.
  const voucherCoversTotal = !!appliedVoucher && payableTotal <= 0;

  // Select "Pay with Voucher" when the voucher covers everything; fall back when it no longer does.
  useEffect(() => {
    if (voucherCoversTotal) {
      setPaymentMethod("voucher");
      setGooglePayToken("");
      setGooglePayReady(false);
      setApplePayToken("");
      setApplePayReady(false);
    } else {
      setPaymentMethod((prev) => {
        if (prev !== "voucher") return prev;
        const firstAvailable = PAYMENT_OPTIONS.find((o) => paymentMethodsConfig?.[o.id]);
        return firstAvailable?.id ?? "stripe";
      });
    }
  }, [voucherCoversTotal, paymentMethodsConfig]);

  const canShowGooglePay = !!paymentMethodsConfig?.google_pay && !!stripeKey && payableTotal > 0;
  const canShowApplePay = !!paymentMethodsConfig?.apple_pay && !!stripeKey && payableTotal > 0;
  const hasAnyPaymentMethod =
    visiblePaymentOptions.length > 0 || canShowGooglePay || canShowApplePay;

  // ── Analytics: checkout item + begin_checkout ───────────────────────────
  const checkoutType = isVoucher ? "voucher_booking" : "booking";
  const analyticsContext: CheckoutContext = {
    checkout_type: checkoutType,
    site_id: siteId ?? undefined,
    site_name: venueName || undefined,
  };
  const masterProduct = siteProduct?.product ?? productData?.data?.product;
  const checkoutItem = React.useMemo(
    () =>
      resolvedProductName
        ? serviceItem({
            productId: masterProduct?.id ?? productId,
            name: resolvedProductName,
            category: masterProduct?.category,
            variantType: siteProduct?.type ?? productData?.data?.type,
            siteId,
            price: displayPrice,
            discount: originalPrice !== null ? originalPrice - displayPrice : null,
          })
        : null,
    [resolvedProductName, masterProduct, productId, siteProduct, productData, siteId, displayPrice, originalPrice]
  );
  // Price is final once the site catalogue (discounts) has loaded.
  const pricingSettled = isVoucher ? !isLoading : !!siteData || siteQuery.isError;
  const beginCheckoutSent = useRef(false);
  useEffect(() => {
    if (beginCheckoutSent.current || !checkoutItem || !pricingSettled) return;
    beginCheckoutSent.current = true;
    trackBeginCheckout([checkoutItem], analyticsContext, money(displayPrice));
  }, [checkoutItem, pricingSettled]); // eslint-disable-line react-hooks/exhaustive-deps

  const analytics = (
    <PageDataLayer
      ready={isVoucher || !siteId || !siteQuery.isLoading}
      page_type="checkout"
      page_template="app"
      content_type={checkoutType}
      breadcrumb={["Home", "Booking", resolvedProductName || "Checkout"]}
      site={
        site
          ? { site_id: String(site.id), site_name: site.name, site_slug: site.slug }
          : undefined
      }
    />
  );

  // ── Guard ─────────────────────────────────────────────────────────────────
  if (!productId || (!isVoucher && !siteId)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-red-50 to-indigo-100 p-4">
        {analytics}
        <div className="text-center bg-white p-10 rounded-2xl shadow-xl max-w-md w-full">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Invalid Session
          </h2>
          <p className="text-gray-500 mb-6 text-sm">
            Details for this booking could not be retrieved. Please go back and
            try again.
          </p>
          <button
            onClick={() => router.push("/")}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold transition"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }


  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-linear-to-br from-red-50 to-indigo-100 py-12 px-4">
      {analytics}
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1 text-gray-500 hover:text-red-600 mb-6 transition font-semibold text-sm"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>

        <div className="bg-white rounded-2xl shadow-xl mt-4 overflow-hidden">

          {/* ── Selected Venue with Google Map ──────────────────────────── */}
          {!isVoucher && venueName && (
            <div className="border-b border-gray-200">
              <div className="px-8 pt-8 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-lg font-semibold text-gray-700">
                  <MapPin className="text-primary" size={22} />
                  Selected Venue
                </div>
                {mapsLinkUrl && (
                  <Link
                    href={mapsLinkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium transition"
                  >
                    Open in Maps <ExternalLink size={13} />
                  </Link>
                )}
              </div>

              <div className="px-8 mb-4">
                <div className="inline-flex items-center gap-2 bg-red-50 border border-red-100 text-red-700 text-sm font-semibold px-4 py-2 rounded-full">
                  {venueName}
                </div>
              </div>

              {site ? (
                getMapEmbedUrl(site.map_url) && (
                  <div className="px-8 pb-8">
                    <SiteMap mapUrl={site.map_url} title={venueName} />
                  </div>
                )
              ) : (
                <div className="px-8 pb-8">
                  <div className="w-full h-72 md:h-80 rounded-2xl bg-gray-100 animate-pulse flex items-center justify-center">
                    <MapPin className="text-gray-300 w-8 h-8" />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Selected Service / Voucher card + Contact Info ───────────── */}
          <div className="flex flex-col md:flex-row gap-0 border-b border-gray-200">

            {/* Left: Selected Service card */}
            <div className="p-8 md:border-r border-gray-200">
              <h2 className="text-lg font-semibold text-gray-700 mb-4">
                {isVoucher ? "Selected Voucher" : "Selected Service"}
              </h2>

              <div className="max-w-xs rounded-xl border-2 border-blue-500 shadow-lg overflow-hidden">
                {resolvedProductImage ? (
                  <img
                    src={resolvedProductImage}
                    alt={resolvedProductName}
                    className="w-full h-44 object-cover"
                  />
                ) : (
                  <div className="bg-gradient-to-br from-blue-900 to-blue-700 flex items-center justify-center">
                    <img
                      src="https://alpha.crystalvalet.ie/storage/media/1PNj8D8u0UmEZzg85vH6DhqjK8H9FVGvkKKE5dZF.jpg"
                      alt="https://alpha.crystalvalet.ie/storage/media/1PNj8D8u0UmEZzg85vH6DhqjK8H9FVGvkKKE5dZF.jpg"
                    />
                  </div>
                )}

                <div className="p-4 bg-white">
                  <div className="flex items-center justify-between mb-2">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                      Selected
                    </span>

                    {hasDiscount && (
                      <span className="inline-flex items-center text-[11px] font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
                        {siteProduct.applied_discount
                          ? siteProduct.applied_discount
                          : "Discount"}
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-gray-900 text-base mb-1 leading-tight">
                    {resolvedProductName}
                  </h3>

                  {resolvedProductDescription && (
                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-2 mb-3">
                      {resolvedProductDescription}
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div className="flex items-baseline gap-2">
                      {hasDiscount && originalPrice !== null && (
                        <span className="text-sm font-medium text-red-400 line-through">
                          €{originalPrice.toFixed(2)}
                        </span>
                      )}
                      <span className="text-2xl font-black mb-4 text-center text-primary">
                        €{displayPrice.toFixed(2)}
                      </span>
                    </div>
                    {resolvedProductDuration && (
                      <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
                        {resolvedProductDuration} min
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Contact Information from API */}
            {!isVoucher && (
              <div className="p-8 flex-1">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">
                  Contact Information
                </h2>

                {site ? (
                  <div className="space-y-4">
                    {site.address && (
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center shrink-0 mt-0.5">
                          <MapPin size={16} className="text-primary" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Address</p>
                          <p className="text-sm font-medium text-gray-800">{site.address}</p>
                        </div>
                      </div>
                    )}

                    {site.contact_phone && (
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center shrink-0 mt-0.5">
                          <Phone size={16} className="text-green-600" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Phone</p>
                          <Link href={`tel:${site.contact_phone}`} className="text-sm font-medium text-gray-800 hover:text-blue-600 transition">
                            {site.contact_phone}
                          </Link>
                        </div>
                      </div>
                    )}

                    {site.contact_email && (
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                          <Mail size={16} className="text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Email</p>
                          <Link href={`mailto:${site.contact_email}`} className="text-sm font-medium text-gray-800 hover:text-blue-600 transition">
                            {site.contact_email}
                          </Link>
                        </div>
                      </div>
                    )}

                    {site.schedule && (
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center shrink-0 mt-0.5">
                          <Clock size={16} className="text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Opening Hours</p>
                          <div className="space-y-1">
                            {Object.entries(site.schedule).map(
                              // eslint-disable-next-line @typescript-eslint/no-explicit-any
                              ([day, hours]: [string, any]) => (
                                <div key={day} className="flex items-center gap-3 text-sm">
                                  <span className="w-20 capitalize font-medium text-gray-600">{day}</span>
                                  {hours.from && hours.to ? (
                                    <span className="text-gray-800 font-semibold">
                                      {hours.from.slice(0, 5)} – {hours.to.slice(0, 5)}
                                    </span>
                                  ) : (
                                    <span className="text-red-500 font-semibold">Closed</span>
                                  )}
                                </div>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4 animate-pulse">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gray-100 shrink-0" />
                        <div className="flex-1 space-y-1.5 pt-1">
                          <div className="h-2.5 bg-gray-100 rounded w-16" />
                          <div className="h-3.5 bg-gray-200 rounded w-40" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ── Form ─────────────────────────────────────────────────────── */}
          <form onSubmit={handleSubmit} className="p-8">
            <h2 className="text-lg font-semibold text-gray-700 mb-6">
              {isVoucher ? "Your Details" : "Booking Details"}
            </h2>

            {/* Date & Time (valet only) */}
            {!isVoucher && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div ref={calendarRef} className="relative">
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <CalendarIcon className="mr-2 text-primary" size={18} /> Date
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowCalendar(!showCalendar)}
                    className="w-full flex items-center gap-3 rounded-lg border-2 border-gray-300 px-4 py-3 bg-white transition-all text-left focus:outline-none focus:border-blue-500 hover:border-blue-400 cursor-pointer"
                  >
                    <CalendarIcon className="w-4 h-4 text-gray-500 shrink-0" />
                    <span
                      className={selectedDate ? "text-gray-900 font-medium" : "text-gray-500 font-medium"}
                      style={{ fontSize: "15px" }}
                    >
                      {selectedDate
                        ? selectedDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
                        : "Select Date"}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 ml-auto shrink-0 transition-transform duration-200 ${showCalendar ? "rotate-180" : ""}`}
                    />
                  </button>

                  {showCalendar && (
                    <div className="absolute z-50 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 p-5 w-full md:w-[340px]" style={{ animation: "bookingCalIn 0.18s cubic-bezier(0.34,1.45,0.64,1)" }}>
                      <style>{`
                        @keyframes bookingCalIn {
                          from { opacity: 0; transform: translateY(-6px) scale(0.97); }
                          to   { opacity: 1; transform: translateY(0) scale(1); }
                        }
                        .booking-page-calendar .react-calendar { width: 100%; }
                        .booking-page-calendar .react-calendar__tile:disabled { color: #303030; text-decoration: line-through; opacity: 0.4; }
                      `}</style>
                      <div className="booking-page-calendar">
                        <Calendar
                          value={selectedDate}
                          onChange={(value) => handleDateChange(value as Date)}
                          tileDisabled={tileDisabled}
                          minDetail="month"
                          next2Label={null}
                          prev2Label={null}
                          locale="en-US"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div ref={timeFieldRef}>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Clock className="mr-2 text-primary" size={18} /> Time
                  </label>
                  <TimeSlotsDropdown
                    value={selectedTime}
                    onChange={setSelectedTime}
                    disabled={!siteId || !selectedDate || isDayClosed || timeSlotsFetching}
                    isLoading={timeSlotsLoading || timeSlotsFetching}
                    slots={timeSlots}
                    emptyText={isDayClosed ? "Closed on this day" : undefined}
                    variant="box"
                  />
                </div>
              </div>
            )}

            {/* Personal details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <User className="mr-2 text-primary" size={18} />
                  Full Name <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  ref={nameRef}
                  type="text"
                  name="name"
                  required
                  value={form.name}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Mail className="mr-2 text-primary" size={18} />
                  Email Address <span className="text-red-500 ml-1">*</span>
                </label>
                <input
                  ref={emailRef}
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className={inputCls}
                />
              </div>

              <div>
                <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                  <Phone className="mr-2 text-primary" size={18} />
                  Phone Number <span className="text-red-500 ml-1">*</span>
                </label>
                <div className="relative flex">
                  <div className="flex items-center gap-2 bg-gray-50 border-2 border-gray-300 border-r-0 rounded-l-lg px-3 shrink-0 focus-within:border-blue-500 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40" className="w-7 h-5 rounded-sm shadow-sm overflow-hidden shrink-0">
                      <rect width="20" height="40" fill="#169B62" />
                      <rect x="20" width="20" height="40" fill="#FFFFFF" />
                      <rect x="40" width="20" height="40" fill="#FF883E" />
                    </svg>
                    <span className="text-sm font-semibold text-gray-600 select-none border-l border-gray-300 pl-2">+353</span>
                  </div>
                  <input
                    ref={phoneRef}
                    type="tel"
                    name="phone"
                    value={form.phone}
                    required
                    onChange={(e) => {
                      const raw = e.target.value;
                      const digits = raw.replace(/\D/g, "");
                      let local = digits;
                      if (local.startsWith("353")) local = local.slice(3);
                      if (local.startsWith("0")) local = local.slice(1);
                      if (local.length > 9) local = local.slice(0, 9);
                      setForm((prev) => ({ ...prev, phone: local }));
                    }}
                    onBlur={() => {
                      if (form.phone && !isValidIrishPhone(form.phone)) {
                        toast.error("Please enter a valid Irish phone number.");
                      }
                    }}
                    placeholder="87 000 0000"
                    className={iePhoneCls}
                    maxLength={12}
                  />
                </div>
              </div>

              {isVoucher && (
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <User className="mr-2 text-primary" size={18} />
                    Recipient Name <span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    ref={recipientNameRef}
                    type="text"
                    name="recipientName"
                    required
                    value={form.recipientName}
                    onChange={handleChange}
                    placeholder="Recipient's full name"
                    className={inputCls}
                  />
                </div>
              )}

              {isVoucher && (
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Mail className="mr-2 text-primary" size={18} />
                    Recipient Email <span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    ref={recipientEmailRef}
                    type="email"
                    name="recipientEmail"
                    required
                    value={form.recipientEmail}
                    onChange={handleChange}
                    placeholder="recipient@example.com"
                    className={inputCls}
                  />
                </div>
              )}
            </div>

            {/* ── Dublin-only: Car Reg + Return Date ───────────────────── */}
            {isDublin && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <Car className="mr-2 text-primary" size={18} />
                    Car Registration No <span className="text-red-500 ml-1">*</span>
                  </label>
                  <input
                    ref={carRegRef}
                    type="text"
                    name="carReg"
                    value={form.carReg}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        carReg: e.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="e.g. 231-D-12345"
                    className={`${inputCls} uppercase tracking-widest`}
                    required
                  />
                </div>

                <div ref={returnCalendarRef} className="relative">
                  <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                    <CalendarIcon className="mr-2 text-primary" size={18} />
                    Return Date <span className="text-red-500 ml-1">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowReturnCalendar(!showReturnCalendar)}
                    className="w-full flex items-center gap-3 rounded-lg border-2 border-gray-300 px-4 py-3 bg-white transition-all text-left focus:outline-none focus:border-blue-500 hover:border-blue-400 cursor-pointer"
                  >
                    <CalendarIcon className="w-4 h-4 text-gray-500 shrink-0" />
                    <span
                      className={form.returnDate ? "text-gray-900 font-medium" : "text-gray-500 font-medium"}
                      style={{ fontSize: "15px" }}
                    >
                      {form.returnDate
                        ? new Date(form.returnDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
                        : "Select Return Date"}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 ml-auto shrink-0 transition-transform duration-200 ${showReturnCalendar ? "rotate-180" : ""}`}
                    />
                  </button>

                  {showReturnCalendar && (
                    <div className="absolute z-50 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 p-5 w-full md:w-[340px]" style={{ animation: "bookingCalIn 0.18s cubic-bezier(0.34,1.45,0.64,1)" }}>
                      <style>{`
                        .return-cal .react-calendar { width: 100%; }
                        .return-cal .react-calendar__tile:disabled { color: #303030; text-decoration: line-through; opacity: 0.4; }
                      `}</style>
                      {/* Header */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
                          Return Date
                        </span>
                        {form.returnDate && (
                          <button
                            type="button"
                            onClick={() => {
                              setForm((prev) => ({ ...prev, returnDate: "" }));
                              setShowReturnCalendar(false);
                            }}
                            className="text-xs font-semibold text-red-500 hover:text-red-700 transition cursor-pointer"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <div className="return-cal">
                        <Calendar
                          value={form.returnDate ? new Date(form.returnDate) : null}
                          onChange={(value) => {
                            const d = value as Date;
                            const yyyy = d.getFullYear();
                            const mm = String(d.getMonth() + 1).padStart(2, "0");
                            const dd = String(d.getDate()).padStart(2, "0");
                            setForm((prev) => ({ ...prev, returnDate: `${yyyy}-${mm}-${dd}` }));
                            setShowReturnCalendar(false);
                          }}
                          tileDisabled={({ date }) => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            return date < today;
                          }}
                          minDetail="month"
                          next2Label={null}
                          prev2Label={null}
                          locale="en-US"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Comments Optional add by Nipun*/}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes{" "}
                <span className="text-gray-400">(optional)</span>
              </label>
              <textarea
                name="comments"
                rows={3}
                value={form.comments}
                onChange={handleChange}
                placeholder="Any special requests or instructions…"
                className={`${inputCls} resize-none`}
              />
            </div>



            {/* Voucher Code */}
            {!isVoucher && (
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Voucher Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (!appliedVoucher) handleRedeemVoucher();
                      }
                    }}
                    disabled={!!appliedVoucher}
                    placeholder="Enter your voucher code"
                    className={`${inputCls} uppercase tracking-wider disabled:bg-gray-100 disabled:text-gray-500`}
                  />
                  {appliedVoucher ? (
                    <button
                      type="button"
                      onClick={handleRemoveVoucher}
                      className="shrink-0 cursor-pointer px-5 rounded-lg border-2 border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-100 transition"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRedeemVoucher}
                      disabled={redeemingVoucher || !voucherCode.trim()}
                      className="shrink-0 cursor-pointer px-5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
                    >
                      {redeemingVoucher && <Loader2 className="w-4 h-4 animate-spin" />}
                      Redeem
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Voucher Summary */}
            {!isVoucher && appliedVoucher && (
              <div className="bg-green-50 rounded-xl border border-green-200 p-6 mb-6">
                <h3 className="font-semibold text-gray-800 mb-3">Voucher Summary</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Voucher Code:</span>
                    <span className="font-medium text-gray-800 tracking-wider">
                      {appliedVoucher.unique_code}
                    </span>
                  </div>
                  {appliedVoucher.voucher?.name && (
                    <div className="flex justify-between">
                      <span>Voucher:</span>
                      <span className="font-medium text-gray-800 capitalize">
                        {appliedVoucher.voucher.name}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <span className="font-medium text-green-600 capitalize">
                      {appliedVoucher.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Voucher Balance:</span>
                    <span className="font-medium text-gray-800">
                      €{voucherBalance.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Applied to this booking:</span>
                    <span className="font-medium text-green-600">
                      -€{voucherUsed.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-green-200">
                    <span className="font-semibold text-gray-800">Remaining Voucher Balance:</span>
                    <span className="text-xl font-bold text-green-600">
                      €{voucherRemainingAfter.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Booking Summary */}
            <div className="bg-gray-50 rounded-xl border border-gray-200 p-6 mb-6">
              <h3 className="font-semibold text-gray-800 mb-3">Booking Summary</h3>
              <div className="space-y-2 text-sm text-gray-600">
                {!isVoucher && (
                  <>
                    {siteName && (
                      <div className="flex justify-between">
                        <span>Venue:</span>
                        <span className="font-medium text-gray-800 text-right max-w-[60%]">{siteName}</span>
                      </div>
                    )}
                    {selectedDate && (
                      <div className="flex justify-between">
                        <span>Date &amp; Time:</span>
                        <span className="font-medium text-gray-800">
                          {selectedDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} at {selectedTime || "—"}
                        </span>
                      </div>
                    )}
                    {isDublin && form.carReg && (
                      <div className="flex justify-between">
                        <span>Car Reg:</span>
                        <span className="font-medium text-gray-800 uppercase tracking-wider">
                          {form.carReg}
                        </span>
                      </div>
                    )}
                    {isDublin && form.returnDate && (
                      <div className="flex justify-between">
                        <span>Return Date:</span>
                        <span className="font-medium text-gray-800">
                          {formatDate(form.returnDate)}
                        </span>
                      </div>
                    )}
                  </>
                )}
                {isVoucher && (
                  <div className="flex justify-between">
                    <span>Type:</span>
                    <span className="font-medium text-gray-800">Gift Voucher</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Service:</span>
                  <span className="font-medium text-gray-800">{resolvedProductName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Payment via:</span>
                  <span className="font-medium text-gray-800">
                    {paymentMethod === "voucher"
                      ? "Voucher"
                      : paymentMethod === "google_pay"
                      ? "Google Pay"
                      : paymentMethod === "apple_pay"
                        ? "Apple Pay"
                        : PAYMENT_OPTIONS.find((o) => o.id === paymentMethod)?.label}
                  </span>
                </div>
                {isVoucher && voucherMessage && (
                  <div className="flex justify-between">
                    <span>Message:</span>
                    <span className="font-medium text-gray-800 italic text-right max-w-[60%]">
                      &ldquo;{voucherMessage}&rdquo;
                    </span>
                  </div>
                )}
                {siteProduct && siteProduct.discount > 0 && (
                  <>
                    <div className="flex justify-between">
                      <span>Original Price:</span>
                      <span className="font-medium text-red-500 line-through">
                        €{siteProduct.price.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Discount:</span>
                      <span className="font-medium text-green-600">
                        -€{siteProduct.discount.toFixed(2)}
                      </span>
                    </div>
                    {siteProduct.applied_discount && (
                      <div className="flex justify-between">
                        <span>Discount Code:</span>
                        <span className="font-medium text-gray-800 capitalize">
                          {siteProduct.applied_discount}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Discounted Price:</span>
                      <span className="font-medium text-primary">
                        €{siteProduct.discount_price.toFixed(2)}
                      </span>
                    </div>
                  </>
                )}
                {appliedVoucher && voucherUsed > 0 && (
                  <>
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span className="font-medium text-gray-800">
                        €{displayPrice.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Voucher ({appliedVoucher.unique_code}):</span>
                      <span className="font-medium text-green-600">
                        -€{voucherUsed.toFixed(2)}
                      </span>
                    </div>
                  </>
                )}
                <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                  <span className="font-semibold text-gray-800">Total:</span>
                  <span className="text-2xl font-bold text-primary">
                    €{payableTotal.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="mb-8">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-4">
                <CreditCard className="text-primary" size={18} />
                Payment Method <span className="text-red-500">*</span>
              </label>

              {voucherCoversTotal && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-3">
                  <label
                    className={`relative flex flex-col items-start gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 select-none ${paymentMethod === "voucher"
                      ? "border-blue-500 bg-blue-50 shadow-md"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
                      }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="voucher"
                      checked={paymentMethod === "voucher"}
                      onChange={() => {
                        setPaymentMethod("voucher");
                        setGooglePayToken("");
                        setGooglePayReady(false);
                        setApplePayToken("");
                        setApplePayReady(false);
                      }}
                      className="sr-only"
                    />
                    <div className="flex items-center justify-between w-full">
                      <svg viewBox="0 0 38 24" className="w-10 h-6" aria-hidden="true">
                        <rect width="38" height="24" rx="4" fill="#16A34A" />
                        <path d="M9 8h20v2.5a1.5 1.5 0 0 0 0 3V16H9v-2.5a1.5 1.5 0 0 0 0-3z" fill="white" />
                        <path d="M17 8v8" stroke="#16A34A" strokeWidth="1" strokeDasharray="1.5 1" />
                      </svg>
                      <span
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${paymentMethod === "voucher"
                          ? "border-blue-500 bg-blue-500"
                          : "border-gray-300 bg-white"
                          }`}
                      >
                        {paymentMethod === "voucher" && (
                          <span className="w-2 h-2 rounded-full bg-white block" />
                        )}
                      </span>
                    </div>
                    <div>
                      <p className={`text-sm font-semibold leading-tight ${paymentMethod === "voucher" ? "text-blue-700" : "text-gray-800"}`}>
                        Pay with Voucher
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">Covered by your voucher balance</p>
                    </div>
                  </label>
                </div>
              )}

              {
                settingsLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {[1, 2,3,4].map((i) => (
                      <div key={i} className="h-24 rounded-xl border-2 border-gray-200 bg-gray-100 animate-pulse" />
                    ))}
                  </div>
                ) : !hasAnyPaymentMethod && voucherCoversTotal ? null : !hasAnyPaymentMethod ? (
                    <p className="text-sm text-red-500">
                      No payment methods are currently available. Please contact support.
                    </p>
                ) : (

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {visiblePaymentOptions.map((option) => {
                      const isSelected = paymentMethod === option.id;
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
                              setPaymentMethod(option.id);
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
                              {isSelected && (
                                <span className="w-2 h-2 rounded-full bg-white block" />
                              )}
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
    
                    {canShowGooglePay && (
                      <div onClick={() => {
                        if (!canUseWallet) {
                          validateBeforeWallet();
                          return;
                        }
                        setPaymentMethod("google_pay");
                        setApplePayToken("");
                        setApplePayReady(false);
                      }} className={`rounded-xl border-2 p-4 transition-all duration-200 ${paymentMethod === "google_pay" ? "border-blue-500 bg-blue-50 shadow-md" : "border-gray-200 bg-white"}`}>
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className={`text-sm font-semibold ${paymentMethod === "google_pay" ? "text-blue-700" : "text-gray-800"}`}>
                              Google Pay
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {walletSubmitting && paymentMethod === "google_pay" ? "Processing your booking…" : "Pay with your Google account"}
                            </p>
                          </div>
                          {googlePayReady && paymentMethod === "google_pay" && !walletSubmitting && (
                            <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 border border-green-200 px-2 py-1 rounded-full">
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                              </svg>
                              Authenticated
                            </span>
                          )}
                        </div>
    
                        <div className="relative">
                          <GooglePayment
                            amount={payableTotal.toFixed(2)}
                            stripeKey={stripeKey || ""}
                            currency="EUR"
                            countryCode="IE"
                            onSuccess={async (token) => {
                              setGooglePayToken(token);
                              setGooglePayReady(true);
                              setPaymentMethod("google_pay");
                              setWalletSubmitting(true);
                              try {
                                await submitOrder("google_pay", { googleToken: token });
                              } catch {
                                // error toast already shown inside submitOrder
                              } finally {
                                setWalletSubmitting(false);
                              }
                            }}
                            onError={() => toast.error("Google Pay failed. Try another method.")}
                            onCancel={() => {
                              setGooglePayToken("");
                              setGooglePayReady(false);
                              setPaymentMethod("stripe");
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
    
                    {/* ── Apple Pay card ────────────────────────────────────── */}
                    {canShowApplePay && (
                      <div onClick={() => {
                        if (!canUseWallet) {
                          validateBeforeWallet();
                          return;
                        }
                        setPaymentMethod("apple_pay");
                        setGooglePayToken("");
                        setGooglePayReady(false);
                      }} className={`rounded-xl border-2 p-4 transition-all duration-200 ${paymentMethod === "apple_pay" ? "border-blue-500 bg-blue-50 shadow-md" : "border-gray-200 bg-white"}`}>
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className={`text-sm font-semibold ${paymentMethod === "apple_pay" ? "text-blue-700" : "text-gray-800"}`}>
                              Apple Pay
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {walletSubmitting && paymentMethod === "apple_pay" ? "Processing your booking…" : "Pay with Touch ID / Face ID"}
                            </p>
                          </div>
                          {applePayReady && paymentMethod === "apple_pay" && !walletSubmitting && (
                            <span className="flex items-center gap-1 text-xs font-semibold text-green-600 bg-green-50 border border-green-200 px-2 py-1 rounded-full">
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                              </svg>
                              Authenticated
                            </span>
                          )}
                        </div>
    
                        <div className="relative">
                          <ApplePayment
                            amount={Math.round(payableTotal * 100)}
                            stripeKey={stripeKey}
                            currency="eur"
                            label={resolvedProductName || "Booking"}
                            onBeforeConfirm={() => {
                              setPaymentMethod("apple_pay");
                              setGooglePayToken("");
                              setGooglePayReady(false);
                              return validateBeforeWallet();
                            }}
                            onConfirm={async () => {
                              setApplePayReady(true);
                              setWalletSubmitting(true);
                              try {
                                return await createApplePayIntentForOrder();
                              } finally {
                                setWalletSubmitting(false);
                              }
                            }}
                            onError={() => toast.error("Apple Pay failed. Try another method.")}
                            onCancel={() => {
                              setApplePayReady(false);
                              setPaymentMethod("stripe");
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )
              }
            </div>

            {/* Terms & Conditions */}
            <div
              ref={termsRef}
              className={`mb-6 p-4 rounded-xl border-2 transition-colors ${termsError
                ? "border-red-400 bg-red-50"
                : "border-gray-200 bg-gray-50"
                }`}
            >
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => {
                    setAcceptedTerms(e.target.checked);
                    setTermsError(false);
                  }}
                  className="sr-only"
                />
                <div
                  className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all duration-150 ${acceptedTerms
                    ? "border-blue-500 bg-blue-500"
                    : termsError
                      ? "border-red-400 bg-white"
                      : "border-gray-300 bg-white group-hover:border-blue-400"
                    }`}
                >
                  {acceptedTerms && (
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className="text-sm text-gray-700 leading-relaxed select-none">
                  I have read and accept the{" "}
                  <Link
                    href="/terms-conditions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 font-semibold underline underline-offset-2 inline-flex items-center gap-0.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    Terms &amp; Conditions{" "}
                    <ExternalLink size={12} className="inline" />
                  </Link>{" "}
                  <span className="text-red-500 font-bold">*</span>
                </span>
              </label>

              {termsError && (
                <p className="mt-2 ml-8 text-xs text-red-600 font-medium flex items-center gap-1">
                  <AlertCircle size={12} />
                  You must accept the Terms &amp; Conditions to continue.
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || walletSubmitting || (!hasAnyPaymentMethod && paymentMethod !== "voucher")}
              className="w-full cursor-pointer bg-primary text-white py-4 rounded-xl font-semibold text-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
            >
              {submitting || walletSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Processing…
                </>
              ) : paymentMethod === "voucher" ? (
                "Continue"
              ) : (
                "Pay Now"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─── Page export ──────────────────────────────────────────────────────────────

export default function BookingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = React.use(params);
  return (
    <Provider store={store}>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-indigo-100">
            <Loader2 className="w-8 h-8 animate-spin text-red-600" />
          </div>
        }
      >
        <BookingContent slug={resolvedParams.slug} />
      </Suspense>
    </Provider>
  );
}
