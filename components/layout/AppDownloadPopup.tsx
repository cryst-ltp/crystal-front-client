"use client";

/**
 * App Download Popup
 * Shown once per browser session, 4 seconds after the first page load.
 * Enabled by the `popup: true` flag from GET /settings/public.
 */

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaApple, FaGooglePlay } from "react-icons/fa";
import { X } from "lucide-react";

const IOS_URL = "https://apps.apple.com/ci/app/crystal-valet-ie/id1669884576";
const ANDROID_URL = "https://play.google.com/store/apps/details?id=ie.crystalvalet.app";
const SESSION_KEY = "cv_app_popup_seen";
const DELAY_MS = 3000;

function readSeen(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    /* storage unavailable (private mode etc.) — ignore */
  }
}

export default function AppDownloadPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (readSeen()) return;
    const timer = setTimeout(() => {
      // Mark as seen as soon as it shows, so it won't reappear on other pages this session.
      markSeen();
      setOpen(true);
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  const close = useCallback(() => setOpen(false), []);

  // Escape closes it (keyboard accessibility). The page is NOT scroll-locked:
  // visitors can keep scrolling the website while the popup is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          // pointer-events-none: scroll/wheel/touch pass through to the page,
          // and clicking outside the card does NOT close it.
          className="pointer-events-none fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {/* Backdrop (visual only — never closes the popup) */}
          <div className="absolute inset-0 bg-slate-950/40" aria-hidden />

          {/* Dialog */}
          <motion.div
            role="dialog"
            aria-modal="false"
            aria-labelledby="app-popup-title"
            className="pointer-events-auto relative w-full max-w-[340px] sm:max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[1.25rem] sm:rounded-3xl bg-white shadow-[0_30px_80px_-20px_rgba(2,6,23,0.6)]"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          >
            {/* Close */}
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute right-3 top-3 sm:right-4 sm:top-4 z-10 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/25 hover:rotate-90 duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-4 w-4" strokeWidth={2.5} />
            </button>

            {/* Hero header */}
            <div className="relative overflow-hidden bg-gradient-to-br from-[#0A4DA2] via-[#0D3F8C] to-[#071F4D] px-6 pb-11 pt-7 sm:px-8 sm:pb-14 sm:pt-10 text-center">
              <div aria-hidden className="pointer-events-none absolute inset-0">
                <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-sky-400/30 blur-3xl" />
                <div className="absolute -bottom-20 -right-10 h-56 w-56 rounded-full bg-indigo-400/30 blur-3xl" />
                <div
                  className="absolute inset-0 opacity-[0.08]"
                  style={{
                    backgroundImage: "radial-gradient(#fff 1px, transparent 1px)",
                    backgroundSize: "18px 18px",
                  }}
                />
              </div>

              {/* App icon */}
              <motion.div
                className="relative mx-auto flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-[1.1rem] sm:rounded-[1.4rem] bg-white p-2.5 sm:p-3 shadow-[0_15px_35px_-10px_rgba(0,0,0,0.5)] ring-4 ring-white/20"
                initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 18 }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/favicon.png" alt="Crystal Valet" className="h-full w-full object-contain" />
              </motion.div>

            </div>

            {/* Body */}
            <div className="relative -mt-6 sm:-mt-8 rounded-t-[1.25rem] sm:rounded-t-3xl bg-white px-5 pb-5 pt-5 sm:px-8 sm:pb-7 sm:pt-7 text-center">
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.15em] text-[#0A4DA2] ring-1 ring-blue-100">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0A4DA2]" />
                Crystal Valet App
              </span>

              <h2
                id="app-popup-title"
                className="mt-3 sm:mt-4 text-xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl"
              >
                Download our app now
              </h2>
              <p className="mx-auto mt-2 sm:mt-3 max-w-sm text-sm sm:text-[15px] leading-relaxed text-slate-600">
                Book your car valet in seconds, find your nearest Crystal Valet location and manage
                your appointments on the go.
              </p>

              <div className="mt-5 sm:mt-6 grid grid-cols-2 gap-2 sm:gap-3">
                <StoreButton
                  href={ANDROID_URL}
                  icon={<FaGooglePlay />}
                  top="Get it on"
                  label="Google Play"
                />
                <StoreButton
                  href={IOS_URL}
                  icon={<FaApple className="text-[22px] sm:text-[30px]" />}
                  top="Download on the"
                  label="App Store"
                />
              </div>

              <button
                type="button"
                onClick={close}
                className="mt-3 sm:mt-5 py-1 text-[13px] sm:text-sm font-medium text-slate-400 transition hover:text-slate-600"
              >
                Maybe later
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function StoreButton({
  href,
  icon,
  top,
  label,
}: {
  href: string;
  icon: ReactNode;
  top: string;
  label: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${top} ${label}`}
      className="group flex min-w-0 items-center justify-center gap-2 sm:gap-3 rounded-xl sm:rounded-2xl bg-slate-950 px-2.5 py-2 sm:px-4 sm:py-3 text-white shadow-[0_10px_25px_-10px_rgba(15,23,42,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-black hover:shadow-[0_16px_35px_-12px_rgba(15,23,42,0.8)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A4DA2] focus-visible:ring-offset-2"
    >
      <span className="shrink-0 text-[20px] sm:text-[26px] leading-none transition-transform duration-300 group-hover:scale-110">
        {icon}
      </span>
      <span className="flex min-w-0 flex-col text-left leading-tight">
        <span className="truncate text-[8.5px] sm:text-[10px] uppercase tracking-wide sm:tracking-wider text-white/70">{top}</span>
        <span className="truncate text-[13px] sm:text-base font-semibold">{label}</span>
      </span>
    </a>
  );
}
