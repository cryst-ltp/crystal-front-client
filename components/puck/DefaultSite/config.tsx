"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { usePathname } from "next/navigation";
import { ComponentConfig } from "@measured/puck";
import { useGetSiteByDateQuery } from "@/lib/redux/api/siteDetailsApi";
import SiteMap, { getMapEmbedUrl } from "@/components/shared/SiteMap";
import { useItemListTracking } from "@/lib/analytics/hooks";
import { serviceItem, trackSelectItem } from "@/lib/analytics/ecommerce";
import { useGetTypesQuery } from "@/lib/redux/api/typesApi";
import { useGetMediaQuery } from "@/lib/redux/api/mediaApi";
import TimeSlotsDropdown from "@/components/shared/TimeSlotsDropdown";
import {
    Car, ChevronDown, Calendar as CalendarIcon,
    Bold, Italic, Underline, Strikethrough, Heading1, Heading2, Heading3,
    List, ListOrdered, AlignLeft, AlignCenter, AlignRight, AlignJustify,
    Link2, Unlink, Undo2, Redo2, RemoveFormatting, ImagePlus,
    Code, Quote, Minus, Indent, Outdent, Type, Highlighter,
    Table as TableIcon, Eye, EyeOff, FileCode,
} from "lucide-react";
import Calendar from "react-calendar";

import { altText, DEFAULT_IMAGE_ALT } from "@/components/puck/shared/imageAlt";
// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
interface ApiScheduleEntry {
    from: string | null;
    to: string | null;
}

interface ApiProductNested {
    id: number;
    name: string;
    image: string | null;
    description: string;
    features: string;
    category: string;
}

interface ApiSiteStripe {
    id: number;
    name: string;
    stripe_public_key: string;
    voucher_stripe_public_key: string;
}

interface ApiProduct {
    id: number;
    site_id: number;
    site_product_id: number;
    name: string;
    price: number;
    duration: number;
    image: string | null;
    video: string | null;
    type?: string;
    site: ApiSiteStripe;
    product: ApiProductNested;
}

interface VehicleType {
    id: number;
    name: string;
}

interface ApiSite {
    id: number;
    name: string;
    slug: string;
    address: string;
    contact_phone: string;
    contact_email: string;
    navigation_title: string;
    is_dublin: number;
    is_bookable?: boolean;
    map_x?: string | null;
    map_y?: string | null;
    map_url?: string | null;
    schedule: Record<string, ApiScheduleEntry>;
    closed_dates: string[];
    time_slots: string[];
}

interface ApiResponseData {
    site: ApiSite;
    site_products: ApiProduct[];
}

interface ApiResponse {
    message: string;
    data: ApiResponseData;
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function formatTime(time: string) {
    return time?.slice(0, 5);
}

function getTodayDate() {
    return new Date().toISOString().split("T")[0];
}

function getTodayName() {
    return new Date()
        .toLocaleDateString("en-GB", { weekday: "long" })
        .toLowerCase();
}

const DAYS = [
    "monday", "tuesday", "wednesday", "thursday",
    "friday", "saturday", "sunday",
];

// Schedule types for the TimePicker (matches BookingSearch)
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

function normalizeTime(t: string | null): string {
    if (!t) return "";
    return t.slice(0, 5);
}

function getScheduleForDate(schedule: ApiSchedule, date: string): ScheduleDay | null {
    if (!date) return null;
    const d = new Date(`${date}T00:00:00`);
    const dayName = d
        .toLocaleDateString("en-US", { weekday: "long" })
        .toLowerCase() as keyof ApiSchedule;
    return schedule[dayName] ?? null;
}

// Returns the YYYY-MM-DD of the next occurrence of `dayName` (including
// today if today already matches). Used when a user taps a day inside the
// Working Hours panel to jump the date picker straight to that day.
function getNextDateForDay(dayName: string, closedDates: string[] = []): string {
    const targetIndex = DAYS.indexOf(dayName);
    if (targetIndex === -1) return getTodayDate();

    const today = new Date();
    // JS: 0 = Sunday ... 6 = Saturday. Our DAYS array is Monday-first, so
    // convert JS day index to a Monday-first index for the diff math.
    const jsToday = today.getDay(); // 0-6, Sun=0
    const todayIndexMondayFirst = (jsToday + 6) % 7; // Mon=0 ... Sun=6

    let diff = targetIndex - todayIndexMondayFirst;
    if (diff < 0) diff += 7;

    const result = new Date(today);
    result.setDate(today.getDate() + diff);

    // Skip forward a week at a time past any closed dates (capped at a year).
    const toLocalISO = (d: Date) =>
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    for (let i = 0; i < 52 && closedDates.includes(toLocalISO(result)); i++) {
        result.setDate(result.getDate() + 7);
    }
    return toLocalISO(result);
}

function formatScheduleFromApi(
    apiSchedule: Record<string, ApiScheduleEntry>
): Record<string, string> {
    const result: Record<string, string> = {};
    for (const day of DAYS) {
        const entry = apiSchedule?.[day];
        if (!entry || !entry.from || !entry.to) {
            result[day] = "Closed";
        } else {
            result[day] = `${entry.from.slice(0, 5)} – ${entry.to.slice(0, 5)}`;
        }
    }
    return result;
}

// Parses a pipe-separated "features" string from the API into a clean array.
// e.g. "Hand Wash/Tar Removal/Hand Wax" -> ["Hand Wash", "Tar Removal", "Hand Wax"]
function parseFeatures(features: string | undefined | null): string[] {
    if (!features) return [];
    return features
        .split("/")
        .map((f) => f.trim())
        .filter(Boolean);
}

// ─────────────────────────────────────────────
// Rich Text Editor (Puck custom field compatible)
// ─────────────────────────────────────────────

function EditorToolbarBtn({
    title,
    active,
    onClick,
    children,
    disabled,
}: {
    title: string;
    active?: boolean;
    onClick: () => void;
    children: React.ReactNode;
    disabled?: boolean;
}) {
    return (
        <button
            type="button"
            title={title}
            disabled={disabled}
            onMouseDown={(e) => {
                e.preventDefault();
                if (!disabled) onClick();
            }}
            className={[
                "inline-flex items-center justify-center w-7 h-7 rounded-md transition-all duration-100 select-none",
                disabled
                    ? "opacity-30 cursor-not-allowed"
                    : active
                        ? "bg-blue-600 text-white shadow-sm"
                        : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
            ].join(" ")}
        >
            {children}
        </button>
    );
}

function ToolbarSep() {
    return <span className="w-px h-5 bg-gray-200 mx-0.5" />;
}

function ToolbarGroup({ children }: { children: React.ReactNode }) {
    return <div className="flex items-center gap-0.5">{children}</div>;
}

function LinkDialog({
    open,
    onClose,
    onConfirm,
    initialUrl,
}: {
    open: boolean;
    onClose: () => void;
    onConfirm: (url: string, openNew: boolean) => void;
    initialUrl?: string;
}) {
    const [url, setUrl] = useState(initialUrl || "https://");
    const [openNew, setOpenNew] = useState(true);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (open) {
            setUrl(initialUrl || "https://");
            setOpenNew(true);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [open, initialUrl]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-md p-6 z-10">
                <h3 className="text-base font-bold text-gray-900 mb-4">Insert Link</h3>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    URL
                </label>
                <input
                    ref={inputRef}
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && url) {
                            onConfirm(url, openNew);
                            onClose();
                        }
                    }}
                    className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition mb-3"
                    placeholder="https://example.com"
                />
                <label className="flex items-center gap-2 text-sm text-gray-700 mb-5 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={openNew}
                        onChange={(e) => setOpenNew(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    Open in new tab
                </label>
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            if (url) {
                                onConfirm(url, openNew);
                                onClose();
                            }
                        }}
                        disabled={!url}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-xl hover:bg-blue-800 disabled:opacity-40 transition"
                    >
                        Insert
                    </button>
                </div>
            </div>
        </div>
    );
}

function ColorPicker({
    open,
    onClose,
    onSelect,
    title,
}: {
    open: boolean;
    onClose: () => void;
    onSelect: (color: string) => void;
    title: string;
}) {
    const COLORS = [
        "#000000", "#434343", "#666666", "#999999", "#b7b7b7", "#cccccc", "#d9d9d9", "#efefef", "#f3f3f3", "#ffffff",
        "#980000", "#ff0000", "#ff9900", "#ffff00", "#00ff00", "#00ffff", "#4a86e8", "#0000ff", "#9900ff", "#ff00ff",
        "#e6b8af", "#f4cccc", "#fce5cd", "#fff2cc", "#d9ead3", "#d0e0e3", "#c9daf8", "#cfe2f3", "#d9d2e9", "#ead1dc",
        "#dd7e6b", "#ea9999", "#f9cb9c", "#ffe599", "#b6d7a8", "#a2c4c9", "#a4c2f4", "#9fc5e8", "#b4a7d6", "#d5a6bd",
        "#cc4125", "#e06666", "#f6b26b", "#ffd966", "#93c47d", "#76a5af", "#6d9eeb", "#6fa8dc", "#8e7cc3", "#c27ba0",
        "#a61c00", "#cc0000", "#e69138", "#f1c232", "#6aa84f", "#45818e", "#3c78d8", "#3d85c6", "#674ea7", "#a64d79",
        "#85200c", "#990000", "#b45f06", "#bf9000", "#38761d", "#134f5c", "#1155cc", "#0b5394", "#351c75", "#741b47",
        "#5b0f00", "#660000", "#783f04", "#7f6000", "#274e13", "#0c343d", "#1c4587", "#073763", "#20124d", "#4c1130",
    ];

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 p-5 z-10 w-[260px]">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-3">{title}</p>
                <div className="grid grid-cols-10 gap-1">
                    {COLORS.map((c) => (
                        <button
                            key={c}
                            type="button"
                            title={c}
                            onClick={() => { onSelect(c); onClose(); }}
                            className="w-5 h-5 rounded-sm border border-gray-200 hover:scale-125 transition-transform cursor-pointer"
                            style={{ backgroundColor: c }}
                        />
                    ))}
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    className="mt-3 w-full text-center text-xs text-gray-500 hover:text-gray-700 transition"
                >
                    Close
                </button>
            </div>
        </div>
    );
}

function TableDialog({
    open,
    onClose,
    onInsert,
}: {
    open: boolean;
    onClose: () => void;
    onInsert: (rows: number, cols: number) => void;
}) {
    const [rows, setRows] = useState(3);
    const [cols, setCols] = useState(3);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 z-10 w-[300px]">
                <h3 className="text-base font-bold text-gray-900 mb-4">Insert Table</h3>
                <div className="flex gap-4 mb-5">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Rows</label>
                        <input
                            type="number"
                            min={1}
                            max={20}
                            value={rows}
                            onChange={(e) => setRows(Number(e.target.value))}
                            className="w-20 rounded-xl border border-gray-300 px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1">Columns</label>
                        <input
                            type="number"
                            min={1}
                            max={10}
                            value={cols}
                            onChange={(e) => setCols(Number(e.target.value))}
                            className="w-20 rounded-xl border border-gray-300 px-3 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>
                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition">Cancel</button>
                    <button type="button" onClick={() => { onInsert(rows, cols); onClose(); }} className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-xl hover:bg-blue-800 transition">Insert</button>
                </div>
            </div>
        </div>
    );
}

interface MediaPickerModalProps {
    open: boolean;
    onClose: () => void;
    onSelect: (url: string) => void;
}

function MediaPickerModal({ open, onClose, onSelect }: MediaPickerModalProps) {
    const [page, setPage] = useState(1);
    const [manualUrl, setManualUrl] = useState("");
    const PER_PAGE = 24;

    const { data, isLoading, isFetching, isError, refetch } = useGetMediaQuery(
        { page, perPage: PER_PAGE },
        { skip: !open }
    );

    const response = data as { data?: { id: number | string; url: string; thumbnail_url?: string; name?: string; alt?: string }[]; meta?: { last_page?: number } } | undefined;
    const items = useMemo(() => response?.data ?? [], [response]);
    const lastPage = response?.meta?.last_page ?? 1;

    useEffect(() => {
        if (open) {
            setPage(1);
            setManualUrl("");
        }
    }, [open]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-200 w-full max-w-3xl max-h-[85vh] flex flex-col z-10">
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
                    <h3 className="text-sm font-bold text-gray-900">Select from Media Library</h3>
                    <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none" aria-label="Close">×</button>
                </div>

                <div className="px-5 py-3 border-b border-gray-100 flex gap-2">
                    <input
                        type="text"
                        value={manualUrl}
                        onChange={(e) => setManualUrl(e.target.value)}
                        placeholder="Or paste an image URL directly"
                        className="flex-1 text-sm border border-gray-300 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                        type="button"
                        onClick={() => { if (manualUrl.trim()) { onSelect(manualUrl.trim()); onClose(); } }}
                        disabled={!manualUrl.trim()}
                        className="text-sm px-4 py-2 rounded-xl bg-gray-900 text-white disabled:opacity-40 font-medium"
                    >
                        Use URL
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                    {isLoading || isFetching ? (
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                            {Array.from({ length: 12 }).map((_, i) => (
                                <div key={i} className="aspect-square rounded-xl bg-gray-100 animate-pulse" />
                            ))}
                        </div>
                    ) : isError ? (
                        <div className="text-center py-10">
                            <p className="text-sm text-gray-500 mb-2">Couldn&apos;t load media library.</p>
                            <button type="button" onClick={() => refetch()} className="text-xs font-medium text-blue-600 hover:underline">Try again</button>
                        </div>
                    ) : items.length === 0 ? (
                        <div className="text-center py-10 text-sm text-gray-500">No media found.</div>
                    ) : (
                        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                            {items.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => { onSelect(item.url); onClose(); }}
                                    className="relative aspect-square rounded-xl overflow-hidden border-2 border-transparent hover:border-blue-400 transition-colors"
                                    title={item.name}
                                >
                                    <img src={item.thumbnail_url || item.url} alt={altText(item.alt, item.name)} className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {lastPage > 1 && (
                    <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100">
                        <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="text-xs px-3 py-1.5 rounded-xl border border-gray-300 disabled:opacity-40">Previous</button>
                        <span className="text-xs text-gray-500">Page {page} of {lastPage}</span>
                        <button type="button" onClick={() => setPage((p) => Math.min(lastPage, p + 1))} disabled={page >= lastPage} className="text-xs px-3 py-1.5 rounded-xl border border-gray-300 disabled:opacity-40">Next</button>
                    </div>
                )}
            </div>
        </div>
    );
}

export function RichTextEditor({
    value,
    onChange,
    fontSize: propFontSize,
    lineHeight: propLineHeight,
    textColor: propTextColor,
    headingLevel: propHeadingLevel,
    alignment: propAlignment,
}: {
    value: string;
    onChange: (html: string) => void;
    fontSize?: string;
    lineHeight?: string;
    textColor?: string;
    headingLevel?: string;
    alignment?: string;
}) {
    const editorRef = useRef<HTMLDivElement>(null);
    const isComposing = useRef(false);
    const undoStack = useRef<string[]>([]);
    const redoStack = useRef<string[]>([]);
    const savedSelection = useRef<{ start: number; end: number; text: string } | null>(null);
    const [viewMode, setViewMode] = useState<"visual" | "source" | "preview">("visual");
    const [sourceText, setSourceText] = useState(value || "");

    // Sync incoming value only when editor is not focused
    useEffect(() => {
        if (!editorRef.current) return;
        if (document.activeElement !== editorRef.current) {
            editorRef.current.innerHTML = value || "";
        }
    }, [value]);

    const syncValue = useCallback(() => {
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    }, [onChange]);

    const exec = useCallback((command: string, val?: string) => {
        document.execCommand(command, false, val);
        editorRef.current?.focus();
        syncValue();
    }, [syncValue]);

    // Save the current selection inside the editor (for use across dialog open/close)
    const saveEditorSelection = useCallback(() => {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
            const range = sel.getRangeAt(0);
            // Only save if selection is inside our editor
            if (editorRef.current && editorRef.current.contains(range.startContainer)) {
                // Use a TreeWalker to compute character offsets
                const preRange = document.createRange();
                preRange.setStart(editorRef.current, 0);
                preRange.setEnd(range.startContainer, range.startOffset);
                const start = preRange.toString().length;
                const end = start + range.toString().length;
                savedSelection.current = { start, end, text: sel.toString() };
                return;
            }
        }
        savedSelection.current = null;
    }, []);

    // Restore a previously saved selection inside the editor
    const restoreEditorSelection = useCallback(() => {
        if (!editorRef.current || !savedSelection.current) return;
        const { start, end } = savedSelection.current;
        const textNode = editorRef.current;
        const walker = document.createTreeWalker(textNode, NodeFilter.SHOW_TEXT, null);
        let charCount = 0;
        let startNode: Node | null = null;
        let startOffset = 0;
        let endNode: Node | null = null;
        let endOffset = 0;
        let node: Node | null;
        while ((node = walker.nextNode())) {
            const nodeLen = node.textContent?.length || 0;
            if (!startNode && charCount + nodeLen >= start) {
                startNode = node;
                startOffset = start - charCount;
            }
            if (!endNode && charCount + nodeLen >= end) {
                endNode = node;
                endOffset = end - charCount;
                break;
            }
            charCount += nodeLen;
        }
        if (startNode && endNode) {
            const sel = window.getSelection();
            if (sel) {
                sel.removeAllRanges();
                const range = document.createRange();
                range.setStart(startNode, startOffset);
                range.setEnd(endNode, endOffset);
                sel.addRange(range);
            }
        }
        savedSelection.current = null;
    }, []);

    const queryActive = (cmd: string) => {
        try { return document.queryCommandState(cmd); } catch { return false; }
    };

    const [, setTick] = useState(0);
    const refreshToolbar = () => setTick((t) => t + 1);

    // Dialog states (must be before handleKeyDown)
    const [linkDialogOpen, setLinkDialogOpen] = useState(false);
    const [linkInitialUrl, setLinkInitialUrl] = useState("");
    const [textColorOpen, setTextColorOpen] = useState(false);
    const [highlightColorOpen, setHighlightColorOpen] = useState(false);
    const [tableDialogOpen, setTableDialogOpen] = useState(false);
    const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
    const [fontSize, setFontSize] = useState("3");

    const saveUndo = useCallback(() => {
        if (editorRef.current) {
            undoStack.current.push(editorRef.current.innerHTML);
            if (undoStack.current.length > 50) undoStack.current.shift();
            redoStack.current = [];
        }
    }, []);

    const handleUndo = useCallback(() => {
        if (undoStack.current.length === 0 || !editorRef.current) return;
        redoStack.current.push(editorRef.current.innerHTML);
        const prev = undoStack.current.pop()!;
        editorRef.current.innerHTML = prev;
        syncValue();
    }, [syncValue]);

    const handleRedo = useCallback(() => {
        if (redoStack.current.length === 0 || !editorRef.current) return;
        undoStack.current.push(editorRef.current.innerHTML);
        const next = redoStack.current.pop()!;
        editorRef.current.innerHTML = next;
        syncValue();
    }, [syncValue]);

    // Keyboard shortcuts
    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        const mod = e.ctrlKey || e.metaKey;
        if (mod && e.key === "z" && !e.shiftKey) { e.preventDefault(); handleUndo(); return; }
        if (mod && e.key === "z" && e.shiftKey) { e.preventDefault(); handleRedo(); return; }
        if (mod && e.key === "y") { e.preventDefault(); handleRedo(); return; }
        if (mod && e.key === "k") {
            e.preventDefault();
            saveEditorSelection();
            const sel = window.getSelection();
            const selectedText = sel?.toString() || "";
            setLinkInitialUrl(selectedText);
            setLinkDialogOpen(true);
            return;
        }

        // Handle Enter inside list items: default browser behavior usually works,
        // but at the end of an empty last <li>, exit the list
        if (e.key === "Enter" && !mod) {
            const sel = window.getSelection();
            if (sel && sel.rangeCount > 0) {
                const range = sel.getRangeAt(0);
                const li = (range.startContainer.nodeType === 3
                    ? range.startContainer.parentElement
                    : range.startContainer as Element)?.closest?.("li");
                if (li && li.textContent?.trim() === "" && !li.nextElementSibling) {
                    // Empty last <li> — exit list
                    e.preventDefault();
                    const list = li.closest("ul, ol");
                    if (list) {
                        const p = document.createElement("p");
                        p.innerHTML = "<br/>";
                        list.parentNode?.insertBefore(p, list.nextSibling);
                        // Remove the empty li and possibly the list
                        li.remove();
                        if (!list.querySelector("li")) list.remove();
                        // Move cursor to new <p>
                        const sel2 = window.getSelection();
                        if (sel2) {
                            sel2.removeAllRanges();
                            const r2 = document.createRange();
                            r2.setStart(p, 0);
                            sel2.addRange(r2);
                        }
                        syncValue();
                    }
                    return;
                }
            }
        }

        // Handle Backspace at the start of an empty <li> — remove it
        if (e.key === "Backspace" && !mod) {
            const sel = window.getSelection();
            if (sel && sel.rangeCount > 0 && sel.isCollapsed) {
                const range = sel.getRangeAt(0);
                const li = (range.startContainer.nodeType === 3
                    ? range.startContainer.parentElement
                    : range.startContainer as Element)?.closest?.("li");
                if (li) {
                    const textContent = li.textContent || "";
                    const atStart = range.startOffset === 0 && range.startContainer === li.firstChild || range.startContainer === li;
                    if (textContent.trim() === "" || (atStart && range.startOffset === 0)) {
                        // Check cursor is at the very start
                        const preRange = document.createRange();
                        preRange.setStart(li, 0);
                        preRange.setEnd(range.startContainer, range.startOffset);
                        if (preRange.toString().length === 0) {
                            e.preventDefault();
                            const list = li.closest("ul, ol");
                            if (li.nextElementSibling) {
                                // Has siblings — just remove this li
                                li.remove();
                            } else if (list) {
                                // Last li — remove list wrapper
                                const p = document.createElement("p");
                                p.innerHTML = li.innerHTML || "<br/>";
                                list.parentNode?.replaceChild(p, list);
                                const sel2 = window.getSelection();
                                if (sel2) {
                                    sel2.removeAllRanges();
                                    const r2 = document.createRange();
                                    r2.setStart(p, 0);
                                    sel2.addRange(r2);
                                }
                            }
                            syncValue();
                            return;
                        }
                    }
                }
            }
        }
    }, [handleUndo, handleRedo, exec, setLinkInitialUrl, setLinkDialogOpen, saveEditorSelection, syncValue]);

    const insertTable = useCallback((rows: number, cols: number) => {
        let html = '<table style="border-collapse:collapse;width:100%;margin:12px 0">';
        for (let r = 0; r < rows; r++) {
            html += "<tr>";
            for (let c = 0; c < cols; c++) {
                const tag = r === 0 ? "th" : "td";
                html += `<${tag} style="border:1px solid #d1d5db;padding:8px 12px;text-align:left;${r === 0 ? "background:#f3f4f6;font-weight:600;" : ""}">${r === 0 ? `Header ${c + 1}` : "&nbsp;"}</${tag}>`;
            }
            html += "</tr>";
        }
        html += "</table><p><br/></p>";
        saveUndo();
        exec("insertHTML", html);
    }, [exec, saveUndo]);

    const execFontSize = useCallback((size: string) => {
        setFontSize(size);
        const sizeMap: Record<string, string> = { "1": "12px", "3": "16px", "5": "20px", "7": "28px" };
        const px = sizeMap[size] || "16px";
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
            const range = sel.getRangeAt(0);
            const selectedHtml = range.cloneContents();
            const wrapper = document.createElement("span");
            wrapper.style.fontSize = px;
            wrapper.appendChild(selectedHtml);
            range.deleteContents();
            range.insertNode(wrapper);
            sel.removeAllRanges();
            const newRange = document.createRange();
            newRange.selectNodeContents(wrapper);
            sel.addRange(newRange);
            syncValue();
        }
    }, [syncValue]);

    return (
        <div className="rounded-xl border border-gray-200 overflow-hidden bg-white shadow-sm">
            <style>{`
                .rte-editor a[href],
                .rte-preview a[href] {
                    color: #2563eb !important;
                    text-decoration: underline !important;
                }
                .rte-editor a[href]:hover,
                .rte-preview a[href]:hover {
                    color: #1d4ed8 !important;
                }
            `}</style>
            <LinkDialog
                open={linkDialogOpen}
                onClose={() => setLinkDialogOpen(false)}
                onConfirm={(url, openNew) => {
                    // Restore the saved selection first
                    restoreEditorSelection();
                    const sel = window.getSelection();
                    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
                        const range = sel.getRangeAt(0);
                        // Check if selection is inside the editor
                        if (editorRef.current && editorRef.current.contains(range.startContainer)) {
                            const selectedHtml = range.cloneContents();
                            const tempDiv = document.createElement("div");
                            tempDiv.appendChild(selectedHtml);
                            const textContent = tempDiv.textContent || tempDiv.innerText || "";
                            if (textContent.trim()) {
                                const attrs = openNew ? ' target="_blank" rel="noopener noreferrer"' : '';
                                const linkHtml = `<a href="${url}"${attrs}>${textContent}</a>`;
                                range.deleteContents();
                                document.execCommand("insertHTML", false, linkHtml);
                                syncValue();
                                return;
                            }
                        }
                    }
                    // Fallback: insert a new link
                    const attrs = openNew ? ' target="_blank" rel="noopener noreferrer"' : '';
                    editorRef.current?.focus();
                    document.execCommand("insertHTML", false, `<a href="${url}"${attrs}>${url}</a>`);
                    syncValue();
                }}
                initialUrl={linkInitialUrl}
            />
            <ColorPicker
                open={textColorOpen}
                onClose={() => setTextColorOpen(false)}
                onSelect={(c) => exec("foreColor", c)}
                title="Text Color"
            />
            <ColorPicker
                open={highlightColorOpen}
                onClose={() => setHighlightColorOpen(false)}
                onSelect={(c) => exec("hiliteColor", c)}
                title="Highlight Color"
            />
            <TableDialog
                open={tableDialogOpen}
                onClose={() => setTableDialogOpen(false)}
                onInsert={insertTable}
            />
            <MediaPickerModal
                open={mediaPickerOpen}
                onClose={() => setMediaPickerOpen(false)}
                onSelect={(url) => {
                    editorRef.current?.focus();
                    exec("insertHTML", `<img src="${url}" alt="${DEFAULT_IMAGE_ALT}" style="max-width:100%;border-radius:8px;margin:8px 0" />`);
                }}
            />

            {/* ── Toolbar ── */}
            <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5 bg-gray-50 border-b border-gray-200">

                {/* Undo / Redo */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Undo (Ctrl+Z)" onClick={handleUndo}><Undo2 className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Redo (Ctrl+Shift+Z)" onClick={handleRedo}><Redo2 className="w-4 h-4" /></EditorToolbarBtn>
                </ToolbarGroup>
                <ToolbarSep />

                {/* Font size */}
                <ToolbarGroup>
                    <select
                        title="Font Size"
                        value={fontSize}
                        onChange={(e) => execFontSize(e.target.value)}
                        className="h-7 px-1 rounded-md border border-gray-200 bg-white text-xs text-gray-700 cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-400"
                    >
                        <option value="1">Small</option>
                        <option value="3">Normal</option>
                        <option value="5">Large</option>
                        <option value="7">Huge</option>
                    </select>
                </ToolbarGroup>
                <ToolbarSep />

                {/* Inline formatting */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Bold (Ctrl+B)" active={queryActive("bold")} onClick={() => exec("bold")}><Bold className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Italic (Ctrl+I)" active={queryActive("italic")} onClick={() => exec("italic")}><Italic className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Underline (Ctrl+U)" active={queryActive("underline")} onClick={() => exec("underline")}><Underline className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Strikethrough" active={queryActive("strikeThrough")} onClick={() => exec("strikeThrough")}><Strikethrough className="w-4 h-4" /></EditorToolbarBtn>
                </ToolbarGroup>
                <ToolbarSep />

                {/* Colors */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Text Color" onClick={() => setTextColorOpen(true)}>
                        <div className="flex flex-col items-center leading-none">
                            <Type className="w-3.5 h-3.5" />
                            <div className="w-4 h-1 rounded-sm mt-0.5 bg-gray-900" />
                        </div>
                    </EditorToolbarBtn>
                    <EditorToolbarBtn title="Highlight Color" onClick={() => setHighlightColorOpen(true)}>
                        <div className="flex flex-col items-center leading-none">
                            <Highlighter className="w-3.5 h-3.5" />
                            <div className="w-4 h-1 rounded-sm mt-0.5 bg-yellow-400" />
                        </div>
                    </EditorToolbarBtn>
                </ToolbarGroup>
                <ToolbarSep />

                {/* Headings */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Heading 1" onClick={() => exec("formatBlock", "<h1>")}><Heading1 className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Heading 2" onClick={() => exec("formatBlock", "<h2>")}><Heading2 className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Heading 3" onClick={() => exec("formatBlock", "<h3>")}><Heading3 className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Paragraph" onClick={() => exec("formatBlock", "<p>")}><Type className="w-3.5 h-3.5" /></EditorToolbarBtn>
                </ToolbarGroup>
                <ToolbarSep />

                {/* Lists */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Bullet List" active={queryActive("insertUnorderedList")} onClick={() => exec("insertUnorderedList")}><List className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Numbered List" active={queryActive("insertOrderedList")} onClick={() => exec("insertOrderedList")}><ListOrdered className="w-4 h-4" /></EditorToolbarBtn>
                </ToolbarGroup>
                <ToolbarSep />

                {/* Indent / Outdent */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Indent" onClick={() => exec("indent")}><Indent className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Outdent" onClick={() => exec("outdent")}><Outdent className="w-4 h-4" /></EditorToolbarBtn>
                </ToolbarGroup>
                <ToolbarSep />

                {/* Alignment */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Align Left" active={queryActive("justifyLeft")} onClick={() => exec("justifyLeft")}><AlignLeft className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Align Center" active={queryActive("justifyCenter")} onClick={() => exec("justifyCenter")}><AlignCenter className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Align Right" active={queryActive("justifyRight")} onClick={() => exec("justifyRight")}><AlignRight className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Justify" active={queryActive("justifyFull")} onClick={() => exec("justifyFull")}><AlignJustify className="w-4 h-4" /></EditorToolbarBtn>
                </ToolbarGroup>
                <ToolbarSep />

                {/* Link */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Insert Link (Ctrl+K)" onClick={() => {
                        saveEditorSelection();
                        const sel = window.getSelection();
                        const selectedText = sel?.toString() || "";
                        setLinkInitialUrl(selectedText);
                        setLinkDialogOpen(true);
                    }}><Link2 className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Remove Link" onClick={() => exec("unlink")}><Unlink className="w-4 h-4" /></EditorToolbarBtn>
                </ToolbarGroup>
                <ToolbarSep />

                {/* Block elements */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Blockquote" onClick={() => exec("formatBlock", "<blockquote>")}><Quote className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Inline Code" onClick={() => {
                        const sel = window.getSelection();
                        if (sel && sel.rangeCount > 0) {
                            const text = sel.toString();
                            exec("insertHTML", `<code style="background:#f3f4f6;padding:2px 6px;border-radius:4px;font-family:monospace;font-size:0.9em;color:#e11d48">${text || "code"}</code>`);
                        }
                    }}><Code className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Horizontal Rule" onClick={() => exec("insertHTML", '<hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0" />')}><Minus className="w-4 h-4" /></EditorToolbarBtn>
                </ToolbarGroup>
                <ToolbarSep />

                {/* Image & Table */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Insert Image" onClick={() => setMediaPickerOpen(true)}><ImagePlus className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Insert Table" onClick={() => setTableDialogOpen(true)}><TableIcon className="w-4 h-4" /></EditorToolbarBtn>
                </ToolbarGroup>
                <ToolbarSep />

                {/* Clear */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Clear Formatting" onClick={() => exec("removeFormat")}><RemoveFormatting className="w-4 h-4" /></EditorToolbarBtn>
                </ToolbarGroup>

                <span className="flex-1" />

                {/* View mode toggle */}
                <ToolbarGroup>
                    <EditorToolbarBtn title="Visual Editor" active={viewMode === "visual"} onClick={() => {
                        if (viewMode === "source") {
                            onChange(sourceText);
                        }
                        setViewMode("visual");
                    }}><Eye className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="HTML Source" active={viewMode === "source"} onClick={() => {
                        setSourceText(value || "");
                        setViewMode("source");
                    }}><FileCode className="w-4 h-4" /></EditorToolbarBtn>
                    <EditorToolbarBtn title="Preview" active={viewMode === "preview"} onClick={() => {
                        if (viewMode === "source") {
                            onChange(sourceText);
                        }
                        setViewMode("preview");
                    }}><EyeOff className="w-4 h-4" /></EditorToolbarBtn>
                </ToolbarGroup>
            </div>

            {/* ── Visual mode: contentEditable ── */}
            {viewMode === "visual" && (
                <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={() => { syncValue(); refreshToolbar(); }}
                    onKeyUp={refreshToolbar}
                    onMouseUp={refreshToolbar}
                    onKeyDown={handleKeyDown}
                    onCompositionStart={() => { isComposing.current = true; }}
                    onCompositionEnd={() => {
                        isComposing.current = false;
                        syncValue();
                    }}
                    onPaste={(e) => {
                        e.preventDefault();
                        const html = e.clipboardData.getData("text/html");
                        const text = e.clipboardData.getData("text/plain");
                        if (html) {
                            document.execCommand("insertHTML", false, html);
                        } else {
                            document.execCommand("insertText", false, text);
                        }
                        syncValue();
                    }}
                    className="rte-editor min-h-[160px] max-h-[500px] overflow-y-auto px-5 py-4 text-sm text-gray-800 leading-7 focus:outline-none prose prose-sm max-w-none"
                    style={{ wordBreak: "break-word", ...(propFontSize ? { fontSize: propFontSize } : {}), ...(propLineHeight ? { lineHeight: propLineHeight } : {}), ...(propTextColor ? { color: propTextColor } : {}), ...(propAlignment ? { textAlign: propAlignment as React.CSSProperties["textAlign"] } : {}) }}
                />
            )}

            {/* ── Source mode: raw HTML textarea ── */}
            {viewMode === "source" && (
                <div className="relative">
                    <textarea
                        value={sourceText}
                        onChange={(e) => setSourceText(e.target.value)}
                        onBlur={() => onChange(sourceText)}
                        className="w-full min-h-[200px] max-h-[500px] overflow-y-auto px-5 py-4 text-xs font-mono text-gray-800 leading-6 focus:outline-none resize-none bg-gray-950 text-green-400"
                        style={{ tabSize: 2, wordBreak: "break-word" }}
                        spellCheck={false}
                    />
                    <div className="absolute top-2 right-2 flex gap-1">
                        <button
                            type="button"
                            onClick={() => {
                                try {
                                    const pretty = sourceText
                                        .replace(/></g, ">\n<")
                                        .replace(/\n\s*\n/g, "\n");
                                    setSourceText(pretty);
                                } catch { /* ignore */ }
                            }}
                            className="px-2 py-1 text-[10px] font-medium text-gray-400 bg-gray-800 rounded hover:bg-gray-700 transition"
                        >
                            Format
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                const formatted = sourceText
                                    .replace(/>\s*</g, "><")
                                    .replace(/(<[^/][^>]*[^/]>)\s*(<)/g, "$1\n$2");
                                setSourceText(formatted);
                            }}
                            className="px-2 py-1 text-[10px] font-medium text-gray-400 bg-gray-800 rounded hover:bg-gray-700 transition"
                        >
                            Minify
                        </button>
                    </div>
                </div>
            )}

            {/* ── Preview mode: rendered HTML ── */}
            {viewMode === "preview" && (
                <div className="rte-preview min-h-[160px] max-h-[500px] overflow-y-auto px-5 py-4 prose prose-sm max-w-none text-gray-800 leading-7"
                    style={{ ...(propFontSize ? { fontSize: propFontSize } : {}), ...(propLineHeight ? { lineHeight: propLineHeight } : {}), ...(propTextColor ? { color: propTextColor } : {}), ...(propAlignment ? { textAlign: propAlignment as React.CSSProperties["textAlign"] } : {}) }}
                    dangerouslySetInnerHTML={{ __html: value || "<p class='text-gray-400 italic'>Nothing to preview</p>" }}
                />
            )}

            {/* ── Status bar ── */}
            <div className="flex items-center justify-between px-3 py-1 bg-gray-50 border-t border-gray-100 text-[10px] text-gray-400">
                <span>
                    {viewMode === "visual" && "Visual editor — Bold, italic, headings, lists, links, tables, colors, images"}
                    {viewMode === "source" && "HTML source — Edit raw HTML tags directly"}
                    {viewMode === "preview" && "Preview — How content will appear on the page"}
                </span>
                <span className="flex items-center gap-2">
                    <kbd className="px-1 py-0.5 bg-gray-200 rounded text-[9px]">Ctrl+B</kbd>
                    <kbd className="px-1 py-0.5 bg-gray-200 rounded text-[9px]">Ctrl+I</kbd>
                    <kbd className="px-1 py-0.5 bg-gray-200 rounded text-[9px]">Ctrl+K</kbd>
                    <kbd className="px-1 py-0.5 bg-gray-200 rounded text-[9px]">Ctrl+Z</kbd>
                </span>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────
export type DefaultSiteProps = {
    address: string;
    contentEditor: string;
    apiErrorMessage: string;
    showApiAlert: boolean;
};

// ─────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────
function HeroStrip({
    heroTitlePrefix, navigationTitle, address, openStatus, isOpen,
    homeLinkLabel, homeLinkHref, locationsLinkLabel, locationsLinkHref,
}: {
    heroTitlePrefix: string; navigationTitle: string; address: string;
    openStatus: string; isOpen: boolean; homeLinkLabel: string;
    homeLinkHref: string; locationsLinkLabel: string; locationsLinkHref: string;
}) {
    return null;
}

// Working Hours list — each row is now clickable. Tapping a day highlights
// it and (via onSelectDay) jumps the booking date picker to the next date
// that falls on that weekday.
function WorkingHours({
    schedule,
    selectedDate,
    onSelectDay,
}: {
    schedule: Record<string, string>;
    selectedDate?: string;
    onSelectDay?: (day: string) => void;
}) {
    const todayName = getTodayName();

    // Figure out which day (if any) the currently selected date falls on,
    // so we can highlight it as "active" in the list.
    let selectedDayName: string | null = null;
    if (selectedDate) {
        const d = new Date(`${selectedDate}T00:00:00`);
        if (!isNaN(d.getTime())) {
            selectedDayName = d
                .toLocaleDateString("en-GB", { weekday: "long" })
                .toLowerCase();
        }
    }

    return (
        <div className="rounded-xl overflow-hidden border border-gray-200">
            {DAYS.map((day, i) => {
                const isToday = day === todayName;
                const isSelected = day === selectedDayName;
                const hoursText = schedule[day] || "Closed";
                const isClosed = hoursText.toLowerCase() === "closed";
                const clickable = typeof onSelectDay === "function";
                return (
                    <button
                        key={day}
                        type="button"
                        disabled={!clickable}
                        onClick={() => onSelectDay?.(day)}
                        className={[
                            "w-full flex items-center justify-between px-4 py-2.5 text-sm text-left transition-colors",
                            clickable ? "cursor-pointer hover:bg-blue-50/70" : "cursor-default",
                            i !== DAYS.length - 1 ? "border-b border-gray-100" : "",
                            isSelected
                                ? "bg-blue-50 ring-1 ring-inset ring-blue-200"
                                : isToday
                                    ? "bg-blue-50/40"
                                    : i % 2 === 0 ? "bg-white" : "bg-gray-50",
                        ].join(" ")}
                    >
                        <span className={["font-medium flex items-center gap-2", isSelected || isToday ? "text-blue-700" : "text-gray-700"].join(" ")}>
                            {day.charAt(0).toUpperCase() + day.slice(1)}
                            {isToday && (
                                <span className="text-[10px] font-semibold uppercase tracking-wide bg-blue-700 text-white px-1.5 py-0.5 rounded-full">
                                    Today
                                </span>
                            )}
                        </span>
                        <span className={["font-medium tabular-nums text-sm",
                            isClosed ? "text-red-500" : isSelected || isToday ? "text-blue-700" : "text-gray-600"
                        ].join(" ")}>
                            {hoursText}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

// Safe HTML renderer — renders rich text HTML from editor
function RichContent({ html, className = "" }: { html: string; className?: string }) {
    return (
        <div
            className={["rich-content prose prose-sm max-w-none text-gray-600 leading-8", className].join(" ")}
            dangerouslySetInnerHTML={{ __html: html || "" }}
        />
    );
}

// Toggleable "View Details" panel showing the parsed features list for the
// currently-selected product. Collapsed by default; expands in place below
// the product grid. Resets to collapsed whenever the selected product changes.
function ProductDetailsToggle({
    productName,
    features,
    serviceInfoLabel,
    featuresIncludedLabel,
}: {
    productName: string;
    features: string[];
    serviceInfoLabel: string;
    featuresIncludedLabel: string;
}) {
    const [open, setOpen] = useState(false);

    // Collapse again whenever the user picks a different product.
    useEffect(() => {
        setOpen(false);
    }, [productName]);

    if (features.length === 0) return null;

    return (
        <div className="rounded-2xl border border-gray-200 overflow-hidden mb-5">
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                className="w-full flex items-center justify-between gap-2 px-4 py-3 text-sm font-bold text-gray-900 tracking-tight hover:bg-gray-50 transition-colors cursor-pointer"
            >
                <span className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {serviceInfoLabel}
                </span>
                <svg
                    className={["w-4 h-4 text-gray-400 transition-transform", open ? "rotate-180" : ""].join(" ")}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            {open && (
                <div className="px-4 pb-4 pt-1 border-t border-gray-100 bg-gray-50">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2.5 mt-3">
                        {featuresIncludedLabel} — {productName}
                    </p>
                    <ul className="space-y-1.5">
                        {features.map((feature, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-700 leading-snug">
                                <svg className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                                <span>{feature}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}


// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────
const DefaultSite = (props: DefaultSiteProps) => {
    const pathname = usePathname();
    const urlSlug = pathname?.split("/").filter(Boolean).pop();

    // ── Hardcoded values (API-driven, no Puck editing needed) ──
    const SITE_ID_FALLBACK = "trinity-street";
    const HERO_TITLE = "Valeting";
    const NAV_TITLE_FALLBACK = "Dublin City Centre";
    const HOME_LABEL = "Home";
    const HOME_HREF = "/";
    const LOCATIONS_LABEL = "Valet Centres";
    const LOCATIONS_HREF = "/locations";
    const CONTACT_PHONE_FALLBACK = "+353 1 234 5678";
    const CONTACT_EMAIL_FALLBACK = "hello@crystalvalet.ie";

    const siteId = urlSlug || SITE_ID_FALLBACK;
    const {
        address: addressFallback,
        contentEditor,
        apiErrorMessage, showApiAlert,
    } = props;

    // ── Hardcoded booking labels (API-driven, no Puck editing needed) ──
    const BOOKING = {
        panelTitle: "Book Now",
        serviceInfoLabel: "Service Info",
        featuresIncludedLabel: "What's Included",
        dateLabel: "Date",
        timeLabel: "Time",
        buttonLabel: "Book Now",
        noProductsText: "No services are currently available for booking at this location.",
        timeErrorText: "Please select a time slot.",
        workingHoursLabel: "Working Hours",
        addressLabel: "Address",
        contactLabel: "Contact",
    } as const;

    const FALLBACK_SCHEDULE: Record<string, string> = {
        monday: "08:00 – 18:00", tuesday: "08:00 – 18:00", wednesday: "08:00 – 18:00",
        thursday: "08:00 – 18:00", friday: "08:00 – 18:00", saturday: "09:00 – 17:00",
        sunday: "Closed",
    };

    const [selectedDate, setSelectedDate] = useState("");
    const [dateError, setDateError] = useState(false);
    // No date picked yet — load site data for today, but leave the picker empty.
    const queryDate = selectedDate || getTodayDate();
    const [selectedProductIndex, setSelectedProductIndex] = useState(0);
    const [time, setTime] = useState("");
    const [timeError, setTimeError] = useState(false);
    const [selectedVehicleType, setSelectedVehicleType] = useState<string | null>(null);
    const [showCalendar, setShowCalendar] = useState(false);
    const calendarRef = useRef<HTMLDivElement>(null);

    const { data: typesData, isLoading: typesLoading } = useGetTypesQuery(undefined);
    const vehicleTypes: VehicleType[] = typesData?.data ?? [];

    const {
        data: apiResponse,
        isLoading,
        isFetching,
        isError,
    } = useGetSiteByDateQuery(
        { siteId, entryDate: queryDate },
        { skip: !siteId }
    ) as {
        data: ApiResponse | undefined;
        isLoading: boolean;
        isFetching: boolean;
        isError: boolean;
    };

    useEffect(() => {
        if (apiResponse) {
            console.log("[DefaultSite] site data:", apiResponse.data.site);
            console.log("[DefaultSite] site_products:", apiResponse.data.site_products);
        }
    }, [apiResponse]);

    useEffect(() => {
        setTime("");
        setTimeError(false);
        setSelectedVehicleType(null);
        setSelectedProductIndex(0);
    }, [selectedDate]);

    const apiSite: ApiSite | undefined = apiResponse?.data?.site;
    const closedDates: string[] = apiSite?.closed_dates ?? [];
    const apiProducts: ApiProduct[] | undefined = apiResponse?.data?.site_products;

    const liveAddress = apiSite?.address ?? addressFallback;
    const livePhone = apiSite?.contact_phone ?? CONTACT_PHONE_FALLBACK;
    const liveEmail = apiSite?.contact_email ?? CONTACT_EMAIL_FALLBACK;
    const liveNavTitle = apiSite?.navigation_title ?? NAV_TITLE_FALLBACK;
    // Google map for this site, straight from the admin-entered map_url
    const mapEmbedUrl = getMapEmbedUrl(apiSite?.map_url);
    const liveSiteId = apiSite?.id;
    const liveSlug = apiSite?.slug ?? siteId;
    // Only close booking for the site matching the current URL slug
    const isSiteClosed =
        !!apiSite && apiSite.slug === siteId && apiSite.is_bookable === false;

    const liveSchedule: Record<string, string> = apiSite?.schedule
        ? formatScheduleFromApi(apiSite.schedule)
        : FALLBACK_SCHEDULE;

    const todayName = getTodayName();
    const todayHours = liveSchedule[todayName];
    const isOpen = !!todayHours && todayHours.toLowerCase() !== "closed";
    const openStatus = isOpen
        ? `Open Today ${todayHours}`
        : "Closed Today";

    const apiTimeSlots: string[] = apiSite?.time_slots ?? [];
    const isDateBookable = apiTimeSlots.length > 0;

    const hasLiveProducts = apiProducts && apiProducts.length > 0;

    const liveTimeSlots: string[] = isFetching
        ? []
        : isDateBookable
            ? apiTimeSlots
            : [];

    const isSelectedDateClosed = !!selectedDate && !!apiSite && !isDateBookable;
    const hasProducts = hasLiveProducts
        ? apiProducts!.length > 0
        : false;
    const isFetchingSlots = isFetching;
    const showAlert = showApiAlert || (!!siteId && isError);

    // Vehicle type filtering
    const filteredProducts: ApiProduct[] = selectedVehicleType
        ? (apiProducts ?? []).filter(
            (p) => p.type?.toLowerCase() === selectedVehicleType.toLowerCase()
        )
        : (apiProducts ?? []);

    // ── Analytics: the site's bookable services ─────────────────────────────
    const toItem = (p: ApiProduct) =>
        serviceItem({
            productId: p.product?.id ?? p.id,
            name: p.name,
            category: p.product?.category,
            variantType: p.type,
            siteId: liveSiteId,
            price: p.price,
        });
    useItemListTracking("site_booking_panel", "Site booking panel", (apiProducts ?? []).map(toItem), !!liveSiteId);

    // Schedule-based time range (closed-day detection)
    const rawSchedule: ApiSchedule | undefined = apiSite?.schedule as unknown as ApiSchedule | undefined;
    const daySchedule = rawSchedule ? getScheduleForDate(rawSchedule, queryDate) : null;
    const timeMin = normalizeTime(daySchedule?.from ?? null);
    const timeMax = normalizeTime(daySchedule?.to ?? null);
    const isDayClosed = !timeMin || !timeMax;

    // Reset vehicle type when date changes
    useEffect(() => {
        setSelectedVehicleType(null);
    }, [selectedDate]);

    // Close calendar on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (calendarRef.current && !calendarRef.current.contains(e.target as Node))
                setShowCalendar(false);
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    // Resolve the currently-selected product's name + parsed features,
    // whichever source (live API vs. preview fallback) is active.
    const activeProducts = hasLiveProducts ? filteredProducts : [];
    const safeSelectedIndex = Math.min(selectedProductIndex, activeProducts.length - 1);
    const selectedProductName = activeProducts[safeSelectedIndex]?.name ?? "";
    const selectedProductFeatures = hasLiveProducts
        ? parseFeatures(filteredProducts[safeSelectedIndex]?.product?.features)
        : [];

    const handleConfirm = () => {
        if (!selectedDate) {
            setDateError(true);
            return;
        }
        if (!hasProducts || !time) {
            setTimeError(true);
            return;
        }
        setTimeError(false);

        const safeIndex = Math.min(selectedProductIndex, activeProducts.length - 1);

        if (hasLiveProducts && apiProducts) {
            const p = filteredProducts[safeIndex];
            trackSelectItem("site_booking_panel", "Site booking panel", {
                ...toItem(p),
                index: Math.max(0, (apiProducts ?? []).indexOf(p)),
            });
            const params = new URLSearchParams({
                siteId: String(liveSiteId ?? ""),
                siteName: liveNavTitle,
                productId: String(p.id),
                productName: p.name,
                productPrice: String(p.price),
                productDuration: String(p.duration),
                productDescription: p.product.description,
                productImage: p.image ?? p.product?.image ?? "",
                date: selectedDate,
                time,
            });
            window.location.href = `/booking/${liveSlug}?${params.toString()}`;
        }
    };

    // Called when the user taps a day inside the Working Hours panel —
    // jumps the date picker straight to the next date on that weekday.
    const handleSelectWorkingDay = (day: string) => {
        setSelectedDate(getNextDateForDay(day, closedDates));
        setDateError(false);
    };

    const breadcrumbSegments = pathname?.split("/").filter(Boolean) ?? [];
    const breadcrumbItems: { label: string; href: string; isLast: boolean }[] = [];
    breadcrumbItems.push({ label: HOME_LABEL, href: HOME_HREF, isLast: breadcrumbSegments.length === 0 });
    breadcrumbSegments.forEach((seg, i) => {
        const href = "/" + breadcrumbSegments.slice(0, i + 1).join("/");
        const isLast = i === breadcrumbSegments.length - 1;
        const label = isLast ? liveNavTitle : decodeURIComponent(seg).replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        breadcrumbItems.push({ label, href, isLast });
    });

    return (
        <div className="min-h-screen flex flex-col bg-white font-sans antialiased">
            <style>{`
                .ds-calendar .react-calendar { width: 100%; }
                .ds-calendar .react-calendar__tile:disabled { color: #303030; text-decoration: line-through; opacity: 0.4; }
            `}</style>

            {/* API Alert Banner */}
            {showAlert && (
                <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 flex items-center gap-3">
                    <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                    </svg>
                    <p className="text-sm text-amber-800 font-medium">{apiErrorMessage}</p>
                </div>
            )}

            {/* Hero */}
            <HeroStrip
                heroTitlePrefix={HERO_TITLE}
                navigationTitle={liveNavTitle}
                address={liveAddress}
                openStatus={openStatus}
                isOpen={isOpen}
                homeLinkLabel={HOME_LABEL}
                homeLinkHref={HOME_HREF}
                locationsLinkLabel={LOCATIONS_LABEL}
                locationsLinkHref={LOCATIONS_HREF}
            />

            <main className="flex-1 max-w-7xl mx-auto w-full px-0 py-10">
                <div className="flex flex-col lg:flex-row gap-10 lg:gap-14 items-start">

                    {/* ── Left: Article ── */}
                    <article className="w-full order-2 lg:order-none lg:flex-1 min-w-0">

                        {/* ── Light hero band (was dark gradient) ── */}
                        <div className="bg-white border-b border-gray-200 px-6 pt-5 pb-8">
                            <div className="max-w-7xl mx-auto">

                                {isLoading ? (
                                    <div className="flex items-center gap-2 mb-4 flex-wrap">
                                        <div className="h-4 w-12 bg-gray-200 animate-pulse rounded" />
                                        <span className="text-gray-300 text-xs">›</span>
                                        <div className="h-4 w-24 bg-gray-200 animate-pulse rounded" />
                                        <span className="text-gray-300 text-xs">›</span>
                                        <div className="h-4 w-32 bg-gray-200 animate-pulse rounded" />
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-4 flex-wrap">
                                        {breadcrumbItems.map((item, i) => (
                                            <span key={i} className="contents">
                                                {i > 0 && <span className="text-gray-300 text-xs">›</span>}
                                                {item.isLast ? (
                                                    <span className="text-gray-900 font-medium">{item.label}</span>
                                                ) : (
                                                    <a href={item.href} className="text-gray-500 hover:text-gray-900 transition-colors no-underline">{item.label}</a>
                                                )}
                                            </span>
                                        ))}
                                    </div>
                                )}
                                {isLoading ? (
                                    <div className="h-10 w-3/4 bg-gray-200 animate-pulse rounded mb-5" />
                                ) : (
                                    <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold text-black tracking-tight leading-[1.15] mb-5">
                                        {apiSite?.name || liveNavTitle}
                                    </h1>
                                )}

                                {isLoading ? (
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <div className="h-8 w-48 bg-gray-200 animate-pulse rounded-full" />
                                        <div className="h-8 w-36 bg-gray-200 animate-pulse rounded-full" />
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <span className="inline-flex items-center gap-1.5 bg-gray-100 border border-gray-200 text-gray-700 text-sm font-medium px-3 py-1.5 rounded-full">
                                            <svg className="w-3.5 h-3.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                            {liveAddress}
                                        </span>
                                        <span className={`inline-flex items-center gap-1.5 ${isOpen
                                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                                            : "bg-red-50 border-red-200 text-red-700"
                                            } border text-sm font-medium px-3 py-1.5 rounded-full`}>
                                            <span className={`w-2 h-2 ${isOpen ? "bg-emerald-500" : "bg-red-500"} rounded-full inline-block`} />
                                            {openStatus}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* ── Content Editor (single rich text block) ── */}
                        <div className="px-6 py-6">
                            <RichContent html={contentEditor} className="prose prose-lg max-w-none" />
                        </div>

                        {/* ── Google Map (from API map_url) below the content ── */}
                        {mapEmbedUrl && (
                            <section className="px-6 pb-6">
                                <h3 className="text-base font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                    <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    {liveNavTitle}
                                </h3>
                                <SiteMap mapUrl={apiSite?.map_url} title={liveNavTitle} />
                            </section>
                        )}

                    </article>

                    {/* ── Right: Booking Panel ── */}
                    <aside className="w-full order-1 lg:order-none lg:w-[450px] shrink-0 lg:sticky lg:top-20">
                        <div id="book" className="bg-white border border-gray-200 rounded-3xl overflow-hidden">

                            <div className="px-6 py-5">
                                <h2 className="text-xl font-bold text-gray-800 tracking-tight mb-3">{BOOKING.panelTitle}</h2>

                                {/* Date closed warning */}
                                {isSelectedDateClosed && (
                                    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 mb-4 flex items-center gap-2">
                                        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                                        </svg>
                                        This location is closed on the selected date.
                                    </div>
                                )}

                                {/* ── Vehicle Type Filter ── */}
                                {hasLiveProducts && vehicleTypes.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-1.5 mb-3">
                                        <button
                                            type="button"
                                            onClick={() => { setSelectedVehicleType(null); setSelectedProductIndex(0); }}
                                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer ${
                                                !selectedVehicleType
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
                                                onClick={() => { setSelectedVehicleType(vt.name); setSelectedProductIndex(0); }}
                                                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border transition cursor-pointer capitalize ${
                                                    selectedVehicleType === vt.name
                                                        ? "bg-[#1F3A8A] text-white border-[#1F3A8A]"
                                                        : "bg-white text-gray-600 border-gray-300 hover:border-[#1F3A8A] hover:text-[#1F3A8A]"
                                                }`}
                                            >
                                                <Car className="w-3 h-3" />
                                                {vt.name}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Products */}
                                {isLoading ? (
                                    <div className="grid grid-cols-3 gap-2.5 mb-4">
                                        {[1, 2, 3].map((i) => (
                                            <div key={i} className="h-24 rounded-xl bg-gray-100 animate-pulse" />
                                        ))}
                                    </div>
                                ) : hasLiveProducts ? (
                                    <div className="grid grid-cols-3 gap-2.5 mb-2">
                                        {filteredProducts.map((p, i) => (
                                            <button
                                                key={p.id}
                                                type="button"
                                                onClick={() => setSelectedProductIndex(i)}
                                                className={[
                                                    "rounded-xl overflow-hidden border-2 text-left transition-all focus:outline-none",
                                                    selectedProductIndex === i ? "border-blue-700" : "border-gray-200 hover:border-blue-300",
                                                ].join(" ")}
                                            >
                                                {p.image ? (
                                                    <img src={p.image} alt={altText(p.name)} className="w-full h-16 object-cover block" />
                                                ) : p.product?.image ? (
                                                    <img src={p.product.image} alt={altText(p.name)} className="w-full h-16 object-cover block" />
                                                ) : (
                                                    <div className="w-full h-16 bg-gray-100 flex items-center justify-center">
                                                        <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                        </svg>
                                                    </div>
                                                )}
                                                <div className="p-2">
                                                    <p className={["text-xs font-semibold leading-snug",
                                                        selectedProductIndex === i ? "text-blue-700" : "text-gray-800"
                                                    ].join(" ")}>
                                                        {p.name}
                                                    </p>
                                                    {p.type && (
                                                        <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded-full bg-green-700 text-white text-[9px] font-semibold uppercase tracking-wide">
                                                            <Car className="w-2.5 h-2.5" />
                                                            {p.type}
                                                        </span>
                                                    )}
                                                    <p className="text-sm font-bold text-blue-700 mt-0.5">€{p.price}</p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800 mb-4">
                                        {BOOKING.noProductsText}
                                    </div>
                                )}

                                {/* ── Toggleable Service Info / Features panel ── */}
                                {hasProducts && (
                                    <ProductDetailsToggle
                                        productName={selectedProductName}
                                        features={selectedProductFeatures}
                                        serviceInfoLabel={BOOKING.serviceInfoLabel}
                                        featuresIncludedLabel={BOOKING.featuresIncludedLabel}
                                    />
                                )}

                                {/* Date / Time — BookingSearch style */}
                                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 mb-5">
                                    <div className="flex flex-col gap-3 mb-3">
                                        {/* Date — calendar popup */}
                                        <div ref={calendarRef}>
                                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                                                {BOOKING.dateLabel}
                                            </label>
                                            <div className="relative">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowCalendar(!showCalendar)}
                                                    className="w-full flex items-center cursor-pointer rounded-xl border border-gray-300 px-3 py-2.5 text-left focus:outline-none focus:ring-2 focus:ring-blue-500 transition bg-white hover:border-blue-400"
                                                >
                                                    <CalendarIcon className="w-4 h-4 text-blue-600 mr-2 shrink-0" />
                                                    <span className={`flex-1 text-sm font-medium ${selectedDate ? "text-gray-900" : "text-gray-500"}`}>
                                                        {selectedDate
                                                            ? new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
                                                            : "Select Date"}
                                                    </span>
                                                    <ChevronDown className={`w-4 h-4 text-gray-500 shrink-0 transition-transform duration-200 ${showCalendar ? "rotate-180" : ""}`} />
                                                </button>

                                                {showCalendar && (
                                                    <div className="ds-calendar absolute z-50 mt-2 bg-white rounded-2xl shadow-2xl border border-gray-100 p-5 w-full">
                                                        <Calendar
                                                            value={selectedDate ? new Date(`${selectedDate}T00:00:00`) : null}
                                                            onChange={(value) => {
                                                                const d = value as Date;
                                                                const yyyy = d.getFullYear();
                                                                const mm = String(d.getMonth() + 1).padStart(2, "0");
                                                                const dd = String(d.getDate()).padStart(2, "0");
                                                                setSelectedDate(`${yyyy}-${mm}-${dd}`);
                                                                setDateError(false);
                                                                setTime("");
                                                                setTimeError(false);
                                                                setShowCalendar(false);
                                                            }}
                                                            tileDisabled={({ date }) => {
                                                                const today = new Date();
                                                                today.setHours(0, 0, 0, 0);
                                                                if (date < today) return true;
                                                                const yyyy = date.getFullYear();
                                                                const mm = String(date.getMonth() + 1).padStart(2, "0");
                                                                const dd = String(date.getDate()).padStart(2, "0");
                                                                return closedDates.includes(`${yyyy}-${mm}-${dd}`);
                                                            }}
                                                            minDetail="month"
                                                            next2Label={null}
                                                            prev2Label={null}
                                                            locale="en-US"
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                            {dateError && (
                                                <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                                                    <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                    </svg>
                                                    Please select a date.
                                                </p>
                                            )}
                                        </div>

                                        {/* Time — time slots dropdown */}
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                                                {BOOKING.timeLabel}
                                            </label>
                                            <TimeSlotsDropdown
                                                value={time}
                                                onChange={(val) => { setTime(val); setTimeError(false); }}
                                                disabled={!selectedDate || !hasProducts || isSelectedDateClosed || isFetchingSlots}
                                                isLoading={isFetchingSlots}
                                                slots={liveTimeSlots}
                                                emptyText={selectedDate && isDayClosed ? "Closed on this day" : undefined}
                                                variant="box-sm"
                                            />
                                            {timeError && (
                                                <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                                                    <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                                    </svg>
                                                    {BOOKING.timeErrorText}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={handleConfirm}
                                        disabled={isSiteClosed || !hasProducts || isSelectedDateClosed || isFetchingSlots}
                                        className={[
                                            "w-full font-semibold rounded-xl py-3 text-sm transition-colors",
                                            isSiteClosed || !hasProducts || isSelectedDateClosed || isFetchingSlots
                                                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                                                : "bg-blue-900 hover:bg-blue-600 cursor-pointer active:bg-blue-700 text-white",
                                        ].join(" ")}
                                    >
                                        {BOOKING.buttonLabel}
                                    </button>
                                    {isSiteClosed && (
                                        <p className="text-xs text-red-500 mt-2 text-center font-medium">
                                            Site has been closed
                                        </p>
                                    )}
                                </div>

                                <div className="border-t border-gray-100 my-5" />

                                {/* Address */}
                                {isLoading ? (
                                    <div className="flex items-start gap-3 mb-4">
                                        <div className="w-8 h-8 bg-gray-100 rounded-lg animate-pulse shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                            <div className="h-3 w-16 bg-gray-200 animate-pulse rounded mb-1.5" />
                                            <div className="h-4 w-48 bg-gray-200 animate-pulse rounded" />
                                        </div>
                                    </div>
                                ) : (
                                <div className="flex items-start gap-3 mb-4">
                                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                                        <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">{BOOKING.addressLabel}</p>
                                        <p className="text-sm font-medium text-gray-800 leading-relaxed">{liveAddress}</p>
                                    </div>
                                </div>
                                )}

                                {/* Contact */}
                                {isLoading ? (
                                    <div className="flex items-start gap-3 mb-5">
                                        <div className="w-8 h-8 bg-gray-100 rounded-lg animate-pulse shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                            <div className="h-3 w-16 bg-gray-200 animate-pulse rounded mb-1.5" />
                                            <div className="h-4 w-32 bg-gray-200 animate-pulse rounded mb-1" />
                                            <div className="h-4 w-40 bg-gray-200 animate-pulse rounded" />
                                        </div>
                                    </div>
                                ) : (
                                <div className="flex items-start gap-3 mb-5">
                                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                                        <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">{BOOKING.contactLabel}</p>
                                        <p className="text-sm font-medium text-gray-800">{livePhone}</p>
                                        <a href={`mailto:${liveEmail}`} className="text-sm text-blue-700 hover:underline no-underline">{liveEmail}</a>
                                    </div>
                                </div>
                                )}

                                {/* Working Hours — now selectable */}
                                <div className="mt-6">
                                    <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                                        <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        {BOOKING.workingHoursLabel}
                                    </h3>
                                    {isLoading ? (
                                        <div className="rounded-xl overflow-hidden border border-gray-200">
                                            {DAYS.map((day) => (
                                                <div key={day} className="w-full flex items-center justify-between px-4 py-2.5 border-b border-gray-100 last:border-b-0">
                                                    <div className="h-4 w-20 bg-gray-200 animate-pulse rounded" />
                                                    <div className="h-4 w-24 bg-gray-200 animate-pulse rounded" />
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <>
                                            <WorkingHours
                                                schedule={liveSchedule}
                                                selectedDate={selectedDate}
                                                onSelectDay={handleSelectWorkingDay}
                                            />
                                            <p className="text-[11px] text-gray-400 mt-2">
                                                Tap a day to jump the date picker to that day.
                                            </p>
                                        </>
                                    )}
                                </div>

                            </div>
                        </div>
                    </aside>
                </div>
            </main>
        </div>
    );
};

// ─────────────────────────────────────────────
// Puck Custom Field: Rich Text
// ─────────────────────────────────────────────
function makePuckRichField(label: string) {
    return {
        type: "custom" as const,
        label,
        render: ({
            value,
            onChange,
        }: {
            value: string;
            onChange: (v: string) => void;
        }) => <RichTextEditor value={value} onChange={onChange} />,
    };
}

// ─────────────────────────────────────────────
// Puck Config
// ─────────────────────────────────────────────
export const DefaultSiteConfig: ComponentConfig<DefaultSiteProps> = {
    label: "Default Site",
    defaultProps: {
        address: "123 Main Street, Dublin, Ireland",
        contentEditor:
            "<h2>Professional Car Valeting at Dublin City Centre</h2>" +
            "<p>Looking for professional valeting services? Our car valet centre has years of experience, providing the best care and services that will leave your vehicle shining!</p>" +
            "<p>It's so convenient to book a valeting service with us. Just reserve your slot online and arrive at the car park. When you're finished, your car will be ready and waiting in pristine condition.</p>" +
            "<h2>Directions to Our Car Wash &amp; Valet</h2>" +
            "<p>We're located at the address below. Contact us at the phone or email listed in the booking panel.</p>" +
            "<h2>Best Car Valeting Services</h2>" +
            "<p style='color:#1d4ed8;font-weight:500'>Hire our car valeting services to give your car a brand new shine!</p>" +
            "<p>Car valeting is more essential to your car than you might think. Your car will hold its value if it is properly looked after.</p>",
        apiErrorMessage: "Cannot get data from API. Showing preview content — connect your API to load live services and time slots.",
        showApiAlert: false,
    },

    fields: {
        // ── Address (fallback) ──
        address: { type: "text", label: "Address (fallback)" },

        // ── Content — single rich text editor ──
        contentEditor: makePuckRichField("Content Editor"),

        // ── API Alert ──
        showApiAlert: {
            type: "radio", label: "Show API Alert Banner",
            options: [{ label: "Yes", value: true }, { label: "No", value: false }],
        },
        apiErrorMessage: { type: "textarea", label: "API Alert Message" },
    },

    render: (props) => <DefaultSite {...props} />,
};

export default DefaultSite;
