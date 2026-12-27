"use client";

import { useGetSitesQuery } from "@/lib/redux/api/sitesApi";
import { useGetVouchersQuery } from "@/lib/redux/api/vouchersApi";
import { useGetSiteByDateQuery } from "@/lib/redux/api/siteDetailsApi";
import { useGetTypesQuery } from "@/lib/redux/api/typesApi";
import { useGetTimeSlotsQuery } from "@/lib/redux/api/timeSlotsApi";
import TimeSlotsDropdown from "@/components/shared/TimeSlotsDropdown";
import { store } from "@/lib/redux/store";
import { ComponentConfig } from "@measured/puck";
import { useState, useRef, useEffect } from "react";
import { Provider } from "react-redux";
import Select, { StylesConfig, GroupBase } from "react-select";
import Calendar from "react-calendar";
import {
  MapPin,
  Calendar as CalendarIcon,
  ChevronDown,
  Ticket,
  Loader2,
  X,
  Timer,
  Star,
  Info,
  CheckCircle2,
  ChevronUp,
  Car,
} from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useItemListTracking } from "@/lib/analytics/hooks";
import { serviceItem, trackSelectItem, voucherItem } from "@/lib/analytics/ecommerce";

const SERVICES_LIST = { id: "booking_search_services", name: "Booking search - services" };
const VOUCHERS_LIST = { id: "booking_search_vouchers", name: "Booking search - gift vouchers" };
import { headingTagField, resolveHeadingTag, type HeadingTag } from "@/components/puck/shared/headingTag";

import { altText } from "@/components/puck/shared/imageAlt";
// ─── Types ────────────────────────────────────────────────────────────────────

interface ApiSite {
  id: number;
  name: string;
  slug: string;
  navigation_title?: string;
  closed_dates?: string[];
}
interface ApiLocation {
  id: number;
  name: string;
  url_prefix?: string;
  sites: ApiSite[];
}
interface ApiProduct {
  id: number;
  name: string;
  description?: string;
  category?: string;
  features?: string;
}
interface ApiGiftVoucher {
  id: number;
  name: string;
  price: number;
  balance?: number;
  duration?: number;
  image?: string | null;
  video?: string | null;
  type?: string;
  product?: ApiProduct;
  sites?: { id: number; name: string }[];
}
interface ApiSiteProduct {
  id: number;
  name: string;
  price: number;
  duration?: number;
  type?: string;
  image?: string | null;
  product?: {
    id: number;
    description?: string;
    category?: string;
    image?: string | null;
    features?: string;
  };
}
interface ApiVehicleType {
  id: number;
  name: string;
}
interface SiteOption {
  value: number;
  label: string;
  siteName: string;
}
interface SiteGroup {
  label: string;
  options: SiteOption[];
}
interface TypeOption {
  value: string;
  label: string;
}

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

// ─── Schedule Helper ──────────────────────────────────────────────────────────

const DAY_KEYS: { key: keyof ApiSchedule; label: string }[] = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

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

// ─── Parse features string into list ─────────────────────────────────────────

function parseFeatures(features?: string): string[] {
  if (!features) return [];
  return features
    .split("/")
    .map((f) => f.trim())
    .filter(Boolean);
}

// ─── Service Features Panel ───────────────────────────────────────────────────

function ServiceFeaturesPanel({
  product,
  onClose,
}: {
  product: ApiSiteProduct;
  onClose: () => void;
}) {
  const features = parseFeatures(product.product?.features);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, []);

  return (
    <div
      ref={panelRef}
      className="rounded-2xl border border-blue-200 bg-blue-50/60 overflow-hidden transition-all duration-300"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(-8px)",
        transition: "opacity 0.28s ease, transform 0.28s ease",
      }}
    >
      <div className="flex items-center justify-between px-5 py-3 bg-[#1F3A8A] rounded-t-2xl">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-white/80" />
          <span className="text-white font-bold text-sm tracking-wide">
            {product.name} — Service Details
          </span>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-3.5 h-3.5 text-white" />
        </button>
      </div>

      <div className="px-5 py-4">
        {product.product?.description && (
          <p className="text-sm text-gray-600 mb-4 leading-relaxed">
            {product.product.description}
          </p>
        )}

        {features.length > 0 && (
          <>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
              What&apos;s Included
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {features.map((f, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-sm text-gray-700"
                  style={{
                    opacity: visible ? 1 : 0,
                    transform: visible ? "translateX(0)" : "translateX(-6px)",
                    transition: `opacity 0.3s ease ${i * 0.04}s, transform 0.3s ease ${i * 0.04}s`,
                  }}
                >
                  <CheckCircle2 className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                  <span className="leading-snug">{f}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Work Hours Modal ─────────────────────────────────────────────────────────

function WorkHoursModal({
  siteName,
  schedule,
  onClose,
}: {
  siteName: string;
  schedule: ApiSchedule;
  onClose: () => void;
}) {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });

  return (
    <div
      ref={backdropRef}
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.55)", backdropFilter: "blur(4px)" }}
    >
      <div
        className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden"
        style={{ animation: "modalIn 0.22s cubic-bezier(0.34,1.56,0.64,1) both" }}
      >
        <div className="bg-gradient-to-r from-[#1F3A8A] to-[#2563eb] px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
              <Timer className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white/70 text-xs font-medium uppercase tracking-widest">Working Hours</p>
              <h3 className="text-white font-bold text-base leading-tight">{siteName || "Our Location"}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 cursor-pointer rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition"
          >
            <X className="w-4 h-4 text-white" />
          </button>
        </div>
        <div className="px-6 py-5">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="text-left text-gray-400 font-semibold text-xs uppercase tracking-wider pb-3 w-1/3">Day</th>
                <th className="text-center text-gray-400 font-semibold text-xs uppercase tracking-wider pb-3 w-1/3">Opens</th>
                <th className="text-center text-gray-400 font-semibold text-xs uppercase tracking-wider pb-3 w-1/3">Closes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {DAY_KEYS.map(({ key, label }) => {
                const daySchedule = schedule[key];
                const isClosed = !daySchedule?.from || !daySchedule?.to;
                const isToday = label === today;
                return (
                  <tr key={label} className={isToday ? "bg-blue-50 rounded-xl" : ""}>
                    <td className="py-3 pr-2">
                      <span
                        className={`font-semibold text-[15px] ${isToday ? "text-[#1F3A8A]" : isClosed ? "text-gray-400" : "text-gray-800"
                          }`}
                      >
                        {label}
                      </span>
                      {isToday && (
                        <span className="ml-2 inline-block px-1.5 py-0.5 rounded-full bg-[#1F3A8A] text-white text-[9px] font-bold uppercase tracking-wider">
                          Today
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      {isClosed ? (
                        <span className="text-red-400 font-medium text-[14px]">Closed</span>
                      ) : (
                        <span className="text-gray-700 font-medium text-[14px]">
                          {normalizeTime(daySchedule?.from ?? null)}
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      {isClosed ? (
                        <span className="text-red-400 font-medium text-[14px]">—</span>
                      ) : (
                        <span className="text-gray-700 font-medium text-[14px]">
                          {normalizeTime(daySchedule?.to ?? null)}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-6 pb-5">
          <p className="text-center text-xs text-gray-500">
            Hours may vary on public holidays. Call ahead to confirm.
          </p>
        </div>
      </div>
      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.92) translateY(12px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}

// ─── react-select styles ──────────────────────────────────────────────────────

const selectStyles: StylesConfig<SiteOption, false, GroupBase<SiteOption>> = {
  control: (base, state) => ({
    ...base,
    borderRadius: "9999px",
    border: state.isFocused ? "1px solid #ef4444" : "1px solid #d1d5db",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(239,68,68,0.25)" : "none",
    paddingLeft: "1.25rem",
    paddingRight: "0.75rem",
    paddingTop: "0.5rem",
    paddingBottom: "0.5rem",
    fontSize: "16px",
    cursor: "pointer",
    backgroundColor: "#fff",
    "&:hover": { borderColor: "#ef4444" },
  }),
  placeholder: (base) => ({ ...base, color: "#111827", fontWeight: 500, fontSize: "16px" }),
  singleValue: (base) => ({ ...base, color: "#111827", fontWeight: 500, fontSize: "16px" }),
  input: (base) => ({ ...base, color: "#111827", fontSize: "16px" }),
  menu: (base) => ({
    ...base,
    borderRadius: "1rem",
    boxShadow: "0 20px 40px rgba(0,0,0,0.12)",
    border: "1px solid #f3f4f6",
    overflow: "hidden",
    zIndex: 50,
  }),
  menuList: (base) => ({ ...base, padding: "4px", maxHeight: "260px" }),
  group: (base) => ({ ...base, padding: 0 }),
  groupHeading: (base) => ({
    ...base,
    backgroundColor: "#0A4DA2",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: 800,
    padding: "6px 16px",
    borderRadius: "0.5rem",
    margin: "8px 0 4px",
    position: "sticky",
    top: 0,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected || state.isFocused ? "#fef2f2" : "transparent",
    color: state.isSelected ? "#0A4DA2" : "#000000",
    fontWeight: state.isSelected ? 700 : 500,
    fontSize: "16px",
    padding: "10px 16px",
    borderRadius: "0.5rem",
    cursor: "pointer",
  }),
  indicatorSeparator: () => ({ display: "none" }),
  clearIndicator: () => ({ display: "none" }),
  dropdownIndicator: () => ({ display: "none" }),
  valueContainer: (base) => ({ ...base, paddingLeft: "28px" }),
};

// ─── Vehicle Type Select styles ───────────────────────────────────────────────

const typeSelectStyles: StylesConfig<TypeOption, false> = {
  control: (base, state) => ({
    ...base,
    borderRadius: "9999px",
    border: state.isFocused ? "1px solid #ef4444" : "1px solid #d1d5db",
    boxShadow: state.isFocused ? "0 0 0 2px rgba(239,68,68,0.25)" : "none",
    paddingLeft: "1.25rem",
    paddingRight: "0.75rem",
    paddingTop: "0.5rem",
    paddingBottom: "0.5rem",
    fontSize: "16px",
    cursor: "pointer",
    backgroundColor: "#fff",
    "&:hover": { borderColor: "#ef4444" },
  }),
  placeholder: (base) => ({ ...base, color: "#111827", fontWeight: 500, fontSize: "16px" }),
  singleValue: (base) => ({ ...base, color: "#111827", fontWeight: 500, fontSize: "16px" }),
  input: (base) => ({ ...base, color: "#111827", fontSize: "16px" }),
  menu: (base) => ({
    ...base,
    borderRadius: "1rem",
    boxShadow: "0 20px 40px rgba(0,0,0,0.12)",
    border: "1px solid #f3f4f6",
    overflow: "hidden",
    zIndex: 50,
  }),
  menuList: (base) => ({ ...base, padding: "4px", maxHeight: "260px" }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected || state.isFocused ? "#fef2f2" : "transparent",
    color: state.isSelected ? "#0A4DA2" : "#000000",
    fontWeight: state.isSelected ? 700 : 500,
    fontSize: "16px",
    padding: "10px 16px",
    borderRadius: "0.5rem",
    cursor: "pointer",
  }),
  indicatorSeparator: () => ({ display: "none" }),
  clearIndicator: () => ({ display: "none" }),
  dropdownIndicator: () => ({ display: "none" }),
  valueContainer: (base) => ({ ...base, paddingLeft: "28px" }),
};

// ─── Service Card Component ───────────────────────────────────────────────────

function ServiceCard({
  sp,
  isSelected,
  onSelect,
  showInfoOpen,
  onToggleInfo,
}: {
  sp: ApiSiteProduct;
  isSelected: boolean;
  onSelect: () => void;
  showInfoOpen: boolean;
  onToggleInfo: () => void;
}) {
  const imageUrl = sp.product?.image ?? null;
  const hasFeatures = !!sp.product?.features;

  return (
    <div
      className={`relative group rounded-2xl border-2 transition-all duration-300 overflow-hidden flex flex-col ${isSelected
        ? "border-blue-500 shadow-xl ring-4 ring-blue-100"
        : "border-gray-200 hover:border-blue-300 hover:shadow-lg"
        }`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(); } }}
        className="cursor-pointer text-left flex flex-col flex-1 focus:outline-none"
      >
        <div className="relative w-full h-36 overflow-hidden bg-gradient-to-br from-[#1F3A8A] to-[#2563eb] shrink-0">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={altText(sp.name)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Star className="w-12 h-12 text-white/40" />
            </div>
          )}
          {sp.type && (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-1 rounded-[3px] bg-[#009E60] text-white text-[11px] font-semibold uppercase tracking-wide shadow-md z-10">
              <Car className="w-3 h-3" />
              {sp.type}
            </span>
          )}
          {isSelected && (
            <span className="absolute top-3 left-3 w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </span>
          )}
        </div>

        <div className="px-4 pt-4 pb-2 flex flex-col gap-1.5">
          <h3 className={`font-bold text-base leading-snug ${isSelected ? "text-blue-700" : "text-gray-900"}`}>
            {sp.name}
          </h3>
          <p className="text-xl font-black text-primary">
            €{sp.price.toFixed(2)}
          </p>
        </div>
      </div>

      {hasFeatures && (
        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleInfo();
            }}
            className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer border ${showInfoOpen
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white text-blue-700 border-blue-200 hover:bg-blue-50"
              }`}
          >
            <Info className="w-3.5 h-3.5" />
            See Service Info
            {showInfoOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Gift Voucher Card Component ──────────────────────────────────────────────

function GiftVoucherCard({
  voucher,
  isSelected,
  onSelect,
  showSitesOpen,
  onToggleSites,
}: {
  voucher: ApiGiftVoucher;
  isSelected: boolean;
  onSelect: () => void;
  showSitesOpen: boolean;
  onToggleSites: () => void;
}) {
  const imageUrl = voucher.image ?? null;
  const sites = voucher.sites ?? [];
  const showSites = showSitesOpen;

  return (
    <div
      className={`relative group rounded-2xl border-2 transition-all duration-300 overflow-hidden flex flex-col ${isSelected
        ? "border-blue-500 shadow-xl ring-4 ring-blue-100"
        : "border-gray-200 hover:border-blue-300 hover:shadow-lg"
        }`}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(); } }}
        className="cursor-pointer text-left flex flex-col flex-1 focus:outline-none"
      >
        <div className="relative w-full h-36 overflow-hidden bg-gradient-to-br from-[#1F3A8A] to-[#2563eb] shrink-0">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={altText(voucher.name)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Ticket className="w-12 h-12 text-white/40" />
            </div>
          )}
          {voucher.type && (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-1 rounded-[3px] bg-[#009E60] text-white text-[11px] font-semibold uppercase tracking-wide shadow-md z-10">
              <Car className="w-3 h-3" />
              {voucher.type}
            </span>
          )}
          {isSelected && (
            <span className="absolute top-3 left-3 w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </span>
          )}
          {!!voucher.balance && (
            <span className="absolute bottom-3 left-3 z-10 inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200 shadow-md">
              Value of service €{voucher.balance.toFixed(2)}
            </span>
          )}
        </div>

        <div className="px-4 pt-4 pb-2 flex flex-col gap-1.5">
          <h3 className={`font-bold text-base leading-snug ${isSelected ? "text-blue-700" : "text-gray-900"}`}>
            {voucher.name}
          </h3>
          <p className="text-xl font-black text-primary">
            €{Number(voucher.price).toFixed(2)}
          </p>
        </div>
      </div>

      {sites.length > 0 && (
        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSites();
            }}
            aria-expanded={showSites}
            className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer border ${showSites
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-white text-blue-700 border-blue-200 hover:bg-blue-50"
              }`}
          >
            Where to Redeem
            {showSites ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

        </div>
      )}
    </div>
  );
}

// ─── Voucher Sites Panel (below the cards, like ServiceFeaturesPanel) ────────

function VoucherSitesPanel({
  voucher,
  onClose,
}: {
  voucher: ApiGiftVoucher;
  onClose: () => void;
}) {
  const sites = voucher.sites ?? [];
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 10);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (panelRef.current) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, []);

  return (
    <div
      ref={panelRef}
      className="rounded-2xl border border-blue-200 bg-blue-50/60 overflow-hidden transition-all duration-300"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(-8px)",
        transition: "opacity 0.28s ease, transform 0.28s ease",
      }}
    >
      <div className="flex items-center justify-between px-5 py-3 bg-[#1F3A8A] rounded-t-2xl">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-white/80" />
          <span className="text-white font-bold text-sm tracking-wide">
            {voucher.name} — Redeemable Sites
          </span>
          <span className="inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-white px-1.5 text-[10px] font-bold text-[#1F3A8A]">
            {sites.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-3.5 h-3.5 text-white" />
        </button>
      </div>

      <div className="px-5 py-4">
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">
          This voucher can be redeemed at {sites.length} site{sites.length !== 1 ? "s" : ""}
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {sites.map((site, i) => (
            <li
              key={site.id}
              className="flex items-start gap-2 text-sm text-gray-700"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateX(0)" : "translateX(-6px)",
                transition: `opacity 0.3s ease ${i * 0.04}s, transform 0.3s ease ${i * 0.04}s`,
              }}
            >
              <MapPin className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
              <span className="leading-snug">{site.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// ─── Puck Config ──────────────────────────────────────────────────────────────

interface BookingSearchProps {
  title: string;
  titleTag?: HeadingTag;
  subtitle: string;
}

export const BookingSearchConfig: ComponentConfig<BookingSearchProps> = {
  label: "Booking Search",
  fields: {
    title: { type: "text", label: "Section Title" },
    titleTag: headingTagField,
    subtitle: { type: "text", label: "Section Subtitle" },
  },
  defaultProps: {
    title: "Book Your Service",
    titleTag: "h1",
    subtitle: "Professional car care at your convenience",
  },
  render: ({ title, titleTag, subtitle }) => (
    <Provider store={store}>
      <BookingSearchComponent title={title} titleTag={titleTag} subtitle={subtitle} />
    </Provider>
  ),
};

// ─── Main Component ───────────────────────────────────────────────────────────

function BookingSearchComponent({ title, titleTag, subtitle }: BookingSearchProps) {
  const TitleEl = resolveHeadingTag(titleTag, "h1");
  // First word gets the yellow highlight, the rest is red (keeps the original design).
  const [titleFirst, ...titleRestParts] = (title?.trim() || "Book Your Service").split(/\s+/);
  const titleRest = titleRestParts.join(" ");
  const router = useRouter();

  const { data, isLoading, error } = useGetSitesQuery(null);
  const locations: ApiLocation[] = data?.data?.locations ?? [];
  const { data: vouchersData } = useGetVouchersQuery();
  // Map /vouchers response to the card shape (only active vouchers)
  const giftVouchers: ApiGiftVoucher[] = (vouchersData?.data ?? [])
    .filter((v) => v.status === "active")
    .map((v) => ({
      id: v.id,
      name: v.name,
      price: parseFloat(v.amount),
      balance: parseFloat(v.balance) || 0,
      image: v.thumbnail,
      sites: v.sites.map((s) => ({ id: s.id, name: s.name })),
    }));
  const vouchersHaveTypes = giftVouchers.some((v) => !!v.type);

  const { data: typesData, isLoading: typesLoading } = useGetTypesQuery(undefined);
  const vehicleTypes: ApiVehicleType[] = typesData?.data ?? [];

  const [activeTab, setActiveTab] = useState<"valet" | "vouchers">("valet");
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(null);
  const [selectedSiteName, setSelectedSiteName] = useState("");
  const [selectedDisplayName, setSelectedDisplayName] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [selectedVoucherId, setSelectedVoucherId] = useState<number | null>(null);
  const [selectedVehicleType, setSelectedVehicleType] = useState<string | null>(null);
  const [selectedVoucherVehicleType, setSelectedVoucherVehicleType] = useState<string | null>(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showWorkHours, setShowWorkHours] = useState(false);
  const [openInfoProductId, setOpenInfoProductId] = useState<number | null>(null);
  const [openSitesVoucherId, setOpenSitesVoucherId] = useState<number | null>(null);
  const [isSiteFirstLoad, setIsSiteFirstLoad] = useState(false);
  const prevSiteIdRef = useRef<number | null>(null);
  const calendarRef = useRef<HTMLDivElement>(null);

  const formatDateISO = (d: Date): string => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const entryDate = selectedDate ? formatDateISO(selectedDate) : formatDateISO(new Date());

  const { data: siteData, isLoading: siteLoading, isFetching: siteFetching } =
    useGetSiteByDateQuery(
      { siteId: selectedSiteId?.toString() ?? "", entryDate },
      { skip: !selectedSiteId }
    );

  const {
    data: timeSlotsData,
    isLoading: timeSlotsLoading,
    isFetching: timeSlotsFetching,
  } = useGetTimeSlotsQuery(
    { siteId: selectedSiteId?.toString() ?? "", entryDate },
    { skip: !selectedSiteId }
  );

  const timeSlots: string[] = timeSlotsData?.data?.time_slots ?? [];

  const siteProducts: ApiSiteProduct[] = (siteData as any)?.data?.site_products ?? [];
  const closedDates: string[] = (siteData as any)?.data?.site?.closed_dates ?? [];
  const siteSchedule: ApiSchedule = (siteData as any)?.data?.site?.schedule ?? {};
  // Only close booking for the currently selected site
  const loadedSite = (siteData as any)?.data?.site;
  const isSiteClosed =
    !!selectedSiteId && loadedSite?.id === selectedSiteId && loadedSite?.is_bookable === false;

  const daySchedule = getScheduleForDate(siteSchedule, selectedDate ?? new Date());
  const timeMin = normalizeTime(daySchedule?.from ?? null);
  const timeMax = normalizeTime(daySchedule?.to ?? null);
  const isDayClosed = !timeMin || !timeMax;

  const filteredProducts: ApiSiteProduct[] = selectedVehicleType
    ? siteProducts.filter((sp) => sp.type?.toLowerCase() === selectedVehicleType.toLowerCase())
    : siteProducts;

  const filteredVouchers: ApiGiftVoucher[] = selectedVoucherVehicleType
    ? giftVouchers.filter(
      (v) => v.type?.toLowerCase() === selectedVoucherVehicleType.toLowerCase()
    )
    : giftVouchers;

  // ── Analytics: services of the chosen site / the voucher catalogue ───────
  const toServiceItem = (p: ApiSiteProduct) =>
    serviceItem({
      productId: p.product?.id ?? p.id,
      name: p.name,
      category: p.product?.category,
      variantType: p.type,
      siteId: selectedSiteId,
      price: p.price,
    });
  const toVoucherItem = (v: ApiGiftVoucher) =>
    voucherItem({ voucherId: v.id, name: v.name, price: v.price, category: v.product?.category });
  useItemListTracking(SERVICES_LIST.id, SERVICES_LIST.name, siteProducts.map(toServiceItem), activeTab === "valet" && !!selectedSiteId && !siteFetching);
  useItemListTracking(VOUCHERS_LIST.id, VOUCHERS_LIST.name, giftVouchers.map(toVoucherItem), activeTab === "vouchers");

  useEffect(() => {
    if (selectedSiteId !== prevSiteIdRef.current) {
      setIsSiteFirstLoad(true);
      prevSiteIdRef.current = selectedSiteId;
    }
  }, [selectedSiteId]);

  useEffect(() => {
    if (!siteLoading && !siteFetching && isSiteFirstLoad) {
      setIsSiteFirstLoad(false);
    }
  }, [siteLoading, siteFetching]);

  // Reset time when date or site changes
  useEffect(() => {
    setSelectedTime("");
  }, [entryDate, selectedSiteId]);

  useEffect(() => {
    if (selectedProductId !== null) {
      const stillVisible = filteredProducts.some((p) => p.id === selectedProductId);
      if (!stillVisible) {
        setSelectedProductId(null);
        setOpenInfoProductId(null);
      }
    }
  }, [selectedVehicleType, siteProducts]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (calendarRef.current && !calendarRef.current.contains(e.target as Node))
        setShowCalendar(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const showServiceLoader = isSiteFirstLoad && (siteLoading || siteFetching);
  const isLoadingTimeSlots = timeSlotsLoading || timeSlotsFetching;

  const groupedOptions: SiteGroup[] = locations.map((loc) => ({
    label: loc.name,
    options: loc.sites.map((site) => ({
      value: site.id,
      label: site.navigation_title || site.name,
      siteName: site.name,
    })),
  }));

  const typeOptions: TypeOption[] = vehicleTypes.map((t) => ({
    value: t.name,
    label: t.name,
  }));

  const warningToast = (msg: string) => {
    toast(msg, {
      icon: "⚠️",
      style: {
        borderRadius: "9999px",
        background: "#111827",
        color: "#fff",
        fontWeight: 500,
        fontSize: "0.875rem",
        padding: "12px 20px",
      },
    });
  };

  const handleLocationSelect = (option: SiteOption | null) => {
    if (!option) {
      setSelectedSiteId(null);
      setSelectedSiteName("");
      setSelectedDisplayName("");
      setSelectedProductId(null);
      setSelectedDate(null);
      setSelectedTime("");
      setOpenInfoProductId(null);
      return;
    }
    setSelectedSiteId(option.value);
    setSelectedSiteName(option.siteName);
    setSelectedDisplayName(option.label);
    setSelectedProductId(null);
    setSelectedDate(null);
    setSelectedTime("");
    setOpenInfoProductId(null);
  };

  const handleVehicleTypeSelect = (option: TypeOption | null) => {
    setSelectedVehicleType(option ? option.value : null);
    setOpenInfoProductId(null);
  };

  const handleDateChange = (value: Date) => {
    setSelectedDate(value);
    setSelectedTime("");
    setShowCalendar(false);
  };

  const handleBookNow = () => {
    if (!selectedSiteId) { toast.error("Please select a location first."); return; }
    if (!selectedDate || !selectedTime) { toast.error("Please select a date and time."); return; }
    if (!selectedProductId) { warningToast("Please select a service before continuing."); return; }

    const product = siteProducts.find((p) => p.id === selectedProductId);
    if (product) {
      trackSelectItem(SERVICES_LIST.id, SERVICES_LIST.name, {
        ...toServiceItem(product),
        index: siteProducts.indexOf(product),
      });
    }
    const params = new URLSearchParams({
      siteId: selectedSiteId.toString(),
      siteName: selectedSiteName,
      productId: selectedProductId.toString(),
      productName: product?.name ?? "",
      productPrice: product?.price?.toString() ?? "",
      productDuration: product?.duration?.toString() ?? "",
      productDescription: product?.product?.description ?? "",
      productImage: product?.product?.image ?? "",
      date: formatDateISO(selectedDate),
      time: selectedTime,
    });
    router.push(`/booking/valet?${params.toString()}`);
  };

  const handleBuyVoucher = () => {
    if (!selectedVoucherId) { warningToast("Please select a voucher first."); return; }
    const voucher = giftVouchers.find((v) => v.id === selectedVoucherId);
    if (!voucher) return;
    trackSelectItem(VOUCHERS_LIST.id, VOUCHERS_LIST.name, {
      ...toVoucherItem(voucher),
      index: giftVouchers.indexOf(voucher),
    });
    const params = new URLSearchParams({
      voucherId: voucher.id.toString(),
      voucherName: voucher.name,
      voucherPrice: voucher.price.toString(),
      voucherDescription: voucher.product?.description ?? "",
      voucherCategory: voucher.product?.category ?? "",
    });
    router.push(`/gift-voucher?${params.toString()}`);
  };

  const formatDateDisplay = (d: Date | null): string =>
    d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

  const tileDisabled = ({ date }: { date: Date }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) return true;
    return closedDates.includes(formatDateISO(date));
  };

  const voucherReady = !!selectedVoucherId;

  const handleToggleInfo = (productId: number) => {
    setOpenInfoProductId((prev) => (prev === productId ? null : productId));
  };

  const openInfoProduct = filteredProducts.find((sp) => sp.id === openInfoProductId) ?? null;
  const openSitesVoucher = filteredVouchers.find((v) => v.id === openSitesVoucherId) ?? null;

  const timePickerDisabled = !selectedSiteId || isLoadingTimeSlots || isDayClosed;

  if (isLoading) {
    return (
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-3 text-gray-500 text-lg">
            <span className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            Loading booking system...
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <style>{`
        .booking-calendar .react-calendar {
          width: 100%;
        }
        .booking-calendar .react-calendar__tile:disabled {
          color: #303030;
          text-decoration: line-through;
          opacity: 0.4;
        }
      `}</style>

      {showWorkHours && (
        <WorkHoursModal
          siteName={selectedSiteName}
          schedule={siteSchedule}
          onClose={() => setShowWorkHours(false)}
        />
      )}

      <section id="booking" className="pt-10 pb-8 md:pt-16 md:pb-5">
        <div className="max-w-7xl mx-auto px-4">
          {!!error && (
            <div className="mb-4 rounded-xl bg-yellow-50 border border-yellow-300 px-4 py-2 text-sm text-yellow-700 text-center">
              Could not connect to the booking API — please try again later.
            </div>
          )}

          <div className="text-center mb-10 md:mb-12">
            <TitleEl className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight leading-tight">
              <span className="bg-yellow-500 px-4 text-gray-900 rounded-2xl">{titleFirst}</span>
              {titleRest && (
                <>
                  {" "}
                  <span className="text-red-500">{titleRest}</span>
                </>
              )}
            </TitleEl>
            {subtitle && (
              <p className="mt-3 text-gray-500 text-base md:text-lg">{subtitle}</p>
            )}
          </div>

          <div className="rounded-2xl border-2 border-solid shadow-sm border-[#1F3A8A] p-3 sm:p-6 md:p-8">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-4 md:mb-6 lg:mb-8">
              {(["valet", "vouchers"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setSelectedProductId(null);
                    setSelectedVoucherId(null);
                    setOpenInfoProductId(null);
                  }}
                  className={`flex-1 py-3 md:py-4 px-2 text-base sm:text-lg md:text-xl font-bold uppercase tracking-wide transition ${activeTab === tab
                    ? "text-[#1F3A8A] border-b-2 border-[#1F3A8A] cursor-pointer"
                    : "text-gray-400 hover:text-gray-600 cursor-pointer"
                    }`}
                >
                  {tab === "valet" ? "Book Valet" : "Gift Vouchers"}
                </button>
              ))}
            </div>

            <div className="p-2 md:p-5">
              {/* ══ VALET TAB ══ */}
              {activeTab === "valet" && (
                <div className="space-y-6 md:space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 md:gap-6 items-start">

                    {/* Location */}
                    <div className="sm:col-span-1 lg:col-span-3 relative">
                      <MapPin className="absolute left-5 top-[18px] w-4 h-4 text-gray-800 z-10 pointer-events-none" />
                      <ChevronDown className="absolute right-5 top-[18px] w-4 h-4 text-gray-900 z-10 pointer-events-none" />
                      <Select<SiteOption, false, GroupBase<SiteOption>>
                        options={groupedOptions}
                        styles={selectStyles}
                        placeholder="Select Location"
                        isClearable={false}
                        onChange={handleLocationSelect}
                        value={
                          selectedSiteId
                            ? { value: selectedSiteId, label: selectedDisplayName, siteName: selectedSiteName }
                            : null
                        }
                        noOptionsMessage={() => "No locations found"}
                      />
                    </div>


                    {/* Vehicle Type nipun added */}
                    <div className="sm:col-span-1 lg:col-span-3 relative">
                      <Car className="absolute left-5 top-[18px] w-4 h-4 text-gray-800 z-10 pointer-events-none" />
                      <ChevronDown className="absolute right-5 top-[18px] w-4 h-4 text-gray-900 z-10 pointer-events-none" />
                      <Select<TypeOption, false>
                        options={[{ value: "", label: "All Vehicle Type" }, ...typeOptions]}
                        styles={typeSelectStyles}
                        placeholder={typesLoading ? "Loading types..." : "Vehicle Type"}
                        isClearable={false}
                        isDisabled={typesLoading}
                        onChange={(option) =>
                          handleVehicleTypeSelect(option?.value ? option : null)
                        }
                        value={
                          selectedVehicleType
                            ? { value: selectedVehicleType, label: selectedVehicleType }
                            : { value: "", label: "All Vehicle Type" }
                        }
                        noOptionsMessage={() => "No types found"}
                      />
                    </div>

                    {/* Date */}
                    <div className="lg:col-span-3 cursor-pointer relative" ref={calendarRef}>
                      <button
                        type="button"
                        onClick={() => setShowCalendar(!showCalendar)}
                        className="w-full flex items-center cursor-pointer rounded-full border border-gray-300 px-6 py-[14px] text-left focus:outline-none focus:ring-2 focus:ring-blue-400 transition bg-white hover:border-blue-400"
                      >
                        <CalendarIcon className="w-4 h-4 text-gray-500 mr-3 shrink-0" />
                        <span
                          className={selectedDate ? "text-gray-900 font-medium" : "text-gray-500 font-medium"}
                          style={{ fontSize: "16px" }}
                        >
                          {selectedDate ? formatDateDisplay(selectedDate) : "Select Date"}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-gray-500 ml-auto shrink-0 transition-transform duration-200 ${showCalendar ? "rotate-180" : ""
                            }`}
                        />
                      </button>

                      {showCalendar && (
                        <div className="booking-calendar absolute z-50 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 p-5 w-full md:w-[340px]">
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
                      )}
                    </div>

                    {/* ── Time Slot Dropdown ── */}
                    <div className="lg:col-span-3 flex flex-col gap-1">
                      <TimeSlotsDropdown
                        value={selectedTime}
                        onChange={setSelectedTime}
                        disabled={timePickerDisabled}
                        isLoading={isLoadingTimeSlots}
                        slots={timeSlots}
                        emptyText={isDayClosed ? "Closed on this day" : undefined}
                      />
                    </div>
                  </div>

                  {/* Service Section */}
                  {selectedSiteId && (
                    <div className="border border-gray-200 rounded-2xl overflow-hidden">
                      <div className="flex items-center justify-between px-5 py-4 bg-gray-50 border-b border-gray-200">
                        <div>
                          <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
                            Choose a Service
                          </h2>
                          <p className="text-sm text-gray-500 mt-1">
                            {filteredProducts.length > 0
                              ? `${filteredProducts.length} service${filteredProducts.length !== 1 ? "s" : ""
                              } available${selectedVehicleType ? ` for ${selectedVehicleType}` : ""}`
                              : ""}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowWorkHours(true)}
                          className="inline-flex items-center gap-1.5 cursor-pointer bg-[#1F3A8A] text-white py-2 px-4 rounded-xl hover:bg-blue-700 transition text-xs font-semibold"
                        >
                          <Timer className="w-3.5 h-3.5" />
                          Working Hours
                        </button>
                      </div>

                      <div className="p-5">
                        {showServiceLoader && (
                          <div className="flex items-center gap-3 text-gray-400 text-sm py-8 justify-center">
                            <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
                            Loading services...
                          </div>
                        )}

                        {!showServiceLoader && filteredProducts.length > 0 && (
                          <>
                            <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-4 gap-3 md:gap-4">
                              {filteredProducts.map((sp) => (
                                <ServiceCard
                                  key={sp.id}
                                  sp={sp}
                                  isSelected={selectedProductId === sp.id}
                                  onSelect={() => {
                                    setSelectedProductId(sp.id);
                                    if (openInfoProductId !== sp.id) setOpenInfoProductId(null);
                                  }}
                                  showInfoOpen={openInfoProductId === sp.id}
                                  onToggleInfo={() => handleToggleInfo(sp.id)}
                                />
                              ))}
                            </div>

                            {openInfoProduct && (
                              <div className="mt-3 md:mt-4">
                                <ServiceFeaturesPanel
                                  key={`info-${openInfoProduct.id}`}
                                  product={openInfoProduct}
                                  onClose={() => setOpenInfoProductId(null)}
                                />
                              </div>
                            )}
                          </>
                        )}

                        {!showServiceLoader &&
                          filteredProducts.length === 0 &&
                          siteProducts.length > 0 &&
                          selectedVehicleType && (
                            <div className="text-center py-10">
                              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                                <Car className="w-5 h-5 text-gray-400" />
                              </div>
                              <p className="text-sm text-gray-500 font-medium">
                                No services found for{" "}
                                <span className="font-bold text-gray-700">{selectedVehicleType}</span>.
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                Try selecting a different vehicle type or clear the filter.
                              </p>
                            </div>
                          )}

                        {!showServiceLoader && siteProducts.length === 0 && (
                          <div className="text-center py-10">
                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                              <CalendarIcon className="w-5 h-5 text-gray-400" />
                            </div>
                            <p className="text-sm text-gray-400">
                              No services available for the selected date.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleBookNow}
                    disabled={isSiteClosed}
                    className={[
                      "w-full rounded-full py-4 px-6 font-bold uppercase tracking-widest text-center transition focus:outline-none",
                      isSiteClosed
                        ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                        : "text-white focus:ring-2 focus:ring-blue-400 bg-[#1F3A8A] hover:bg-blue-800 cursor-pointer",
                    ].join(" ")}
                    style={{ fontSize: "16px" }}
                  >
                    Book Now
                  </button>
                  {isSiteClosed && (
                    <p className="text-sm text-red-500 mt-2 text-center font-medium">
                      Site has been closed
                    </p>
                  )}
                </div>
              )}

              {/* ══ VOUCHERS TAB ══ */}
              {activeTab === "vouchers" && (
                <div className="space-y-6 md:space-y-8">
                  {vouchersHaveTypes && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5 mr-1">
                      <Car className="w-4 h-4 text-gray-500" />
                      <span className="text-sm font-semibold text-gray-600 uppercase tracking-wide">
                        Filter by Type:
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedVoucherVehicleType(null);
                        setSelectedVoucherId(null);
                      }}
                      className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition cursor-pointer ${!selectedVoucherVehicleType
                        ? "bg-[#1F3A8A] text-white border-[#1F3A8A]"
                        : "bg-white text-gray-600 border-gray-300 hover:border-[#1F3A8A] hover:text-[#1F3A8A]"
                        }`}
                    >
                      All
                    </button>
                    {vehicleTypes.map((vt) => (
                      <button
                        key={vt.id}
                        type="button"
                        onClick={() => {
                          setSelectedVoucherVehicleType(vt.name);
                          setSelectedVoucherId(null);
                        }}
                        className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-semibold border transition cursor-pointer capitalize ${selectedVoucherVehicleType === vt.name
                          ? "bg-[#1F3A8A] text-white border-[#1F3A8A]"
                          : "bg-white text-gray-600 border-gray-300 hover:border-[#1F3A8A] hover:text-[#1F3A8A]"
                          }`}
                      >
                        <Car className="w-3.5 h-3.5" />
                        {vt.name}
                      </button>
                    ))}
                    {selectedVoucherVehicleType && (
                      <span className="ml-auto text-xs text-gray-400 font-medium">
                        {filteredVouchers.length} voucher{filteredVouchers.length !== 1 ? "s" : ""} for{" "}
                        <span className="font-bold text-gray-600 capitalize">
                          {selectedVoucherVehicleType}
                        </span>
                      </span>
                    )}
                  </div>
                  )}

                  {filteredVouchers.length > 0 ? (
                    <div>
                      <div className="grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-4 gap-3 md:gap-4">
                        {filteredVouchers.map((voucher) => (
                          <GiftVoucherCard
                            key={voucher.id}
                            voucher={voucher}
                            isSelected={selectedVoucherId === voucher.id}
                            onSelect={() => {
                              setSelectedVoucherId(voucher.id);
                              if (openSitesVoucherId !== voucher.id) setOpenSitesVoucherId(null);
                            }}
                            showSitesOpen={openSitesVoucherId === voucher.id}
                            onToggleSites={() =>
                              setOpenSitesVoucherId((prev) => (prev === voucher.id ? null : voucher.id))
                            }
                          />
                        ))}
                      </div>

                      {openSitesVoucher && (
                        <div className="mt-3 md:mt-4">
                          <VoucherSitesPanel
                            key={`sites-${openSitesVoucher.id}`}
                            voucher={openSitesVoucher}
                            onClose={() => setOpenSitesVoucherId(null)}
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                        <Ticket className="w-5 h-5 text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-500 font-medium">
                        No vouchers found{selectedVoucherVehicleType ? ` for ${selectedVoucherVehicleType}` : ""}.
                      </p>
                      {selectedVoucherVehicleType && (
                        <button
                          type="button"
                          onClick={() => setSelectedVoucherVehicleType(null)}
                          className="mt-2 text-xs text-[#1F3A8A] underline cursor-pointer"
                        >
                          Clear filter
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleBuyVoucher}
                    disabled={!voucherReady}
                    className={`w-full rounded-full py-4 font-bold uppercase tracking-widest text-white transition focus:outline-none focus:ring-2 focus:ring-red-500 ${voucherReady
                      ? "bg-primary hover:bg-red-700 cursor-pointer"
                      : "bg-gray-400 cursor-not-allowed"
                      }`}
                    style={{ fontSize: "16px" }}
                  >
                    Buy Now
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default BookingSearchConfig;