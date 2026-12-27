/**
 * MediaPickerField
 * Reusable Puck custom field for picking an image URL from the Media Library
 * (backed by mediaApi / GET /media) instead of typing a raw text URL.
 *
 * Usage inside a Puck field config:
 *
 *   imageSrc: {
 *     type: "custom",
 *     render: ({ value, onChange }) => (
 *       <MediaPickerField value={value} onChange={onChange} label="Image" />
 *     ),
 *   },
 */

"use client";

import { useState, useMemo } from "react";
import { useGetMediaQuery } from "@/lib/redux/api/mediaApi";

// ── Types ────────────────────────────────────────────────────────
// NOTE: adjust these field names if your real API response differs
// (e.g. `path` instead of `url`, `original_url`, etc.)
interface MediaItem {
    id: number | string;
    url: string;
    thumbnail_url?: string;
    name?: string;
    alt?: string;
}

interface MediaListResponse {
    data?: MediaItem[];
    meta?: {
        current_page?: number;
        last_page?: number;
        total?: number;
    };
}

interface MediaPickerFieldProps {
    value: string | undefined;
    onChange: (value: string) => void;
    label?: string;
}

const PER_PAGE = 24;

export function MediaPickerField({ value, onChange, label = "Image" }: MediaPickerFieldProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [page, setPage] = useState(1);
    const [manualUrl, setManualUrl] = useState(value || "");

    const { data, isLoading, isFetching, isError, refetch } = useGetMediaQuery(
        { page, perPage: PER_PAGE },
        { skip: !isOpen }
    );

    const response = data as MediaListResponse | undefined;
    const items = useMemo(() => response?.data ?? [], [response]);
    const lastPage = response?.meta?.last_page ?? 1;

    const openPicker = () => {
        setManualUrl(value || "");
        setPage(1);
        setIsOpen(true);
    };

    const closePicker = () => setIsOpen(false);

    const handleSelect = (item: MediaItem) => {
        onChange(item.url);
        setIsOpen(false);
    };

    const handleManualApply = () => {
        onChange(manualUrl.trim());
        setIsOpen(false);
    };

    return (
        <div className="space-y-2">
            {label && (
                <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
            )}

            {/* ── Current value preview + trigger ─────────────────────── */}
            <div className="flex items-center gap-3 border border-gray-200 rounded-md p-2 bg-white">
                <div className="w-16 h-16 rounded-md overflow-hidden bg-gray-100 flex items-center justify-center shrink-0">
                    {value ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={value}
                            alt="Selected"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                (e.target as HTMLImageElement).style.display = "none";
                            }}
                        />
                    ) : (
                        <span className="text-[10px] text-gray-400 text-center px-1">No image</span>
                    )}
                </div>

                <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 truncate" title={value}>
                        {value || "No image selected"}
                    </p>
                    <div className="flex gap-2 mt-1">
                        <button
                            type="button"
                            onClick={openPicker}
                            className="text-xs font-medium text-primary hover:underline"
                        >
                            {value ? "Change image" : "Select image"}
                        </button>
                        {value && (
                            <button
                                type="button"
                                onClick={() => onChange("")}
                                className="text-xs font-medium text-red-500 hover:underline"
                            >
                                Remove
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ── Picker Modal ─────────────────────────────────────────── */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4"
                    onClick={closePicker}
                >
                    <div
                        className="bg-white rounded-lg shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
                            <h3 className="text-sm font-semibold text-gray-900">Select from Media Library</h3>
                            <button
                                type="button"
                                onClick={closePicker}
                                className="text-gray-400 hover:text-gray-600 text-lg leading-none"
                                aria-label="Close"
                            >
                                ×
                            </button>
                        </div>

                        {/* Manual URL fallback */}
                        <div className="px-4 py-3 border-b border-gray-100 flex gap-2">
                            <input
                                type="text"
                                value={manualUrl}
                                onChange={(e) => setManualUrl(e.target.value)}
                                placeholder="Or paste an image URL directly"
                                className="flex-1 text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/40"
                            />
                            <button
                                type="button"
                                onClick={handleManualApply}
                                disabled={!manualUrl.trim()}
                                className="text-sm px-3 py-1.5 rounded-md bg-gray-900 text-white disabled:opacity-40"
                            >
                                Use URL
                            </button>
                        </div>

                        {/* Media grid */}
                        <div className="flex-1 overflow-y-auto p-4">
                            {isLoading || isFetching ? (
                                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                                    {Array.from({ length: 12 }).map((_, i) => (
                                        <div key={i} className="aspect-square rounded-md bg-gray-100 animate-pulse" />
                                    ))}
                                </div>
                            ) : isError ? (
                                <div className="text-center py-10">
                                    <p className="text-sm text-gray-500 mb-2">Couldn&apos;t load media library.</p>
                                    <button
                                        type="button"
                                        onClick={() => refetch()}
                                        className="text-xs font-medium text-primary hover:underline"
                                    >
                                        Try again
                                    </button>
                                </div>
                            ) : items.length === 0 ? (
                                <div className="text-center py-10 text-sm text-gray-500">
                                    No media found. Upload images from the Media Library first.
                                </div>
                            ) : (
                                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                                    {items.map((item) => {
                                        const isSelected = item.url === value;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => handleSelect(item)}
                                                className={`relative aspect-square rounded-md overflow-hidden border-2 transition-colors ${isSelected
                                                        ? "border-primary ring-2 ring-primary/40"
                                                        : "border-transparent hover:border-gray-300"
                                                    }`}
                                                title={item.name}
                                            >
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={item.thumbnail_url || item.url}
                                                    alt={item.alt || item.name || "Media item"}
                                                    className="w-full h-full object-cover"
                                                />
                                                {isSelected && (
                                                    <span className="absolute top-1 right-1 bg-primary text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                                                        ✓
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        {lastPage > 1 && (
                            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page <= 1}
                                    className="text-xs px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-40"
                                >
                                    Previous
                                </button>
                                <span className="text-xs text-gray-500">
                                    Page {page} of {lastPage}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                                    disabled={page >= lastPage}
                                    className="text-xs px-3 py-1.5 rounded-md border border-gray-300 disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default MediaPickerField;