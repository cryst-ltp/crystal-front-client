"use client";

import { Suspense } from "react";
import { RiLoader4Line } from "react-icons/ri";
import GiftVoucherResult from "../GiftVoucherResult";

export default function GiftVoucherPaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50">
          <RiLoader4Line className="h-10 w-10 animate-spin text-blue-600" />
        </div>
      }
    >
      <GiftVoucherResult variant="success" />
    </Suspense>
  );
}
