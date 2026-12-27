"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "@/lib/redux/store";
import { customerLogout } from "@/lib/redux/slices/customerAuthSlice";
import {
  useGetCustomerOrdersQuery,
  useCancelCustomerOrderMutation,
} from "@/lib/redux/api/customerOrdersApi";
import { useGetCancellationRulesQuery } from "@/lib/redux/api/CancellationRulesApi";
import {
  useGetCustomerProfileQuery,
  useUpdateCustomerProfileMutation,
  useUploadProfilePhotoMutation,
} from "@/lib/redux/api/customerProfileApi";
import {
  useGetCustomerVouchersQuery,
  type CustomerVoucher,
} from "@/lib/redux/api/vouchersApi";
import {
  RiLayoutGridLine,
  RiUser3Line,
  RiFileList3Line,
  RiLogoutBoxRLine,
  RiMenuLine,
  RiCloseLine,
  RiEyeLine,
  RiProhibitedLine,
  RiAlertLine,
  RiCheckLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiLoader4Line,
  RiCameraLine,
  RiRefreshLine,
} from "react-icons/ri";
import { FiGift } from "react-icons/fi";

// ─── Types ────────────────────────────────────────────────────────────────────

type PageView = "dashboard" | "profile" | "orders" | "gift-vouchers";

interface CustomerOrder {
  id?: string | number;
  site?: { id: number; name: string } | string;
  site_product?: { id: number; name: string };
  location?: string;
  branch?: string;
  address?: string;
  service_name?: string;
  service?: string;
  package?: string;
  name?: string;
  total?: number | string;
  amount?: number | string;
  price?: number | string;
  status?: string;
  order_status?: string;
  valet_status?: string;
  email?: string;
  phone?: string;
  vehicle?: string | null;
  registration?: string | null;
  colour?: string | null;
  instructions?: string | null;
  valet_date?: string | null;
  order_time_from?: string | null;
  order_time_to?: string | null;
  parking?: string;
  paid?: boolean;
  discount?: string;
  promo_code?: string | null;
  fulfilled_at?: string | null;
  message?: string | null;
  recipient_name?: string | null;
  recipient_email?: string | null;
  is_cancel?: boolean;
  cancellation_requests?: unknown[];
  created_at?: string;
  updated_at?: string;
}

interface Order {
  id: string;
  rawId: string | number;
  site: string;
  service: string;
  total: string;
  status: string;
  valetDate: string;
  orderTimeFrom: string;
  is_cancel: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function mapOrder(o: CustomerOrder, idx: number): Order {
  const rawTotal = o.total ?? o.amount ?? o.price;

  const site =
    o.site && typeof o.site === "object"
      ? o.site.name
      : o.site || o.location || o.branch || o.address || "—";

  const service =
    o.site_product?.name || o.service_name || o.service || o.package || "—";

  const rawStatus = o.valet_status || "pending";

  return {
    id: `#ORD-${String(o.id ?? idx + 1).padStart(3, "0")}`,
    rawId: o.id ?? idx + 1,
    site,
    service,
    total:
      rawTotal != null
        ? `€${parseFloat(String(rawTotal)).toFixed(2)}`
        : "€0.00",
    status: rawStatus,
    valetDate: o.valet_date ? new Date(o.valet_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—",
    orderTimeFrom: o.valet_date ? new Date(o.valet_date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: true }) : "—",
    is_cancel: o.is_cancel ?? false,
  };
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_STYLE: Record<string, string> = {
  confirmed: "bg-emerald-100 text-emerald-700",
  completed: "bg-emerald-100 text-emerald-700",
  done: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-600",
  canceled: "bg-red-100 text-red-600",
  refunded: "bg-violet-100 text-violet-700",
  pending: "bg-amber-100 text-amber-700",
};

const NAV = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: <RiLayoutGridLine className="w-5 h-5" />,
  },
  {
    id: "profile",
    label: "Profile",
    icon: <RiUser3Line className="w-5 h-5" />,
  },
  {
    id: "orders",
    label: "Orders",
    icon: <RiFileList3Line className="w-5 h-5" />,
  },
  {
    id: "gift-vouchers",
    label: "Gift Vouchers",
    icon: <FiGift className="w-5 h-5" />,
  },
] as const;

// ─── Cancellation Modal ───────────────────────────────────────────────────────

type CancelStep = "reason" | "confirm" | "loading" | "error";

interface CancelModalProps {
  order: Order;
  onClose: () => void;
  onConfirmed: () => void;
}

function CancelModal({ order, onClose, onConfirmed }: CancelModalProps) {
  const [step, setStep] = useState<CancelStep>("reason");
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [cancelOrder] = useCancelCustomerOrderMutation();
  const {
    data: cancellationRulesData,
    isLoading: cancellationRulesLoading,
    isError: cancellationRulesError,
  } = useGetCancellationRulesQuery();
  const cancellationRules = cancellationRulesData?.data ?? [];

  const reasonError = touched && reason.trim().length < 10;

  function formatNoticeTime(min: number): string {
    if (min >= 1440) {
      const days = min / 1440;
      return days === 1 ? "1 day" : `${days} days`;
    }
    if (min >= 60) {
      const hours = min / 60;
      return hours === 1 ? "1 hour" : `${hours} hours`;
    }
    return `${min} min`;
  }

  async function handleConfirm() {
    setStep("loading");
    setApiError(null);
    try {
      await cancelOrder({ orderId: order.rawId, reason }).unwrap();
      onConfirmed();
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to cancel the order. Please try again.";
      setApiError(msg);
      setStep("error");
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={step === "loading" ? undefined : onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── reason ─────────────────────────────────────────────────────── */}
        {step === "reason" && (
          <>
            <div className="flex items-start gap-4 px-6 pt-6 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
                <RiProhibitedLine className="w-5 h-5 text-red-500" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-800 text-base">
                  Request Cancellation
                </h3>
                <p className="text-xs text-slate-800 mt-0.5 truncate">
                  Order{" "}
                  <span className="font-mono font-semibold text-blue-600">
                    {order.id}
                  </span>{" "}
                  — {order.service}
                </p>
              </div>
              <button
                onClick={onClose}
                className="text-slate-800 hover:text-slate-600 transition p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <RiCloseLine className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-5 space-y-4">
              <section
                aria-label="Cancellation policy"
                className="rounded-xl border border-amber-300 bg-amber-50 p-3.5"
              >
                {cancellationRulesLoading && (
                  <p className="text-xs font-medium text-amber-900">
                    Loading cancellation policy…
                  </p>
                )}
                {cancellationRulesError && (
                  <p className="text-xs font-semibold text-red-800">
                    Failed to load cancellation rules.
                  </p>
                )}
                {!cancellationRulesLoading &&
                  !cancellationRulesError &&
                  cancellationRules.length === 0 && (
                    <p className="text-xs font-medium text-amber-900">
                      No cancellation rules available.
                    </p>
                  )}
                {!cancellationRulesLoading &&
                  !cancellationRulesError &&
                  cancellationRules.length > 0 && (
                    <div className="max-h-36 space-y-3 overflow-y-auto pr-1">
                      {cancellationRules.map((rule, index) => (
                        <div
                          key={`${rule.name}-${index}`}
                          className="border-t border-amber-200 pt-2 first:border-0 first:pt-0"
                        >
                          {rule.name.trim().toLowerCase() !==
                            "important refund rules" && (
                            <p className="text-xs font-bold text-amber-950">
                              {rule.name}
                            </p>
                          )}
                          <p className="mt-1 text-xs leading-relaxed text-amber-950">
                            {rule.description}
                          </p>
                          {rule.max_notice_time != null && (
                            <p className="mt-1.5 text-[11px] font-semibold text-amber-900">
                              Max notice: {formatNoticeTime(rule.max_notice_time)}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
              </section>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Reason for Cancellation{" "}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  onBlur={() => setTouched(true)}
                  placeholder="Please describe your reason (minimum 10 characters)..."
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-800 placeholder-slate-600 outline-none resize-none transition
                    ${reasonError
                      ? "border-red-400 focus:ring-2 focus:ring-red-200 bg-red-50"
                      : "border-slate-200 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-slate-50"
                    }`}
                />
                <div className="flex items-center justify-between mt-1.5">
                  {reasonError ? (
                    <p className="text-xs text-red-500 flex items-center gap-1">
                      <RiAlertLine className="w-3.5 h-3.5" /> Minimum 10
                      characters required
                    </p>
                  ) : (
                    <span />
                  )}
                  <span
                    className={`text-[11px] font-medium ml-auto ${reason.trim().length < 10 ? "text-slate-400" : "text-emerald-500"}`}
                  >
                    {reason.trim().length} / 10+
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl px-4 py-3 space-y-1.5">
                {[
                  ["Site", order.site],
                  ["Service", order.service],
                  ["Total", order.total],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between"
                  >
                    <span className="text-xs text-slate-500">{label}</span>
                    <span className="text-xs font-semibold text-slate-700">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 px-6 pb-6">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Discard
              </button>
              <button
                onClick={() => {
                  setTouched(true);
                  if (reason.trim().length >= 10) setStep("confirm");
                }}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 active:scale-[0.98] text-white text-sm font-semibold transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <RiProhibitedLine className="w-4 h-4" /> Continue
              </button>
            </div>
          </>
        )}

        {/* ── confirm ────────────────────────────────────────────────────── */}
        {step === "confirm" && (
          <>
            <div className="px-6 pt-8 pb-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
                <RiAlertLine className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1.5">
                Are you sure?
              </h3>
              <p className="text-sm text-slate-500 max-w-xs mx-auto">
                You are about to cancel{" "}
                <span className="font-semibold text-slate-700">
                  {order.service}
                </span>
                . This cannot be undone.
              </p>
              <div className="mt-4 bg-slate-50 rounded-xl px-4 py-3 text-left">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                  Your Reason
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {reason}
                </p>
              </div>
            </div>
            <div className="flex gap-2 px-6 pb-6">
              <button
                onClick={() => setStep("reason")}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RiArrowLeftSLine className="w-4 h-4" /> Go Back
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 active:scale-[0.98] text-white text-sm font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RiCheckLine className="w-4 h-4" /> Yes, Cancel
              </button>
            </div>
          </>
        )}

        {/* ── loading ─────────────────────────────────────────────────────── */}
        {step === "loading" && (
          <div className="px-6 py-16 flex flex-col items-center gap-4 text-slate-500">
            <RiLoader4Line className="w-10 h-10 animate-spin text-red-400" />
            <p className="text-sm font-medium">Cancelling order…</p>
          </div>
        )}

        {/* ── error ──────────────────────────────────────────────────────── */}
        {step === "error" && (
          <>
            <div className="px-6 pt-8 pb-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
                <RiAlertLine className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1.5">
                Something went wrong
              </h3>
              <p className="text-sm text-red-500">{apiError}</p>
            </div>
            <div className="flex gap-2 px-6 pb-6">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Retry
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Cancellation Rules Modal ─────────────────────────────────────────────────

function CancellationRulesModal({
  order,
  onClose,
}: {
  order: Order;
  onClose: () => void;
}) {
  const { data, isLoading, isError } = useGetCancellationRulesQuery();
  const rules = data?.data ?? [];

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4 px-6 pt-6 pb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
            <RiAlertLine className="w-5 h-5 text-red-500" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-red-600 text-base">
              Cancellation Policy
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Order{" "}
              <span className="font-mono font-semibold text-blue-600">
                {order.id}
              </span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <RiCloseLine className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {isLoading && (
            <div className="flex items-center justify-center py-8 gap-3 text-slate-400">
              <RiLoader4Line className="w-6 h-6 animate-spin" />
              <p className="text-sm font-medium">Loading rules…</p>
            </div>
          )}

          {isError && (
            <div className="flex flex-col items-center justify-center py-8 gap-2 text-red-400">
              <RiAlertLine className="w-6 h-6" />
              <p className="text-sm font-medium">Failed to load cancellation rules.</p>
            </div>
          )}

          {!isLoading && !isError && rules.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 gap-2 text-slate-400">
              <p className="text-sm font-medium">No cancellation rules available.</p>
            </div>
          )}

          {!isLoading && !isError && rules.map((rule, idx) => (
            <div
              key={idx}
              className="bg-slate-50 rounded-xl px-4 py-3.5 space-y-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-800">
                  {rule.name}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {rule.description}
              </p>
            </div>
          ))}

          <div className="bg-slate-50 rounded-xl px-4 py-3 space-y-1.5">
            {[
              ["Site", order.site],
              ["Service", order.service],
              ["Total", order.total],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between"
              >
                <span className="text-xs text-slate-500">{label}</span>
                <span className="text-xs font-semibold text-slate-700">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-2 px-6 pb-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── View Modal ───────────────────────────────────────────────────────────────

function ViewModal({ order, onClose }: { order: Order; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-bold text-slate-800">Order Details</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <RiCloseLine className="w-5 h-5" />
          </button>
        </div>
        <div>
          {[
            ["Order ID", order.id],
            ["Site Name", order.site],
            ["Service", order.service],
            ["Total", order.total],
            ["Valet Date", order.valetDate],
            ["Time", order.orderTimeFrom],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between items-center py-3 border-b border-slate-50"
            >
              <span className="text-xs text-slate-500 font-medium">
                {label}
              </span>
              <span className="text-xs text-slate-800 font-semibold">
                {value}
              </span>
            </div>
          ))}
          <div className="flex justify-between items-center pt-3">
            <span className="text-xs text-slate-500 font-medium">Status</span>
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLE[order.status] ?? "bg-slate-100 text-slate-600"}`}
            >
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="mt-5 w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold transition cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
}

// ─── Orders Table ─────────────────────────────────────────────────────────────

function OrdersTable({
  orders,
  onView,
  onCancel,
  onShowRules,
  cancellingOrderId,
}: {
  orders: Order[];
  onView: (o: Order) => void;
  onCancel: (o: Order) => void;
  onShowRules: (o: Order) => void;
  cancellingOrderId?: string | number | null;
}) {
  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-400">
        <RiFileList3Line className="w-10 h-10 mb-3 opacity-40" />
        <p className="text-sm font-medium">No orders found</p>
      </div>
    );
  }

  return (
    <div className={`${orders.length > 10 ? "max-h-[520px] overflow-y-auto" : ""}`}>
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/60">
            {[
              "SL",
              "Order ID",
              "Site Name",
              "Service Name",
              "Total",
              "Valet Date",
              "Time",
              "Status",
              "Action",
            ].map((h) => (
              <th
                key={h}
                className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order, idx) => (
            <tr
              key={order.id}
              className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors"
            >
              <td className="px-5 py-3.5 text-xs text-slate-500">{idx + 1}</td>
              <td className="px-5 py-3.5 font-mono text-xs text-blue-600 font-medium whitespace-nowrap">
                {order.id}
              </td>
              <td className="px-5 py-3.5 text-slate-600 text-xs">
                {order.site}
              </td>
              <td className="px-5 py-3.5 text-slate-700 text-xs font-medium whitespace-nowrap">
                {order.service}
              </td>
              <td className="px-5 py-3.5 text-slate-800 text-xs font-semibold whitespace-nowrap">
                {order.total}
              </td>
              <td className="px-5 py-3.5 text-slate-600 text-xs whitespace-nowrap">
                {order.valetDate}
              </td>
              <td className="px-5 py-3.5 text-slate-600 text-xs whitespace-nowrap">
                {order.orderTimeFrom}
              </td>
              <td className="px-5 py-3.5">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[order.status] ?? "bg-slate-100 text-slate-600"}`}
                >
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </td>
               <td className="px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onView(order)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition cursor-pointer"
                  >
                    <RiEyeLine className="w-3.5 h-3.5" /> View
                  </button>
                  {["cancelled", "canceled", "no_show", "refunded"].includes(order.status) ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 bg-slate-50 cursor-not-allowed select-none">
                      <RiProhibitedLine className="w-3.5 h-3.5" /> Cancel
                    </span>
                  ) : order.is_cancel ? (
                    order.status === "confirmed" ? (
                      cancellingOrderId === order.rawId ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-400 bg-slate-100 cursor-not-allowed select-none">
                          <RiLoader4Line className="w-3.5 h-3.5 animate-spin" /> Cancelling
                        </span>
                      ) : (
                        <button
                          onClick={() => onCancel(order)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-red-500 bg-red-50 hover:bg-red-100 transition cursor-pointer"
                        >
                          <RiProhibitedLine className="w-3.5 h-3.5" /> Cancel
                        </button>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-300 bg-slate-50 cursor-not-allowed select-none">
                        <RiProhibitedLine className="w-3.5 h-3.5" /> Cancel
                      </span>
                    )
                  ) : (
                    <button
                      onClick={() => onShowRules(order)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-500 bg-slate-50 hover:bg-slate-100 transition cursor-pointer"
                    >
                      <RiProhibitedLine className="w-3.5 h-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </div>
  );
}

// ─── Loading / Error ──────────────────────────────────────────────────────────

function TableSkeleton() {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
      <RiLoader4Line className="w-8 h-8 animate-spin" />
      <p className="text-sm font-medium">Loading orders…</p>
    </div>
  );
}

function TableError({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-red-400">
      <RiAlertLine className="w-8 h-8" />
      <p className="text-sm font-medium">{error}</p>
      <button
        onClick={onRetry}
        className="px-4 py-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 text-xs font-semibold transition cursor-pointer"
      >
        Try again
      </button>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

interface SidebarProps {
  activePage: PageView;
  navigate: (p: PageView) => void;
  initials: string;
  name: string;
  email: string;
  handleSignOut: () => void;
}

function Sidebar({
  activePage,
  navigate,
  initials,
  name,
  email,
  handleSignOut,
}: SidebarProps) {
  return (
    <aside className="flex flex-col h-full bg-white border-r border-slate-100 w-64 shrink-0">
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {NAV.map(({ id, label, icon }) => {
          const active = activePage === id;
          return (
            <button
              key={id}
              onClick={() => navigate(id as PageView)}
              className={`w-full cursor-pointer flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${active ? "bg-blue-600 text-white shadow-sm shadow-blue-200" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}
            >
              {icon}
              {label}
            </button>
          );
        })}
        <Link
          href="/delete-account"
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all"
        >
          <RiProhibitedLine className="w-5 h-5" />
          Delete Account
        </Link>
      </nav>
     
    </aside>
  );
}

import type { CustomerProfileData } from "@/lib/api/types/api";

// ─── Shared table props ───────────────────────────────────────────────────────

interface SharedTableProps {
  orders: Order[];
  loading: boolean;
  isError: boolean;
  onRetry: () => void;
  onCancelConfirmed: () => void;
}

// ─── Dashboard sub-page ───────────────────────────────────────────────────────

function DashboardPage({
  initials,
  email,
  orders,
  loading,
  isError,
  onRetry,
  onCancelConfirmed,
  profile,
}: SharedTableProps & { initials: string; email: string; profile?: CustomerProfileData }) {
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null);
  const [rulesOrder, setRulesOrder] = useState<Order | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | number | null>(null);

  const totalOrders = profile?.total_orders ?? orders.length;
  const totalExpense = orders
    .filter((o) => o.status === "confirmed" || o.status === "no_show")
    .reduce((s, o) => s + parseFloat(o.total.replace("€", "")), 0);
  const totalConfirmed = orders.filter((o) => o.status === "confirmed").length;
  const totalCompleted = orders.filter((o) => o.status === "completed" || o.status === "done").length;
  const totalCancelled = orders.filter((o) => o.status === "cancelled" || o.status === "canceled").length;

  const STATS = [
    {
      label: "Total Orders",
      value: String(totalOrders),
      sub: "All time",
      bg: "bg-blue-50",
      icon: <RiFileList3Line className="w-5 h-5 text-blue-500" />,
    },
    {
      label: "Total Expense",
      value: `€${totalExpense.toFixed(2)}`,
      sub: "Confirmed + No Show",
      bg: "bg-emerald-50",
      icon: <RiCheckLine className="w-5 h-5 text-emerald-500" />,
    },
    {
      label: "Confirmed",
      value: String(totalConfirmed),
      sub: "Active orders",
      bg: "bg-blue-50",
      icon: <RiCheckLine className="w-5 h-5 text-blue-500" />,
    },
    {
      label: "Completed",
      value: String(totalCompleted),
      sub: "Delivered orders",
      bg: "bg-emerald-50",
      icon: <RiCheckLine className="w-5 h-5 text-emerald-500" />,
    },
    {
      label: "Cancelled",
      value: String(totalCancelled),
      sub: "Cancelled orders",
      bg: "bg-red-50",
      icon: <RiProhibitedLine className="w-5 h-5 text-red-500" />,
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Welcome back, {initials}
        </h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Signed in as{" "}
          <span className="text-blue-600 font-medium">{email}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
        {STATS.map(({ label, value, sub, bg, icon }) => (
          <div
            key={label}
            className={`${bg} rounded-2xl p-5 border border-white shadow-sm`}
          >
            <div className="mb-3">{icon}</div>
            <p className="text-2xl font-bold text-slate-800 mb-0.5">{value}</p>
            <p className="text-xs font-semibold text-slate-600">{label}</p>
            {/* <p className="text-[11px] text-slate-400 mt-0.5">{sub}</p> */}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800 text-sm">My Orders</h3>
          {!loading && !isError && (
            <span className="text-xs text-blue-600 font-medium">
              {orders.length} orders
            </span>
          )}
        </div>
        {loading && <TableSkeleton />}
        {!loading && isError && (
          <TableError error="Failed to load orders." onRetry={onRetry} />
        )}
        {!loading && !isError && (
          <OrdersTable
            orders={orders}
            onView={setViewOrder}
            onCancel={(o) => { setCancelOrder(o); setCancellingOrderId(o.rawId); }}
            onShowRules={setRulesOrder}
            cancellingOrderId={cancellingOrderId}
          />
        )}
      </div>

      {viewOrder && (
        <ViewModal order={viewOrder} onClose={() => setViewOrder(null)} />
      )}
      {cancelOrder && (
        <CancelModal
          order={cancelOrder}
          onClose={() => { setCancelOrder(null); setCancellingOrderId(null); }}
          onConfirmed={onCancelConfirmed}
        />
      )}
      {rulesOrder && (
        <CancellationRulesModal
          order={rulesOrder}
          onClose={() => setRulesOrder(null)}
        />
      )}
    </div>
  );
}

// ─── Profile sub-page ─────────────────────────────────────────────────────────

function ProfilePage({
  email,
  initials,
  profile,
  profileLoading,
  onSaved,
}: {
  email: string;
  initials: string;
  profile?: CustomerProfileData;
  profileLoading?: boolean;
  onSaved?: () => void;
}) {
  const [updateProfile, { isLoading: saving }] = useUpdateCustomerProfileMutation();
  const [uploadPhoto, { isLoading: uploading }] = useUploadProfilePhotoMutation();

  const userName = profile?.user?.name ?? "";
  const userPhone = profile?.user?.phone ?? "";
  const userAddress = profile?.user?.address ?? "";
  const userPhoto = profile?.user?.photo ?? null;

  const [name, setName] = useState(userName);
  const [phone, setPhone] = useState(userPhone);
  const [address, setAddress] = useState(userAddress);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saveMsg, setSaveMsg] = useState<"success" | "error" | null>(null);
  const [saveError, setSaveError] = useState<string>("");
  const [photoMsg, setPhotoMsg] = useState<"success" | "error" | null>(null);

  useEffect(() => {
    setName(userName);
    setPhone(userPhone);
    setAddress(userAddress);
  }, [userName, userPhone, userAddress]);

  async function handleSave() {
    setSaveMsg(null);
    setSaveError("");
    try {
      await updateProfile({ name, phone, address }).unwrap();
      setSaveMsg("success");
      onSaved?.();
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to update profile. Please try again.";
      setSaveError(msg);
      setSaveMsg("error");
    }
  }

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const blobUrl = URL.createObjectURL(file);
    setPreviewUrl(blobUrl);
    setPhotoMsg(null);

    try {
      await uploadPhoto(file).unwrap();
      setPhotoMsg("success");
      URL.revokeObjectURL(blobUrl);
      setPreviewUrl(null);
      onSaved?.();
    } catch {
      setPhotoMsg("error");
      URL.revokeObjectURL(blobUrl);
      setPreviewUrl(null);
    }
  }

  const displayPhoto = previewUrl || userPhoto;

  if (profileLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
        <RiLoader4Line className="w-8 h-8 animate-spin" />
        <p className="text-sm font-medium">Loading profile…</p>
      </div>
    );
  }

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Your Profile</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage your personal information.
        </p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex items-center gap-5">
        <div className="relative shrink-0">
          {displayPhoto ? (
            <img
              src={displayPhoto}
              alt={name || "Profile"}
              className="w-16 h-16 rounded-2xl object-cover"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-2xl font-bold">
              {initials}
            </div>
          )}
          <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-blue-600 hover:bg-blue-700 flex items-center justify-center cursor-pointer shadow-md transition">
            {uploading ? (
              <RiLoader4Line className="w-3.5 h-3.5 text-white animate-spin" />
            ) : (
              <RiCameraLine className="w-3.5 h-3.5 text-white" />
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoChange}
              disabled={uploading}
            />
          </label>
        </div>
        <div>
          <p className="font-bold text-slate-800 text-base">{name || email}</p>
          <p className="text-sm text-slate-500">{email}</p>
          <span className="inline-block mt-1 text-xs bg-blue-100 text-blue-700 font-semibold px-2.5 py-0.5 rounded-full">
            Customer
          </span>
        </div>
      </div>
      {photoMsg === "success" && (
        <p className="text-xs text-emerald-600 font-medium">Photo updated successfully.</p>
      )}
      {photoMsg === "error" && (
        <p className="text-xs text-red-500 font-medium">Failed to upload photo. Please try again.</p>
      )}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Email
          </label>
          <input
            type="email"
            value={email}
            disabled
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-400 bg-slate-100 cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Phone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your phone number"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-slate-50"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            Address
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your address"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-slate-50"
          />
        </div>
        {saveMsg === "success" && (
          <p className="text-xs text-emerald-600 font-medium">Profile updated successfully.</p>
        )}
        {saveMsg === "error" && (
          <p className="text-xs text-red-500 font-medium">{saveError || "Failed to update profile. Please try again."}</p>
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-sm font-semibold transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
        >
          {saving ? (
            <>
              <RiLoader4Line className="w-4 h-4 animate-spin" /> Saving…
            </>
          ) : (
            "Save Changes"
          )}
        </button>
      </div>
    </div>
  );
}

function GiftVoucherOrdersPage({
  vouchers,
  loading,
  isError,
  onRetry,
}: {
  vouchers: CustomerVoucher[];
  loading: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="max-w-5xl space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Gift Vouchers</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          View the gift vouchers associated with your account.
        </p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        {loading && <TableSkeleton />}
        {!loading && isError && (
          <TableError error="Failed to load gift vouchers." onRetry={onRetry} />
        )}
        {!loading && !isError && vouchers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <FiGift className="mb-3 h-10 w-10 opacity-40" />
            <p className="text-sm font-medium">No gift vouchers found</p>
          </div>
        )}
        {!loading && !isError && vouchers.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  {[
                    "Gift Voucher",
                    "Code",
                    "Recipient",
                    "Price",
                    "Available Balance",
                    "Status",
                    "Date",
                  ].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        {heading}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {vouchers.map((voucher) => {
                  const status = voucher.paid ? "Paid" : voucher.status || "Pending";
                  const price = Number(voucher.voucher?.amount);
                  const availableBalance = Number(voucher.remaining_balance);
                  const dateValue = voucher.created_at || voucher.updated_at;
                  const parsedDate = dateValue ? new Date(dateValue) : null;
                  const date =
                    parsedDate && !Number.isNaN(parsedDate.getTime())
                      ? parsedDate.toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "—";

                  return (
                    <tr
                      key={voucher.id}
                      className="border-b border-slate-50 transition-colors hover:bg-slate-50/60"
                    >
                      <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                        {voucher.voucher?.name || "Gift Voucher"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs text-blue-600">
                        {voucher.unique_code || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {voucher.recipient_name || voucher.recipient_email || "—"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold text-slate-800">
                        {voucher.voucher?.amount != null && Number.isFinite(price)
                          ? `€${price.toFixed(2)}`
                          : "—"}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs font-semibold text-slate-800">
                        {voucher.remaining_balance != null && Number.isFinite(availableBalance)
                          ? `€${availableBalance.toFixed(2)}`
                          : "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-600">
                          {status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-xs text-slate-600">
                        {date}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Orders sub-page ──────────────────────────────────────────────────────────

function OrdersPage({
  orders,
  loading,
  isError,
  onRetry,
  onCancelConfirmed,
}: SharedTableProps) {
  const [filter, setFilter] = useState<
    "All" | "confirmed" | "pending" | "cancelled" | "refunded"
  >("All");
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [cancelOrder, setCancelOrder] = useState<Order | null>(null);
  const [rulesOrder, setRulesOrder] = useState<Order | null>(null);
  const [cancellingOrderId, setCancellingOrderId] = useState<string | number | null>(null);

  const filtered =
    filter === "All" ? orders : orders.filter((o) => o.status === filter);

  const pills = [
    { label: "All", count: orders.length },
    {
      label: "confirmed",
      count: orders.filter((o) => o.status === "confirmed" || o.status === "completed" || o.status === "done").length,
    },
    {
      label: "pending",
      count: orders.filter((o) => o.status === "pending").length,
    },
    {
      label: "cancelled",
      count: orders.filter((o) => o.status === "cancelled" || o.status === "canceled").length,
    },
    {
      label: "refunded",
      count: orders.filter((o) => o.status === "refunded").length,
    },
  ] as const;

  return (
    <div className="max-w-5xl space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-800">Orders</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Track and manage all your orders.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {pills.map(({ label, count }) => (
          <button
            key={label}
            onClick={() => setFilter(label as typeof filter)}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer
              ${filter === label ? "bg-blue-600 text-white border-blue-600" : "bg-white text-slate-600 border-slate-200 hover:border-blue-400 hover:text-blue-600"}`}
          >
            {label.charAt(0).toUpperCase() + label.slice(1)}
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${filter === label ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}
            >
              {count}
            </span>
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading && <TableSkeleton />}
        {!loading && isError && (
          <TableError error="Failed to load orders." onRetry={onRetry} />
        )}
        {!loading && !isError && (
          <>
            <OrdersTable
              orders={filtered}
              onView={setViewOrder}
              onCancel={(o) => { setCancelOrder(o); setCancellingOrderId(o.rawId); }}
              onShowRules={setRulesOrder}
              cancellingOrderId={cancellingOrderId}
            />
            <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-between">
              <p className="text-xs text-slate-400">
                Showing {filtered.length} of {orders.length} orders
              </p>
              <div className="flex gap-1">
                <button className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition cursor-pointer">
                  <RiArrowLeftSLine className="w-4 h-4" /> Prev
                </button>
                <button className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition cursor-pointer">
                  Next <RiArrowRightSLine className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {viewOrder && (
        <ViewModal order={viewOrder} onClose={() => setViewOrder(null)} />
      )}
      {cancelOrder && (
        <CancelModal
          order={cancelOrder}
          onClose={() => { setCancelOrder(null); setCancellingOrderId(null); }}
          onConfirmed={onCancelConfirmed}
        />
      )}
      {rulesOrder && (
        <CancellationRulesModal
          order={rulesOrder}
          onClose={() => setRulesOrder(null)}
        />
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function UserDashboardPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const { token, user, isAuthenticated } = useSelector(
    (s: RootState) => s.customerAuth,
  );

  const [activePage, setActivePage] = useState<PageView>("dashboard");
  const [sideOpen, setSideOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && (!isAuthenticated || !token)) router.replace("/user-login");
  }, [mounted, isAuthenticated, token, router]);

  const {
    data: rawOrders,
    isLoading: ordersLoading,
    isError: ordersIsError,
    refetch: refetchOrders,
  } = useGetCustomerOrdersQuery(undefined, {
    skip: !isAuthenticated || !token,
    pollingInterval: 30000,
    refetchOnMountOrArgChange: true,
  });

  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => {
    if (rawOrders) setOrders(rawOrders.map(mapOrder));
  }, [rawOrders]);

  const {
    data: profile,
    isLoading: profileLoading,
    refetch: refetchProfile,
  } = useGetCustomerProfileQuery(undefined, {
    skip: !isAuthenticated || !token,
  });

  const {
    data: customerVouchers = [],
    isLoading: vouchersLoading,
    isError: vouchersIsError,
    refetch: refetchVouchers,
  } = useGetCustomerVouchersQuery(undefined, {
    skip: !isAuthenticated || !token || activePage !== "gift-vouchers",
    refetchOnMountOrArgChange: true,
  });

  const email = profile?.user?.email ?? (user as { email?: string } | null)?.email ?? "";
  const profileName = profile?.user?.name ?? "";
  const initials = profileName
    ? profileName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : email ? email.slice(0, 2).toUpperCase() : "??";

  function handleSignOut() {
    dispatch(customerLogout());
    router.push("/");
  }

  function navigate(p: PageView) {
    setActivePage(p);
    setSideOpen(false);
  }

  function handleCancelConfirmed() {
    refetchOrders();
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await Promise.all([refetchOrders(), refetchProfile(), refetchVouchers()]);
    } finally {
      setRefreshing(false);
    }
  }

  const sharedTableProps: SharedTableProps = {
    orders,
    loading: ordersLoading,
    isError: ordersIsError,
    onRetry: refetchOrders,
    onCancelConfirmed: handleCancelConfirmed,
  };

  if (!mounted || !isAuthenticated || !token) return null;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex flex-col h-full">
        <Sidebar
          activePage={activePage}
          navigate={navigate}
          initials={initials}
          name={profileName}
          email={email}
          handleSignOut={handleSignOut}
        />
      </div>

      {/* Mobile overlay */}
      {sideOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSideOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div
        className={`fixed top-0 left-0 h-full z-40 lg:hidden transition-transform duration-300 ${sideOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <Sidebar
          activePage={activePage}
          navigate={navigate}
          initials={initials}
          name={profileName}
          email={email}
          handleSignOut={handleSignOut}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b border-slate-100 px-4 lg:px-8 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 transition cursor-pointer"
              onClick={() => setSideOpen(!sideOpen)}
            >
              {sideOpen ? (
                <RiCloseLine className="w-6 h-6" />
              ) : (
                <RiMenuLine className="w-6 h-6" />
              )}
            </button>
            <h1 className="text-base lg:text-lg font-bold text-slate-800 capitalize">
              {activePage === "gift-vouchers" ? "Gift Vouchers" : activePage}
            </h1>
          </div>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 active:scale-[0.97] transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <RiRefreshLine className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>

        </header>

        <main className="flex-1 overflow-y-auto px-4 lg:px-8 py-6">
          {activePage === "profile" && (
            <ProfilePage
              email={email}
              initials={initials}
              profile={profile}
              profileLoading={profileLoading}
              onSaved={refetchProfile}
            />
          )}
          {activePage === "orders" && <OrdersPage {...sharedTableProps} />}
          {activePage === "gift-vouchers" && (
            <GiftVoucherOrdersPage
              vouchers={customerVouchers}
              loading={vouchersLoading}
              isError={vouchersIsError}
              onRetry={refetchVouchers}
            />
          )}
          {activePage === "dashboard" && (
            <DashboardPage
              initials={initials}
              email={email}
              profile={profile}
              {...sharedTableProps}
            />
          )}
        </main>
      </div>
    </div>
  );
}