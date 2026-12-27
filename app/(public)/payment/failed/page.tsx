"use client";

import { useSearchParams } from "next/navigation";
import React, { Suspense } from "react";
import { useGetOrderStatusQuery } from "@/lib/redux/api/orderStatusApi";
import PageDataLayer from "@/components/analytics/PageDataLayer";


function PaymentFailedContent() {
    const searchParams = useSearchParams(); 
    const orderId = searchParams.get("order_id");

   const {
        data: orderStatus,
        isLoading,
        error,
    } = useGetOrderStatusQuery(orderId!, {
        skip: !orderId,
    });
        console.log("🚀 ~ PaymentFailedContent ~ orderStatus:", orderStatus)

    if (!orderId) return <div>Invalid Order ID</div>;
    if (isLoading) return <div>Loading payment status...</div>;
    if (error) return <div>Something went wrong</div>;

    return (
        <div className="flex flex-col items-center justify-center h-screen">
            <h1 className="text-2xl font-bold text-red-600">
                Payment Failed ❌
            </h1>
        </div>
    );
}

export default function PaymentFailedPage() {
    return (
        <>
            <PageDataLayer
                page_type="payment_failed"
                page_template="app"
                content_type="booking"
                breadcrumb={["Home", "Payment", "Failed"]}
            />
            <Suspense fallback={<div>Loading...</div>}>
                <PaymentFailedContent />
            </Suspense>
        </>
    );
}
