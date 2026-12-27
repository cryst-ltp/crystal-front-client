"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ComponentConfig } from "@measured/puck";
import { useGetSiteByDateQuery } from "@/lib/redux/api/siteDetailsApi";
import SiteMap from "@/components/shared/SiteMap";
import { useItemListTracking } from "@/lib/analytics/hooks";
import { serviceItem, trackSelectItem } from "@/lib/analytics/ecommerce";

import { altText } from "@/components/puck/shared/imageAlt";
const SITE_LIST_ID = "site_booking_panel";
const SITE_LIST_NAME = "Site booking panel";

// ─── Helpers ──────────────────────────────────────────────────────────────────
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

// ─── Types ────────────────────────────────────────────────────────────────────
interface ScheduleDay {
    from: string | null;
    to: string | null;
}

interface SiteProduct {
    id: number;
    name: string;
    price: number;
    duration: number;
    image: string | null;
    product: {
        id: number;
        name: string;
        description: string;
        category: string;
        image: string | null;
    };
}

interface Site {
    id: number;
    name: string;
    slug: string;
    address: string;
    contact_phone: string;
    contact_email: string;
    navigation_title: string;
    map_url?: string | null;
    schedule: Record<string, ScheduleDay>;
    closed_dates: string[];
    time_slots: string[];
}

interface ApiResponse {
    message: string;
    data: {
        site: Site;
        site_products: SiteProduct[];
    };
}

export type SiteDetailsProps = {
    introHeading: string;
    introParagraph1: string;
    introParagraph2: string;
    directionsHeading: string;
    servicesHeading: string;
    servicesSubtitle: string;
    servicesParagraph: string;
    features: string;
};

// ─── Default Props ────────────────────────────────────────────────────────────
const defaultProps: SiteDetailsProps = {
    introHeading: "Professional Car Valeting at Your Location",
    introParagraph1:
        "Looking for professional valeting services? Our car valet centre has years of experience, providing the best care and services that will leave your vehicle shining!",
    introParagraph2:
        "It's so convenient to book a valeting service with us. Just reserve your slot online and arrive at the car park. When you're finished, your car will be ready and waiting in pristine condition.",
    directionsHeading: "Directions to Our Car Wash & Valet",
    servicesHeading: "Best Car Valeting Services",
    servicesSubtitle:
        "Hire our car valeting services to give your car a brand new shine!",
    servicesParagraph:
        "Car valeting is more essential to your car than you might think. Your car will hold its value if it is properly looked after.",
    features:
        "Premium Products,Eco-Friendly,Fully Insured,Same-Day Service,Online Booking",
};

// ─── Hero Strip ───────────────────────────────────────────────────────────────
function HeroStrip({
    site,
    todaySchedule,
}: {
    site: Site;
    todaySchedule: ScheduleDay | null;
}) {
    const openStatus = todaySchedule
        ? `Open Today ${formatTime(todaySchedule.from!)}–${formatTime(todaySchedule.to!)}`
        : "Closed Today";

    return (
        <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-blue-800 px-6 pt-12 pb-10">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-2 text-sm text-white/50 mb-5 flex-wrap">
                    <Link href="/" className="text-white/70 hover:text-white transition-colors no-underline">
                        Home
                    </Link>
                    <span className="text-white/30 text-xs">›</span>
                    <Link href="/locations" className="text-white/70 hover:text-white transition-colors no-underline">
                        Valet Centres
                    </Link>
                    <span className="text-white/30 text-xs">›</span>
                    <span className="text-white/90">{site.navigation_title}</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight mb-5">
                    Valeting {site.navigation_title}
                </h1>

                <div className="flex items-center gap-3 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 bg-white/10 border border-white/15 text-white/85 text-sm font-medium px-3 py-1.5 rounded-full">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {site.address}
                    </span>
                    <span
                        className={`inline-flex items-center gap-1.5 ${todaySchedule
                            ? "bg-emerald-500/20 border-emerald-400/30 text-emerald-300"
                            : "bg-red-500/20 border-red-400/30 text-red-300"
                            } border text-sm font-medium px-3 py-1.5 rounded-full`}
                    >
                        <span
                            className={`w-2 h-2 ${todaySchedule ? "bg-emerald-400" : "bg-red-400"
                                } rounded-full inline-block`}
                        />
                        {openStatus}
                    </span>
                </div>
            </div>
        </div>
    );
}

// ─── Working Hours ────────────────────────────────────────────────────────────
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];

function WorkingHours({
    schedule,
    closedDates,
}: {
    schedule: Record<string, ScheduleDay>;
    closedDates: string[];
}) {
    const todayName = getTodayName();
    const todayDate = getTodayDate();
    const isClosedToday = closedDates.includes(todayDate);

    return (
        <div className="mt-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Working Hours
            </h3>
            <div className="rounded-xl overflow-hidden border border-gray-200">
                {DAYS.map((day, i) => {
                    const isToday = day === todayName;
                    const daySchedule = schedule[day];
                    const isClosed =
                        !daySchedule?.from || (isToday && isClosedToday);
                    const hoursText = isClosed
                        ? "Closed"
                        : `${formatTime(daySchedule.from!)} – ${formatTime(daySchedule.to!)}`;

                    return (
                        <div
                            key={day}
                            className={[
                                "flex items-center justify-between px-4 py-2.5 text-sm",
                                i !== DAYS.length - 1 ? "border-b border-gray-100" : "",
                                isToday ? "bg-blue-50" : i % 2 === 0 ? "bg-white" : "bg-gray-50",
                            ].join(" ")}
                        >
                            <span
                                className={[
                                    "font-medium flex items-center gap-2",
                                    isToday ? "text-blue-700" : "text-gray-700",
                                ].join(" ")}
                            >
                                {day.charAt(0).toUpperCase() + day.slice(1)}
                                {isToday && (
                                    <span className="text-[10px] font-semibold uppercase tracking-wide bg-blue-700 text-white px-1.5 py-0.5 rounded-full">
                                        Today
                                    </span>
                                )}
                            </span>
                            <span
                                className={[
                                    "font-medium tabular-nums text-sm",
                                    isClosed
                                        ? "text-red-500"
                                        : isToday
                                            ? "text-blue-700"
                                            : "text-gray-600",
                                ].join(" ")}
                            >
                                {hoursText}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ─── Booking Panel ────────────────────────────────────────────────────────────
const FALLBACK_IMG =
    "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=300&q=80";

function BookingPanel({
    site,
    products,
    date,
    onDateChange,
    timeSlots,
    isFetchingSlots,
}: {
    site: Site;
    products: SiteProduct[];
    date: string;
    onDateChange: (d: string) => void;
    timeSlots: string[];
    isFetchingSlots: boolean;
}) {
    const router = useRouter();
    const [selected, setSelected] = useState(0);
    const [time, setTime] = useState("");
    const [timeError, setTimeError] = useState(false);

    const hasProducts = products.length > 0;
    const selectedProduct = hasProducts
        ? products[Math.min(selected, products.length - 1)]
        : null;

    const toItem = (p: SiteProduct) =>
        serviceItem({ productId: p.product?.id ?? p.id, name: p.name, category: p.product?.category, siteId: site.id, price: p.price });
    useItemListTracking(SITE_LIST_ID, SITE_LIST_NAME, products.map(toItem));
    console.log("Selected product:", site, products);
    // Check if the selected date is a closed date
    const isSelectedDateClosed = site.closed_dates.includes(date);

    // Get day name for selected date to check schedule
    const selectedDayName = new Date(date)
        .toLocaleDateString("en-GB", { weekday: "long" })
        .toLowerCase();
    const selectedDaySchedule = site.schedule[selectedDayName];
    const isSelectedDayOffSchedule = !selectedDaySchedule?.from;

    // Combined: closed if date is in closed_dates OR day has no schedule
    const isDateUnavailable = isSelectedDateClosed || isSelectedDayOffSchedule;

    const handleDateChange = (newDate: string) => {
        setTime("");
        setTimeError(false);
        onDateChange(newDate);
    };

    const handleConfirm = () => {
        if (!hasProducts || !time || isDateUnavailable) {
            setTimeError(true);
            return;
        }
        setTimeError(false);
        const p = selectedProduct!;
        trackSelectItem(SITE_LIST_ID, SITE_LIST_NAME, { ...toItem(p), index: Math.min(selected, products.length - 1) });
        const params = new URLSearchParams({
            siteId: String(site.id),
            siteName: site.name,
            productId: String(p.id),
            productName: p.name,
            productPrice: String(p.price),
            productDuration: String(p.duration),
            productDescription: p.product.description,
            productImage: p.image ?? p.product.image ?? "",
            date,
            time,
        });
        router.push(`/booking/valet?${params.toString()}`);
    };

    return (
        <div id="book" className="bg-white border border-gray-200 rounded-3xl overflow-hidden">
            <div className="bg-blue-900 px-6 pt-6 pb-5">
                <h2 className="text-2xl font-bold text-white tracking-tight mb-1">Book Now</h2>
                <p className="text-sm text-white/55">Select a service and pick your slot</p>
            </div>

            <div className="px-6 py-5">
                {/* ── Service Selector ── */}
                {hasProducts ? (
                    <div className="grid grid-cols-3 gap-2.5 mb-4">
                        {products.map((p, i) => (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => setSelected(i)}
                                className={[
                                    "rounded-xl overflow-hidden border-2 text-left transition-all focus:outline-none",
                                    selected === i
                                        ? "border-blue-700"
                                        : "border-gray-200 hover:border-blue-300",
                                ].join(" ")}
                            >
                                <img
                                    src={p.image ?? p.product.image ?? FALLBACK_IMG}
                                    alt={altText(p.name)}
                                    className="w-full h-16 object-cover block"
                                />
                                <div className="p-2">
                                    <p
                                        className={[
                                            "text-xs font-semibold leading-snug",
                                            selected === i ? "text-blue-700" : "text-gray-800",
                                        ].join(" ")}
                                    >
                                        {p.name}
                                    </p>
                                    <p className="text-sm font-bold text-blue-700 mt-0.5">
                                        €{p.price}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800 mb-4">
                        No services are currently available for booking at this location.
                    </div>
                )}

                {/* ── Date / Time / Book ── */}
                <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 mb-5">
                    <div className="grid grid-cols-2 gap-3 mb-3">
                        {/* Date picker */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                                Date
                            </label>
                            <input
                                type="date"
                                value={date}
                                min={getTodayDate()}
                                onChange={(e) => handleDateChange(e.target.value)}
                                className="w-full border cursor-pointer border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition"
                            />
                        </div>

                        {/* Time picker */}
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                                Time 
                            </label>

                            {isFetchingSlots ? (
                                <div className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-400 bg-gray-100 animate-pulse">
                                    Loading slots…
                                </div>
                            ) : isDateUnavailable ? (
                                <div className="w-full border border-red-200 rounded-lg px-3 py-2 text-sm text-red-500 bg-red-50">
                                    Closed this day
                                </div>
                            ) : (
                                <select
                                    value={time}
                                    onChange={(e) => {
                                        setTime(e.target.value);
                                        setTimeError(false);
                                    }}
                                    disabled={timeSlots.length === 0}
                                    className={[
                                        "w-full border rounded-lg px-3 py-2 text-sm cursor-pointer text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent transition",
                                        timeError
                                            ? "border-red-400 ring-1 ring-red-400"
                                            : "border-gray-300",
                                    ].join(" ")}
                                >
                                    <option value="">Select time</option>
                                    {timeSlots.length > 0 ? (
                                        timeSlots.map((t) => (
                                            <option key={t} value={t}>
                                                {formatTime(t)}
                                            </option>
                                        ))
                                    ) : (
                                        <option value="" disabled>
                                            No available slots
                                        </option>
                                    )}
                                </select>
                            )}

                            {timeError && !isDateUnavailable && (
                                <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                                    <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path
                                            fillRule="evenodd"
                                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                    Please select a time slot.
                                </p>
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={!hasProducts || !time || isFetchingSlots || isDateUnavailable}
                        className={[
                            "w-full font-semibold rounded-xl py-3 text-sm transition-colors",
                            !hasProducts || !time || isFetchingSlots || isDateUnavailable
                                ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                                : "bg-blue-900 hover:bg-blue-600 cursor-pointer active:bg-blue-700 text-white",
                        ].join(" ")}
                    >
                        Book Now
                    </button>
                </div>

                <div className="border-t border-gray-100 my-5" />
                <h3 className="text-sm font-bold text-gray-900 mb-4 tracking-tight">Service Info</h3>

                {/* Address */}
                <div className="flex items-start gap-3 mb-4">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                        <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">
                            Address
                        </p>
                        <p className="text-sm font-medium text-gray-800 leading-relaxed">
                            {site.address}
                        </p>
                    </div>
                </div>

                {/* Contact */}
                <div className="flex items-start gap-3 mb-5">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                        <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">
                            Contact
                        </p>
                        <p className="text-sm font-medium text-gray-800">{site.contact_phone}</p>
                        <a
                            href={`mailto:${site.contact_email}`}
                            className="text-sm text-blue-700 hover:underline no-underline"
                        >
                            {site.contact_email}
                        </a>
                    </div>
                </div>

                <WorkingHours schedule={site.schedule} closedDates={site.closed_dates} />
            </div>
        </div>
    );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────
function PageSkeleton() {
    return (
        <div className="min-h-screen bg-white animate-pulse">
            <div className="h-48 bg-slate-800" />
            <div className="max-w-7xl mx-auto px-4 py-10 flex gap-10">
                <div className="flex-1 space-y-4">
                    <div className="h-6 bg-gray-200 rounded w-2/3" />
                    <div className="h-4 bg-gray-200 rounded w-full" />
                    <div className="h-4 bg-gray-200 rounded w-5/6" />
                </div>
                <div className="w-96 h-96 bg-gray-200 rounded-3xl" />
            </div>
        </div>
    );
}

// ─── Main Puck Render Component ───────────────────────────────────────────────
function SiteDetailsComponent(props: SiteDetailsProps) {
    const {
        introHeading,
        introParagraph1,
        introParagraph2,
        directionsHeading,
        servicesHeading,
        servicesSubtitle,
        servicesParagraph,
        features,
    } = props;

    const params = useParams();
    const slug = params?.site as string;

    // Default to today's date; changing this re-triggers the query for fresh time_slots
    const [selectedDate, setSelectedDate] = useState(getTodayDate());

    const { data, isLoading, isFetching, isError } =
        useGetSiteByDateQuery(
            { siteId: slug, entryDate: selectedDate },
            { skip: !slug },
        );

    if (isLoading) return <PageSkeleton />;

    const apiData = (data as ApiResponse | undefined)?.data;

    if (isError || !apiData) {
        return (
            <div className="min-h-screen flex items-center justify-center text-gray-500">
                Failed to load site data.
            </div>
        );
    }

    const { site, site_products } = apiData;
    console.log("Fetched site data:", site);

    const todayName = getTodayName();
    const todayDate = getTodayDate();
    const isClosedToday = site.closed_dates?.includes(todayDate);

    // todaySchedule is null when site is closed today or has no schedule entry
    const todaySchedule: ScheduleDay | null =
        !isClosedToday && site.schedule[todayName]?.from
            ? site.schedule[todayName]
            : null;

    // time_slots come from the API response — they update when selectedDate changes
    const timeSlots: string[] = site.time_slots ?? [];

    const featureList = features
        .split(",")
        .map((f: string) => f.trim())
        .filter(Boolean);

    return (
        <div className="min-h-screen flex flex-col bg-white font-sans antialiased">
            <HeroStrip site={site} todaySchedule={todaySchedule} />

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex flex-col lg:flex-row gap-10 lg:gap-14 items-start">

                    {/* ── Editable Article Content (from Puck editor) ── */}
                    <div className="w-full lg:flex-1 min-w-0 abc">
                        <article>
                            <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">
                                {introHeading}
                            </h2>
                            <p className="text-base leading-8 text-gray-600 mb-5">
                                {introParagraph1}
                            </p>
                            <p className="text-base leading-8 text-gray-600 mb-8">
                                {introParagraph2}
                            </p>

                            <h2 className="text-xl font-bold text-gray-900 mb-3 tracking-tight">
                                {directionsHeading}
                            </h2>
                            <p className="text-base leading-8 text-gray-600 mb-2">
                                We&apos;re located at {site.address}. Contact us at{" "}
                                <a
                                    href={`tel:${site.contact_phone}`}
                                    className="text-blue-700 hover:underline"
                                >
                                    {site.contact_phone}
                                </a>{" "}
                                or{" "}
                                <a
                                    href={`mailto:${site.contact_email}`}
                                    className="text-blue-700 hover:underline"
                                >
                                    {site.contact_email}
                                </a>
                                .
                            </p>

                            <SiteMap mapUrl={site.map_url} title={site.navigation_title} className="my-8" />

                            <h2 className="text-xl font-bold text-gray-900 mb-3 tracking-tight">
                                {servicesHeading}
                            </h2>
                            <p className="text-base leading-8 text-blue-700 font-medium mb-4">
                                {servicesSubtitle}
                            </p>
                            <p className="text-base leading-8 text-gray-600 mb-5">
                                {servicesParagraph}
                            </p>

                            <div className="flex flex-wrap gap-2 mt-8">
                                {featureList.map((f: string) => (
                                    <span
                                        key={f}
                                        className="text-sm font-medium text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-full"
                                    >
                                        {f}
                                    </span>
                                ))}
                            </div>
                        </article>
                    </div>

                    {/* ── Booking Panel — API-driven, not editable via Puck ── */}
                    <aside className="w-full lg:w-96 shrink-0 lg:sticky lg:top-20">
                        <BookingPanel
                            site={site}
                            products={site_products}
                            date={selectedDate}
                            onDateChange={setSelectedDate}
                            timeSlots={timeSlots}
                            isFetchingSlots={isFetching}
                        />
                    </aside>

                </div>
            </main>
        </div>
    );
}

// ─── Puck Config Export ───────────────────────────────────────────────────────
export const SiteDetailsConfig: ComponentConfig<SiteDetailsProps> = {
    label: "Site Details",
    defaultProps,
    fields: {
        introHeading: {
            type: "text",
            label: "Intro Heading",
        },
        introParagraph1: {
            type: "textarea",
            label: "Intro Paragraph 1",
        },
        introParagraph2: {
            type: "textarea",
            label: "Intro Paragraph 2",
        },
        directionsHeading: {
            type: "text",
            label: "Directions Heading",
        },
        servicesHeading: {
            type: "text",
            label: "Services Heading",
        },
        servicesSubtitle: {
            type: "text",
            label: "Services Subtitle (Blue Text)",
        },
        servicesParagraph: {
            type: "textarea",
            label: "Services Paragraph",
        },
        features: {
            type: "textarea",
            label: "Feature Badges (comma-separated)",
        },
    },
    render: (props) => <SiteDetailsComponent {...props} />,
};

export default SiteDetailsComponent;