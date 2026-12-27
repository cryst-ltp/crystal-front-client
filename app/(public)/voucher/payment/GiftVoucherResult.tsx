"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  RiCheckLine,
  RiCloseLine,
  RiTimeLine,
  RiAlertLine,
  RiLoader4Line,
  RiHashtag,
  RiMoneyDollarCircleLine,
  RiCalendarLine,
  RiUserLine,
  RiMailLine,
  RiMapPinLine,
  RiFileCopyLine,
} from "react-icons/ri";
import { FiGift } from "react-icons/fi";
import toast from "react-hot-toast";
import {
  useGetCustomerVoucherStatusQuery,
  useGetVoucherQuery,
} from "@/lib/redux/api/vouchersApi";
import PageDataLayer from "@/components/analytics/PageDataLayer";
import { trackPurchase, voucherItem } from "@/lib/analytics/ecommerce";

type Variant = "success" | "failed";

// Gateway webhooks can land a few seconds after the redirect, so the success
// page re-checks an unpaid voucher for a while before calling it pending.
const POLL_INTERVAL_MS = 3000;
const POLL_TIMEOUT_MS = 60000;

const formatEuro = (value: number) => `€${value.toFixed(2)}`;
const toNumber = (value: number | string | null | undefined) => {
  const n = Number(value);
  return value == null || Number.isNaN(n) ? null : n;
};

export default function GiftVoucherResult({ variant }: { variant: Variant }) {
  const searchParams = useSearchParams();
  const customerVoucherId = searchParams.get("customer_voucher_id");

  const [pollExpired, setPollExpired] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setPollExpired(true), POLL_TIMEOUT_MS);
    return () => clearTimeout(id);
  }, []);

  const { data: statusData, isLoading, isError } = useGetCustomerVoucherStatusQuery(
    customerVoucherId!,
    { skip: !customerVoucherId }
  );
  const cv = statusData?.data;
  const shouldPoll = variant === "success" && !!cv && !cv.paid && !pollExpired;

  // Re-run the status query while waiting for payment confirmation
  useGetCustomerVoucherStatusQuery(customerVoucherId!, {
    skip: !customerVoucherId || !shouldPoll,
    pollingInterval: shouldPoll ? POLL_INTERVAL_MS : 0,
  });

  // Voucher artwork + redeemable sites aren't in the status payload
  const { data: voucherData } = useGetVoucherQuery(cv?.voucher?.id ?? 0, {
    skip: !cv?.voucher?.id,
  });
  const voucher = voucherData?.data;

  // ── Analytics: purchase once the API confirms payment (survives the polling wait) ──
  useEffect(() => {
    if (!cv?.paid || !cv.voucher) return;
    const amount = toNumber(cv.voucher.amount) ?? 0;
    trackPurchase({
      transactionId: `voucher-${cv.id}`,
      value: amount,
      items: [voucherItem({ voucherId: cv.voucher.id, name: cv.voucher.name, price: amount })],
      paymentType: cv.payment_method ?? undefined,
      context: { checkout_type: "gift_voucher" },
    });
  }, [cv?.paid, cv?.id, cv?.voucher, cv?.payment_method]);

  const analytics = (
    <PageDataLayer
      page_type={variant === "success" ? "order_confirmation" : "payment_failed"}
      page_template="app"
      content_type="gift_voucher"
      breadcrumb={["Home", "Gift Vouchers", variant === "success" ? "Payment Success" : "Payment Failed"]}
    />
  );

  if (!customerVoucherId) {
    return <>{analytics}<Message text="Invalid voucher order." /></>;
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        {analytics}
        <div className="flex flex-col items-center gap-4">
          <RiLoader4Line className="h-10 w-10 animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500">Loading voucher details…</p>
        </div>
      </div>
    );
  }

  if (isError || !cv) {
    return <>{analytics}<Message text="We couldn't find this voucher order." /></>;
  }

  // The API is the source of truth: a paid voucher is shown as paid even on
  // the failed route, and an unpaid one on the success route is "processing".
  const state: "paid" | "checking" | "pending" | "failed" = cv.paid
    ? "paid"
    : variant === "failed"
      ? "failed"
      : shouldPoll
        ? "checking"
        : "pending";

  const voucherName = cv.voucher?.name || voucher?.name || "Gift Voucher";
  const amount = toNumber(cv.voucher?.amount) ?? toNumber(voucher?.amount) ?? 0;
  const serviceValue = toNumber(cv.remaining_balance) ?? toNumber(voucher?.balance) ?? 0;
  const sites = voucher?.sites?.map((s) => s.name) ?? [];
  const paymentMethod = cv.payment_method?.replace(/_/g, " ");

  const header = {
    paid: {
      icon: <RiCheckLine className="h-10 w-10 text-white" />,
      ring: "from-emerald-400 to-emerald-600 shadow-emerald-200",
      bar: "from-emerald-400 via-emerald-500 to-emerald-600",
      title: "Gift Voucher Purchased!",
      text: cv.recipient_email
        ? `Your gift voucher is on its way to ${cv.recipient_email}.`
        : "Your gift voucher has been purchased successfully.",
    },
    checking: {
      icon: <RiLoader4Line className="h-10 w-10 animate-spin text-white" />,
      ring: "from-blue-400 to-blue-600 shadow-blue-200",
      bar: "from-blue-400 via-blue-500 to-blue-600",
      title: "Confirming Payment…",
      text: "Please wait a moment while we confirm your payment.",
    },
    pending: {
      icon: <RiTimeLine className="h-10 w-10 text-white" />,
      ring: "from-amber-400 to-amber-500 shadow-amber-200",
      bar: "from-amber-300 via-amber-400 to-amber-500",
      title: "Payment Processing",
      text: "We're still waiting for payment confirmation. The voucher will be emailed as soon as it's confirmed.",
    },
    failed: {
      icon: <RiCloseLine className="h-10 w-10 text-white" />,
      ring: "from-red-400 to-red-600 shadow-red-200",
      bar: "from-red-400 via-red-500 to-red-600",
      title: "Payment Failed",
      text: "Your payment could not be completed, so the gift voucher was not sent. You can try again below.",
    },
  }[state];

  const retryHref = cv.voucher?.id
    ? `/gift-voucher?${new URLSearchParams({
      voucherId: String(cv.voucher.id),
      voucherName,
      voucherPrice: String(amount),
      ...(cv.message && { voucherMessage: cv.message }),
    }).toString()}`
    : "/";

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(cv.unique_code);
      toast.success("Voucher code copied");
    } catch {
      toast.error("Couldn't copy the code");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 px-4 py-8 sm:py-12">
      {analytics}
      <div className="mx-auto w-full max-w-lg">
        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl shadow-slate-200/60">
          <div className={`h-1.5 bg-gradient-to-r ${header.bar}`} />

          {/* Header */}
          <div className="px-6 pb-6 pt-8 text-center sm:px-8">
            <div
              className={`mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br shadow-lg ${header.ring}`}
            >
              {header.icon}
            </div>
            <h1 className="text-2xl font-bold text-slate-800">{header.title}</h1>
            <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">{header.text}</p>
          </div>

          {/* Voucher card */}
          <div className="px-6 sm:px-8">
            <div
              className={`relative h-40 overflow-hidden rounded-2xl bg-gradient-to-br from-[#1F3A8A] to-[#2563eb] shadow-lg ${state === "failed" ? "grayscale" : ""}`}
            >
              {voucher?.thumbnail ? (
                <img
                  src={voucher.thumbnail}
                  alt={voucherName}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <FiGift size={52} className="text-white/30" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#1F3A8A]">
                Gift Voucher
              </span>
              <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3 text-white">
                <p className="line-clamp-2 text-base font-bold leading-tight">{voucherName}</p>
                <div className="shrink-0 text-right">
                  <p className="text-2xl font-black">{formatEuro(amount)}</p>
                  {serviceValue > 0 && (
                    <p className="mt-1 inline-block rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-md">
                      Service Value {formatEuro(serviceValue)}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Code is only meaningful once paid */}
            {state === "paid" && cv.unique_code && (
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                    Voucher Code
                  </span>
                  <span className="font-mono text-lg font-bold tracking-widest text-slate-800">
                    {cv.unique_code}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={copyCode}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
                >
                  <RiFileCopyLine className="h-4 w-4" />
                  Copy
                </button>
              </div>
            )}

            {cv.message && (
              <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3">
                <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Message on Voucher
                </span>
                <p className="whitespace-pre-line text-sm italic text-slate-700">
                  &ldquo;{cv.message}&rdquo;
                </p>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="mx-6 mt-6 border-t border-dashed border-slate-200 sm:mx-8" />
          <dl className="space-y-4 px-6 py-6 sm:px-8">
            <Row icon={<RiHashtag />} label="Order ID">
              <span className="font-mono">#{cv.id}</span>
            </Row>
            {cv.recipient_name && (
              <Row icon={<RiUserLine />} label="Recipient">
                {cv.recipient_name}
              </Row>
            )}
            {cv.recipient_email && (
              <Row icon={<RiMailLine />} label="Sent to">
                <span className="break-all">{cv.recipient_email}</span>
              </Row>
            )}
            {cv.customer_name && (
              <Row icon={<RiUserLine />} label="From">
                {cv.customer_name}
              </Row>
            )}
            {sites.length > 0 && (
              <Row icon={<RiMapPinLine />} label="Redeemable at">
                {sites.length === 1 ? sites[0] : `${sites.length} locations`}
              </Row>
            )}
            {paymentMethod && (
              <Row icon={<RiMoneyDollarCircleLine />} label="Payment">
                <span className="capitalize">{paymentMethod}</span>
              </Row>
            )}
            {cv.updated_at && (
              <Row icon={<RiCalendarLine />} label="Date">
                {new Date(cv.updated_at).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </Row>
            )}
          </dl>

          <div className="mx-6 border-t border-dashed border-slate-200 sm:mx-8" />
          <div className="flex items-center justify-between px-6 py-5 sm:px-8">
            <span className="text-sm font-semibold text-slate-600">
              {state === "paid" ? "Total Paid" : "Total"}
            </span>
            <span className="text-xl font-bold text-slate-800">{formatEuro(amount)}</span>
          </div>

          {state === "paid" && cv.customer_email && (
            <p className="mx-6 mb-5 rounded-xl bg-blue-50 px-4 py-3 text-center text-xs text-slate-600 sm:mx-8">
              A receipt has been sent to <span className="font-semibold">{cv.customer_email}</span>.
            </p>
          )}

          {/* Actions */}
          <div className="space-y-3 px-6 pb-8 sm:px-8">
            {state === "failed" && (
              <Link
                href={retryHref}
                className="block w-full rounded-xl bg-primary py-3 text-center text-sm font-semibold text-white transition hover:bg-red-700 active:scale-[0.98]"
              >
                Try Again
              </Link>
            )}
            <Link
              href="/"
              className="block w-full rounded-xl bg-slate-800 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-700 active:scale-[0.98]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Message({ text }: { text: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
        <RiAlertLine className="h-8 w-8 text-red-500" />
      </div>
      <p className="text-center text-lg font-medium text-red-500">{text}</p>
      <Link
        href="/"
        className="rounded-xl bg-slate-800 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
      >
        Go Home
      </Link>
    </div>
  );
}

function Row({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="flex shrink-0 items-center gap-2.5 text-sm text-slate-500">
        <span className="h-4 w-4 [&>svg]:h-4 [&>svg]:w-4">{icon}</span>
        {label}
      </dt>
      <dd className="max-w-[60%] text-right text-sm font-semibold text-slate-800">{children}</dd>
    </div>
  );
}
