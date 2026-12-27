"use client";

import { useSearchParams, useRouter } from "next/navigation";
import React, { Suspense, useEffect, useState } from "react";
import { useGetOrderStatusQuery } from "@/lib/redux/api/orderStatusApi";
import {
  RiCheckLine,
  RiCloseLine,
  RiAlertLine,
  RiHashtag,
  RiBankCardLine,
  RiMoneyDollarCircleLine,
  RiCalendarLine,
  RiTimerLine,
  RiScissors2Line,
  RiCarLine,
  RiMapPinLine,
  RiLoader4Line,
} from "react-icons/ri";
import { FaCheck } from "react-icons/fa";
import { FiCreditCard, FiHash } from "react-icons/fi";
import PageDataLayer from "@/components/analytics/PageDataLayer";
import { readCheckoutStash, serviceItem, trackPurchase } from "@/lib/analytics/ecommerce";

function AlertModal({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
              <RiAlertLine className="w-5 h-5 text-amber-500" />
            </div>
            <h3 className="font-bold text-slate-800 text-base">Notice</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <RiCloseLine className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6">
          <div className="bg-amber-50 rounded-xl px-4 py-4 border border-amber-100">
            <p className="text-sm text-slate-700 leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="px-6 pb-6">
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-[0.98] text-white text-sm font-semibold transition cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get("order_id");
  // Apple Pay's intent endpoint creates the order only after the PaymentIntent
  // succeeds, so its return_url carries payment_intent/amount/currency instead
  // of an order_id - render the confirmation from those params directly rather
  // than calling a status endpoint keyed by order id.
  const paymentIntentId = searchParams.get("payment_intent");
  const intentAmount = searchParams.get("amount");
  const intentCurrency = searchParams.get("currency");

  const {
    data: orderStatus,
    isLoading,
    isError,
  } = useGetOrderStatusQuery(orderId!, {
    skip: !orderId,
  });

  const [showAlert, setShowAlert] = useState(false);

  // ── Analytics: purchase, only for a confirmed payment, once per transaction ──
  useEffect(() => {
    // Card / Google Pay: the server's order status is the source of truth.
    if (orderId) {
      const order = orderStatus?.data;
      if (!order || order.status !== "paid") return;
      const stash = readCheckoutStash(orderId);
      trackPurchase({
        transactionId: String(orderId),
        value: Number(order.total),
        // Prefer the checkout's items (real ids); otherwise only what the order status returns.
        items: stash?.items?.length
          ? stash.items
          : order.service
            ? [serviceItem({ name: order.service, variantType: order.type, price: Number(order.total) })]
            : [],
        paymentType: order.payment_method ?? stash?.payment_type,
        context: stash?.context ?? { checkout_type: "booking" },
      });
      return;
    }
    // Apple Pay: no order id, only Stripe's payment_intent. Counted only when this
    // tab started the checkout (stash present) — the amount param's unit is not
    // guaranteed, so the value comes from the checkout itself.
    if (paymentIntentId) {
      const stash = readCheckoutStash(paymentIntentId);
      if (!stash) return;
      trackPurchase({
        transactionId: paymentIntentId,
        value: stash.value,
        items: stash.items,
        paymentType: stash.payment_type ?? "apple_pay",
        context: stash.context,
      });
    }
  }, [orderId, paymentIntentId, orderStatus]);

  // Avoid calling setState synchronously in effect to prevent cascading renders.
  // Schedule the update on the next tick instead.
  useEffect(() => {
    const val = Boolean(orderStatus?.data?.alert);
    const id = setTimeout(() => setShowAlert(val), 0);
    return () => clearTimeout(id);
  }, [orderStatus?.data?.alert]);

  if (!orderId && paymentIntentId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-gray-50 to-gray-100 px-4 py-6">
        <div className="w-full max-w-md border border-gray-200 bg-white rounded-2xl shadow-xs p-6 sm:p-8 text-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto flex items-center justify-center rounded-full bg-green-100 mb-4 sm:mb-5">
            <FaCheck className="text-2xl sm:text-3xl text-green-600" />
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-800">
            Payment Successful
          </h1>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">
            Your transaction has been completed successfully
          </p>

          <div className="my-5 sm:my-6 border-t border-dashed"></div>

          <div className="space-y-3 sm:space-y-4 text-sm sm:text-sm text-gray-600">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FiHash className="text-sm sm:text-base" />
                <span>Payment Reference</span>
              </div>
              <span className="font-medium text-gray-800 break-all text-right max-w-[55%]">
                {paymentIntentId}
              </span>
            </div>

            {intentAmount && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FiCreditCard className="text-sm sm:text-base" />
                  <span>Amount</span>
                </div>
                <span className="font-medium text-gray-800 uppercase">
                  {intentCurrency ?? ""} {intentAmount}
                </span>
              </div>
            )}
          </div>

          <div className="my-5 sm:my-6 border-t border-dashed"></div>

          <button
            onClick={() => router.push("/")}
            className="w-full py-2.5 sm:py-3 cursor-pointer rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700 active:scale-95 transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!orderId) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4 px-4">
        <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
          <RiAlertLine className="w-8 h-8 text-red-500" />
        </div>
        <p className="text-red-500 text-lg font-medium">Invalid Order ID</p>
        <button
          onClick={() => router.push("/")}
          className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
        >
          Go Home
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <RiLoader4Line className="w-10 h-10 animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500">Loading order details…</p>
        </div>
      </div>
    );
  }

  if (isError || !orderStatus?.data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 gap-4 px-4">
        <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
          <RiAlertLine className="w-8 h-8 text-red-500" />
        </div>
        <p className="text-red-500 text-lg font-medium">Something went wrong.</p>
        <button
          onClick={() => router.push("/")}
          className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-semibold transition cursor-pointer"
        >
          Go Home
        </button>
      </div>
    );
  }

  const order = orderStatus.data;
  const isPaid = order.status === "paid";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 px-4 py-8">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden">

          {/* Top accent */}
          <div className="h-1.5 bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600" />

          {/* Success Header */}
          <div className="px-8 pt-8 pb-6 text-center">
            <div className="w-20 h-20 mx-auto flex items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-200 mb-5">
              <RiCheckLine className="w-10 h-10 text-white" strokeWidth={3} />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">
              Payment Successful
            </h1>
            <p className="text-sm text-slate-500 mt-1.5">
              Your transaction has been completed successfully
            </p>
          </div>

          {/* Divider */}
          <div className="mx-8 border-t border-dashed border-slate-200" />

          {/* Order Details */}
          <div className="px-8 py-6 space-y-4">
            {/* Order ID */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-slate-500">
                <RiHashtag className="w-4 h-4" />
                <span className="text-sm">Order ID</span>
              </div>
              <span className="text-sm font-bold text-slate-800 font-mono">
                {orderId}
              </span>
            </div>

            {/* Status */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-slate-500">
                <RiBankCardLine className="w-4 h-4" />
                <span className="text-sm">Status</span>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                  isPaid
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-600"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isPaid ? "bg-emerald-500" : "bg-red-500"
                  }`}
                />
                {isPaid ? "Paid" : order.status}
              </span>
            </div>

            {/* Service */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-slate-500">
                <RiScissors2Line className="w-4 h-4" />
                <span className="text-sm">Service</span>
              </div>
              <span className="text-sm font-semibold text-slate-800 text-right max-w-[60%]">
                {order.service || "—"}
              </span>
            </div>

            {/* Vehicle Type */}
            {order.type && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-slate-500">
                  <RiCarLine className="w-4 h-4" />
                  <span className="text-sm">Vehicle</span>
                </div>
                <span className="text-sm font-semibold text-slate-800">
                  {order.type}
                </span>
              </div>
            )}

            {/* Location */}
            {order.location && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-slate-500">
                  <RiMapPinLine className="w-4 h-4" />
                  <span className="text-sm">Location</span>
                </div>
                <span className="text-sm font-semibold text-slate-800 text-right max-w-[60%]">
                  {order.location}
                </span>
              </div>
            )}

        

            {/* Payment Method */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-slate-500">
                <RiMoneyDollarCircleLine className="w-4 h-4" />
                <span className="text-sm">Payment</span>
              </div>
              <span className="text-sm font-semibold text-slate-800 capitalize">
                {order.payment_method?.replace("_", " ")}
              </span>
            </div>

            {/* Updated */}
            {order.updated_at && (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-slate-500">
                  <RiCalendarLine className="w-4 h-4" />
                  <span className="text-sm">Date</span>
                </div>
                <span className="text-sm font-semibold text-slate-800">
                  {new Date(order.updated_at).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="mx-8 border-t border-dashed border-slate-200" />

          {/* Total */}
          <div className="px-8 py-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-600">Total Paid</span>
              <div className="text-right">
                <span className="text-xl font-bold text-slate-800">
                  €{Number(order.total).toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="px-8 pb-8">
            <button
              onClick={() => router.push("/")}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-[0.98] text-white text-sm font-semibold transition cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>

      {/* Alert Modal */}
      {showAlert && order.alert && (
        <AlertModal
          message={order.alert}
          onClose={() => setShowAlert(false)}
        />
      )}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <>
    <PageDataLayer
      page_type="order_confirmation"
      page_template="app"
      content_type="booking"
      breadcrumb={["Home", "Payment", "Success"]}
    />
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
          <RiLoader4Line className="w-10 h-10 animate-spin text-blue-600" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
    </>
  );
}
