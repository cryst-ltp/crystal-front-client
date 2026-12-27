"use client";

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle, XCircle, Clock, ArrowRight, Download, Mail } from 'lucide-react';
import { ordersApi } from '@/lib/api/endpoints/orders';
import { Order } from '@/lib/api/types/api';
import Link from 'next/link';
import PageDataLayer from '@/components/analytics/PageDataLayer';

function StatusContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const orderId = searchParams.get('orderId');
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (orderId) {
            async function fetchStatus() {
                try {
                    const response = await ordersApi.getOrderStatus(parseInt(orderId!));
                    setOrder(response.data.order);
                } catch (err) {
                    console.error("Failed to fetch order status:", err);
                    setError("Could not retrieve order details.");
                } finally {
                    setLoading(false);
                }
            }
            fetchStatus();
        }
    }, [orderId]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-600 font-medium">Verifying payment status...</p>
                </div>
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                <div className="bg-white p-8 rounded-3xl shadow-xl max-w-md text-center">
                    <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
                    <p className="text-gray-600 mb-6">{error || "The order could not be found."}</p>
                    <Link href="/" className="inline-block bg-primary text-white px-8 py-3 rounded-xl font-bold">
                        Return to Homepage
                    </Link>
                </div>
            </div>
        );
    }

    const isPaid = order.paid || order.status === 'completed' || order.status === 'processing';

    return (
        <div className="min-h-screen bg-gray-50 py-16 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                    <div className={`p-12 text-center ${isPaid ? 'bg-green-50' : 'bg-yellow-50'}`}>
                        {isPaid ? (
                            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
                        ) : (
                            <Clock className="w-20 h-20 text-yellow-500 mx-auto mb-6" />
                        )}
                        <h1 className="text-4xl font-black text-gray-900 mb-4">
                            {isPaid ? 'Payment Successful!' : 'Booking Pending'}
                        </h1>
                        <p className="text-gray-600 max-w-sm mx-auto">
                            {isPaid
                                ? "Thank you for choosing Crystal Valet. Your booking is confirmed and our team is ready for you."
                                : "We're waiting for payment confirmation. If you've already paid, this will update shortly."}
                        </p>
                    </div>

                    <div className="p-8 space-y-8">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-gray-50 p-4 rounded-2xl">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Order ID</p>
                                <p className="font-bold text-gray-900">#CV-{order.id}</p>
                            </div>
                            <div className="bg-gray-50 p-4 rounded-2xl">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Paid</p>
                                <p className="font-bold text-gray-900 text-lg">€{order.total}</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-2">Next Steps</h3>
                            <div className="flex items-start space-x-4">
                                <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-gray-800">Check your email</p>
                                    <p className="text-xs text-gray-500">We've sent a detailed receipt and booking confirmation to your inbox.</p>
                                </div>
                            </div>
                            <div className="flex items-start space-x-4">
                                <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                                    <Download className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-gray-800">Download Invoice</p>
                                    <p className="text-xs text-gray-500">You can download your VAT invoice from the email attachment.</p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-4 space-y-3">
                            <Link
                                href="/"
                                className="w-full flex items-center justify-center space-x-2 bg-gray-900 text-white py-4 rounded-2xl font-bold transition-all hover:bg-black"
                            >
                                <span>Go to Home</span>
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function StatusPage() {
    return (
        <>
            <PageDataLayer
                page_type="order_status"
                page_template="app"
                content_type="booking"
                breadcrumb={["Home", "Payment"]}
            />
            <Suspense fallback={<div>Loading status...</div>}>
                <StatusContent />
            </Suspense>
        </>
    );
}
