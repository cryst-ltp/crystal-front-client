'use client';
import { Home, Search } from 'lucide-react';
import PageDataLayer from '@/components/analytics/PageDataLayer';

export default function NotFound() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
            <PageDataLayer page_type="not_found" page_template="app" content_type="error" breadcrumb={["Home", "Page Not Found"]} />
            <div className="text-center max-w-2xl mx-auto">
                {/* Animated 404 */}
                <div className="relative mb-8">
                    <h1 className="text-[12rem] font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 leading-none animate-pulse">
                        404
                    </h1>
                    <div className="absolute inset-0 blur-3xl opacity-30 bg-gradient-to-r from-indigo-400 to-purple-400 -z-10"></div>
                </div>

                {/* Main Message */}
                <div className="space-y-4 mb-12">
                    <h2 className="text-4xl font-bold text-gray-900">
                        Oops! Page Not Found
                    </h2>
                    <p className="text-lg text-gray-600 max-w-md mx-auto">
                        The page you are looking for was moved, removed, renamed or might never existed.
                    </p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <button
                        onClick={() => window.location.href = '/'}
                        className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                    >
                        <Home className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        Back to Home
                    </button>

                    <button
                        onClick={() => window.history.back()}
                        className="group flex items-center gap-2 px-8 py-4 bg-white text-gray-700 rounded-full font-semibold shadow-md hover:shadow-lg border border-gray-200 transform hover:-translate-y-0.5 transition-all duration-200"
                    >
                        <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        Go Back
                    </button>
                </div>

            </div>
        </div>
    );
}