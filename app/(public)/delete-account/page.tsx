"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { RiAlertLine, RiLoader4Line } from "react-icons/ri";
import type { AppDispatch, RootState } from "@/lib/redux/store";
import { baseApi } from "@/lib/redux/api/baseApi";
import { useDeleteCustomerAccountMutation } from "@/lib/redux/api/customerProfileApi";
import { customerLogout } from "@/lib/redux/slices/customerAuthSlice";

const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function DeleteAccountPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { token, isAuthenticated } = useSelector((state: RootState) => state.customerAuth);
  const [deleteAccount, { isLoading }] = useDeleteCustomerAccountMutation();
  const [error, setError] = useState("");
  const mounted = useSyncExternalStore(
    subscribeToHydration,
    getClientSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    if (mounted && (!isAuthenticated || !token)) {
      router.replace("/user-login?redirect=%2Fdelete-account");
    }
  }, [mounted, isAuthenticated, token, router]);

  async function handleDeleteAccount() {
    setError("");
    try {
      await deleteAccount().unwrap();
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      dispatch(customerLogout());
      dispatch(baseApi.util.resetApiState());
      router.replace("/user-login");
    } catch (err: unknown) {
      const message =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to delete your account. Please try again.";
      setError(message);
    }
  }

  if (!mounted || !isAuthenticated || !token) return null;

  return (
    <main className="min-h-[60vh] bg-slate-50 px-4 py-16">
      <section
        aria-labelledby="delete-account-title"
        className="mx-auto max-w-lg rounded-2xl border border-red-100 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
          <RiAlertLine className="h-6 w-6" />
        </div>
        <h1 id="delete-account-title" className="text-2xl font-bold text-slate-800">
          Delete Your Account
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          This action cannot be undone. Please read carefully before proceeding.
        </p>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Deleting your account will permanently remove all your data from our system,
          including your booking history, personal details, payment records, and any
          other associated information. This action is <strong>irreversible</strong>.
        </p>
        <h2 className="mt-5 text-sm font-bold text-slate-800">What will be deleted:</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-slate-600">
          <li>All booking history and reservations</li>
          <li>Personal information and profile data</li>
          <li>Payment methods and transaction records</li>
          <li>Preferences and saved settings</li>
          <li>Any pending or future bookings</li>
        </ul>
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            href="/user-dashboard"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            No, keep my account
          </Link>
          <button
            type="button"
            onClick={handleDeleteAccount}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading && <RiLoader4Line className="h-4 w-4 animate-spin" />}
            {isLoading ? "Deleting…" : "Delete My Account"}
          </button>
        </div>
      </section>
    </main>
  );
}
