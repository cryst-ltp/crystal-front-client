"use client";

import { Clock, ChevronDown, CheckCircle2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface TimeSlotsDropdownProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
  isLoading?: boolean;
  slots: string[];
  emptyText?: string;
  placeholder?: string;
  variant?: "pill" | "box" | "box-sm";
}

export default function TimeSlotsDropdown({
  value,
  onChange,
  disabled = false,
  isLoading = false,
  slots,
  emptyText = "No time slots available",
  placeholder = "Select Time",
  variant = "pill",
}: TimeSlotsDropdownProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      listRef.current
        ?.querySelector<HTMLElement>(".tsd-selected")
        ?.scrollIntoView({ block: "nearest" });
    }, 50);
    return () => clearTimeout(t);
  }, [open]);

  const displayTime = value || null;

  const isBox = variant === "box" || variant === "box-sm";

  return (
    <div style={{ position: "relative" }} ref={wrapRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((o) => !o)}
        className={`flex w-full items-center gap-3 bg-white text-left transition-all focus:outline-none ${
          variant === "box"
            ? "rounded-lg border-2 px-4 py-3"
            : variant === "box-sm"
              ? "rounded-xl border px-3 py-2.5"
              : "rounded-full border pl-12 pr-11"
        } ${
          disabled
            ? "cursor-not-allowed border-gray-200 opacity-60"
            : open
              ? "cursor-pointer border-blue-500 ring-2 ring-blue-100"
              : "cursor-pointer border-gray-300 hover:border-blue-400"
        }`}
        style={variant === "pill" ? { paddingTop: "13px", paddingBottom: "13px" } : undefined}
      >
        <Clock
          className={`shrink-0 ${
            isBox ? "h-4 w-4" : "pointer-events-none absolute left-5 top-1/2 h-[18px] w-[18px] -translate-y-1/2"
          } ${
            disabled
              ? "text-gray-300"
              : displayTime
                ? isBox
                  ? variant === "box-sm"
                    ? "text-blue-600"
                    : "text-gray-500"
                  : "text-[#1F3A8A]"
                : "text-gray-400"
          }`}
        />
        <span
          className={`flex-1 truncate ${
            isBox
              ? variant === "box-sm"
                ? "text-sm font-medium"
                : "text-[15px] font-medium"
              : "text-base"
          } ${displayTime ? "font-semibold text-gray-900" : "font-medium text-gray-500"}`}
        >
          {isLoading ? "Loading hours…" : displayTime ? displayTime : placeholder}
        </span>
        <ChevronDown
          className={`shrink-0 text-gray-500 transition-transform duration-200 ${
            isBox
              ? "h-4 w-4"
              : "pointer-events-none absolute right-5 top-1/2 h-4 w-4 -translate-y-1/2"

          } ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          className="absolute left-0 z-50 w-full origin-top overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl"
          style={{ top: "calc(100% + 8px)", animation: "tsdDropIn 0.16s ease" }}
        >
          <style>{`
            @keyframes tsdDropIn {
              from { opacity: 0; transform: translateY(-6px) scale(0.98); }
              to   { opacity: 1; transform: translateY(0) scale(1); }
            }
          `}</style>

          <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-5 py-2.5">
            <span className="text-[11px] font-bold uppercase tracking-widest text-gray-400">
              Available Times
            </span>
            <span className="text-xs font-semibold text-[#1F3A8A]">
              {slots.length} slot{slots.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div
            ref={listRef}
            className="max-h-60 overflow-y-auto overscroll-contain p-2"
          >
            {slots.length === 0 ? (
              <div className="py-8 text-center text-sm font-medium text-gray-400">
                {emptyText}
              </div>
            ) : (
              <ul className="divide-y divide-gray-50">
                {slots.map((slot) => {
                  const selected = slot === value;
                  return (
                    <li key={slot}>
                      <button
                        type="button"
                        onClick={() => {
                          onChange(slot);
                          setOpen(false);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-4 py-2.5 text-left text-[15px] transition-colors ${
                          selected
                            ? "tsd-selected bg-[#1F3A8A] font-semibold text-white"
                            : "font-medium text-gray-700 hover:bg-blue-50 hover:text-[#1F3A8A]"
                        }`}
                      >
                        {slot}
                        {selected && (
                          <span className="flex h-5 w-5 items-center justify-center">
                            <CheckCircle2 className="h-4 w-4" />
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
