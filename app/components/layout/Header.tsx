"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
// ── FIX: import Redux hooks + customerAuth slice ──────────────────────────────
import { useDispatch, useSelector } from "react-redux";
import { useHydrated } from "@/hooks/useHydrated";
import type { RootState, AppDispatch } from "@/lib/redux/store";
import { customerLogout } from "@/lib/redux/slices/customerAuthSlice";
// ─────────────────────────────────────────────────────────────────────────────
import {
    Menu,
    X,
    ChevronDown,
    MapPin,
    Loader2,
    User,
    LogOut,
    Settings,
    ChevronRight,
} from "lucide-react";
import { useGetSitesQuery } from "@/lib/redux/api/sitesApi";
import {
    useGetLocationPageQuery,
    useGetLocationsWithPagesQuery,
    type LocationPage,
} from "@/lib/redux/api/locationsApi";
import { useGetLayoutQuery } from "@/lib/redux/api/layoutApi";
import Image from "next/image";
import { stripStaticServicesPage } from "@/components/puck/Layout/Header";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuthUser {
    name: string;
    email: string;
    avatarUrl?: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

// Removed hardcoded services - now dynamic.
const serviceItems: any[] = [];

// Removed hardcoded navigation - now dynamic.
const navItems: any[] = [];

// ─── Sub-components ───────────────────────────────────────────────────────────

function AvatarFallback({ name }: { name: string }) {
    const initials = name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() ?? "")
        .join("");

    return (
        <span className="flex items-center justify-center w-full h-full text-xs font-bold text-[#0D32A3] bg-yellow-400 rounded-full select-none">
            {initials}
        </span>
    );
}

function UserAvatar({
    user,
    size = "md",
}: {
    user: AuthUser;
    size?: "sm" | "md";
}) {
    const dim = size === "sm" ? 28 : 36; // px value (w-7 = 28px, w-9 = 36px)

    return (
        <div
            className={`${
                size === "sm" ? "w-7 h-7" : "w-9 h-9"
            } rounded-full overflow-hidden shrink-0`}
        >
            {user.avatarUrl ? (
                <Image
                    src={user.avatarUrl}
                    alt={user.name}
                    width={dim}
                    height={dim}
                    className="w-full h-full object-cover"
                />
            ) : (
                <AvatarFallback name={user.name} />
            )}
        </div>
    );
}

function LocationPageLink({
    page,
    mobile = false,
    onNavigate,
    isActive,
}: {
    page: LocationPage;
    mobile?: boolean;
    onNavigate?: () => void;
    isActive: (href: string) => boolean;
}) {
    const { data, isLoading, isError } = useGetLocationPageQuery(page.id);
    const locationPage = data?.data.page;

    if (isLoading) return null;
    if (isError) {
        return (
            <span className={mobile ? "block px-2 py-1 text-xs text-red-300" : "block px-2 py-1.5 text-sm text-red-500"}>
                Unable to load {page.title}
            </span>
        );
    }
    if (locationPage?.source !== "location") return null;

    const href = `/${locationPage.slug}`;

    return (
        <Link
            href={href}
            onClick={onNavigate}
            className={mobile
                ? `block text-xs font-semibold transition py-1 px-2 rounded ${isActive(href) ? "text-yellow-500" : "text-gray-300 hover:text-yellow-500"}`
                : `block text-sm font-semibold px-2 py-1.5 rounded transition ${isActive(href) ? "text-yellow-500 bg-yellow-50" : "text-gray-600 hover:text-yellow-500 hover:bg-gray-50"}`
            }
        >
            {locationPage.title}
        </Link>
    );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Header({ puckData }: { puckData?: any }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [closeTimeout, setCloseTimeout] = useState<ReturnType<
        typeof setTimeout
    > | null>(null);
    const [mobileOpenDropdowns, setMobileOpenDropdowns] = useState<
        Record<string, boolean>
    >({});
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const pathname = usePathname();
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();
    const { user: rawUser, isAuthenticated: authFromCookie } = useSelector(
        (s: RootState) => s.customerAuth,
    );
    // Server HTML is always "logged out" (no cookies there); switch to the
    // logged-in UI only after hydration so the first render matches.
    const hydrated = useHydrated();
    const isAuthenticated = hydrated && authFromCookie;

    const { data: layoutResponse, isLoading: layoutLoading } = useGetLayoutQuery(undefined);

    // Map the Redux user shape → local AuthUser (adjust field names if your
    // customerAuth slice stores them differently, e.g. user.full_name etc.)
    const user: AuthUser | null =
        isAuthenticated && rawUser
            ? {
                name:
                    (rawUser as { name?: string; full_name?: string }).name ||
                    (rawUser as { name?: string; full_name?: string }).full_name ||
                    (rawUser as { email?: string }).email || // fallback to email if no name
                    "User",
                email: (rawUser as { email?: string }).email ?? "",
                avatarUrl:
                    (rawUser as { avatar?: string; avatarUrl?: string }).avatarUrl ||
                    (rawUser as { avatar?: string }).avatar ||
                    undefined,
            }
            : null;
    // ─────────────────────────────────────────────────────────────────────────

    const { data: sitesData, isLoading: sitesLoading } =
        useGetSitesQuery(undefined);
    const {
        data: locationPagesData,
        isError: locationPagesError,
    } = useGetLocationsWithPagesQuery();
    const allLocations = sitesData?.data?.locations ?? [];
    const locationPages = locationPagesData?.data ?? [];

    // Resolve global header data from Layout API
    const layoutData = layoutResponse?.data;
    const globalHeaderProps = layoutData?.header?.content?.[0]?.props || 
                            layoutData?.header?.props ||
                            layoutData?.header;
    
    // Page-specific header data from puckData prop
    const pageHeaderProps = puckData?.content?.[0]?.props || 
                          puckData?.props ||
                          puckData;

    // Resolve nav items: Layout API > Page Puck Props > default
    // The static /services page is excluded from the menu (see stripStaticServicesPage)
    const resolvedNavItems = stripStaticServicesPage(
        (Array.isArray(globalHeaderProps?.items) && globalHeaderProps.items.length > 0)
            ? globalHeaderProps.items
            : (Array.isArray(pageHeaderProps?.items) && pageHeaderProps.items.length > 0)
                ? pageHeaderProps.items
                : navItems
    );
    
    // Resolve logo
    const resolvedLogo = globalHeaderProps?.logo || pageHeaderProps?.logo || "/images/logo.png";

    // Get context from Redux (current page context)
    const { site_id: reduxSiteId, location_id: reduxLocationId } = useSelector((s: RootState) => s.pageContext);

    // Extract context from puckData if provided (header props)
    const rootProps = (puckData?.root?.props || puckData?.props || {}) as any;
    const headerSiteId = rootProps.site_id;
    const headerLocationId = rootProps.location_id;

    // Use Redux context if available (per-page logic), cross-checked with header props
    // The user mentioned "automatically" using the page identifiers
    const contextSiteId = reduxSiteId || headerSiteId;
    const contextLocationId = reduxLocationId || headerLocationId;

    // Close user menu on outside click
    useEffect(() => {
        function handleOutsideClick(e: MouseEvent) {
            if (
                userMenuRef.current &&
                !userMenuRef.current.contains(e.target as Node)
            ) {
                setUserMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    const isActive = (href: string) => {
        if (href === "/") return pathname === "/";
        return pathname.startsWith(href);
    };

    const handleMouseEnter = (key: string) => {
        if (closeTimeout) clearTimeout(closeTimeout);
        setActiveDropdown(key);
    };

    const handleMouseLeave = () => {
        const t = setTimeout(() => setActiveDropdown(null), 120);
        setCloseTimeout(t);
    };

    const toggleMobileDropdown = (key: string) => {
        setMobileOpenDropdowns((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    // ── FIX: Real logout — clears Redux + cookie via customerLogout action ────
    const handleLogout = () => {
        dispatch(customerLogout());
        setUserMenuOpen(false);
        router.push("/user-login");
    };
    // ─────────────────────────────────────────────────────────────────────────

    return (
        <header className="w-full sticky top-0 z-50 bg-[#0D32A3]/80 backdrop-blur-md border-b border-white/10 transition-all">
            <div className="max-w-7xl mx-auto px-4">
                {/* ── Top Bar ── */}
                <div className="flex justify-between items-center py-2">
                    {/* Logo */}


                    <Link href="/" className="flex items-center gap-2">
                        {
                            layoutLoading ? (
                                <div className="w-32 sm:w-40 md:w-48 lg:w-56 xl:w-62.5 xl:h-11 lg:h-10 md:h-9 h-8 bg-gray-200 animate-pulse rounded" />
                            ) : (
                                <Link href={"/"}>
                                    <Image
                                        src={resolvedLogo}
                                        alt="logo"
                                        width={250}
                                        height={100}
                                        className="w-32 sm:w-40 md:w-48 lg:w-56 xl:w-62.5 h-auto"
                                    />
                                </Link>
                            )
                        }

                        <span className="bg-red-500 text-white rounded py-0 px-2 text-xs font-semibold">
                            Beta
                        </span>
                    </Link>



                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center space-x-5 h-full">
                        {resolvedNavItems.map((item: any) =>
                            (item.hasDropdown || (item.children && item.children.length > 0)) ? (
                                <div
                                    key={item.label}
                                    className="relative h-full flex items-center"
                                    onMouseEnter={() =>
                                        handleMouseEnter(item.dropdownKey || item.id || item.label)
                                    }
                                    onMouseLeave={handleMouseLeave}
                                >
                                    {(() => {
                                        const triggerClass = `text-[16px] uppercase tracking-widest font-bold transition pb-1 flex items-center gap-1 ${item.href && isActive(item.href)
                                            ? "text-yellow-500"
                                            : "text-gray-100 hover:text-yellow-500"
                                            }`;
                                        const triggerContent = (
                                            <>
                                                {item.label}
                                                <ChevronDown
                                                    className={`w-4 h-4 transition-transform duration-200 ${activeDropdown === (item.dropdownKey || item.id) ? "rotate-180" : ""}`}
                                                />
                                            </>
                                        );
                                        // Dropdown-only items (e.g. Services) have no page of their own
                                        return item.href ? (
                                            <Link href={item.href} className={triggerClass}>
                                                {triggerContent}
                                            </Link>
                                        ) : (
                                            <button type="button" className={triggerClass}>
                                                {triggerContent}
                                            </button>
                                        );
                                    })()}

                                    {/* Generic/API Dropdown (if children exist) */}
                                    {item.children && item.children.length > 0 && activeDropdown === (item.dropdownKey || item.id || item.label) && 
                                     item.dropdownKey !== "services" && item.dropdownKey !== "locations" && 
                                     item.label !== "Services" && item.label !== "Locations" && (
                                         <div className="absolute top-[calc(100%+8px)] left-0 w-[300px] bg-white shadow-xl rounded-xl border border-gray-100 py-2 animate-fade-in">
                                            <div className="px-4 py-2 border-b border-gray-100 mb-1">
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                                    {item.label}
                                                </p>
                                            </div>
                                            <div className="flex flex-col p-2">
                                                {item.children.map((child: any) => (
                                                    <Link
                                                        key={child.id || child.label}
                                                        href={child.href}
                                                        className="px-3 py-2 rounded-lg hover:bg-gray-50 text-sm font-semibold text-gray-700 hover:text-[#0D32A3] transition"
                                                    >
                                                        {child.label}
                                                    </Link>
                                                ))}
                                            </div>
                                         </div>
                                    )}

                                    {/* Services Dropdown */}
                                    {(item.dropdownKey === "services" || item.label === "Services") &&
                                        activeDropdown === (item.dropdownKey || item.label) && (
                                            <div className="absolute top-[calc(100%+8px)] left-0 w-[360px] bg-white shadow-xl rounded-xl border border-gray-100 py-2 animate-fade-in">
                                                <div className="px-4 py-2 border-b border-gray-100 mb-1">
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                                        Our Services
                                                    </p>
                                                </div>
                                                <div className="grid grid-cols-2 gap-1 p-2">
                                                    {(item.children && item.children.length > 0 ? item.children : serviceItems).map((service: any) => (
                                                        <Link
                                                            key={service.label}
                                                            href={service.href}
                                                            className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg hover:bg-gray-50 transition group"
                                                        >
                                                            <div
                                                                className={`w-8 h-8 rounded-lg ${service.color} flex items-center justify-center flex-shrink-0 text-sm`}
                                                            >
                                                                {service.icon}
                                                            </div>
                                                            <div>
                                                                <p
                                                                    className={`text-sm font-semibold leading-tight transition ${isActive(service.href) ? "text-yellow-500" : "text-gray-900 group-hover:text-yellow-500"}`}
                                                                >
                                                                    {service.label}
                                                                </p>
                                                                <p className="text-[11px] text-gray-400 mt-0.5">
                                                                    {service.desc}
                                                                </p>
                                                            </div>
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                    {/* Locations Dropdown */}
                                    {(item.dropdownKey === "locations" || item.label === "Locations") &&
                                        activeDropdown === (item.dropdownKey || item.label) && (
                                            <div
                                                className="absolute top-[calc(100%+8px)] left-0 w-80 bg-white shadow-xl rounded-xl border border-gray-100 animate-fade-in flex flex-col"
                                                style={{ maxHeight: "70vh" }}
                                            >
                                                <div className="px-4 pt-3 pb-2 border-b border-gray-100 flex-shrink-0">
                                                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                                        Our Locations
                                                    </p>
                                                </div>
                                                <div className="overflow-y-auto py-2 flex-1 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                                                    {sitesLoading ? (
                                                        <div className="flex items-center justify-center py-6">
                                                            <Loader2 className="w-5 h-5 text-[#0D32A3] animate-spin" />
                                                        </div>
                                                    ) : (() => {
                                                        let filteredLocations = allLocations;
                                                        if (contextLocationId) {
                                                            filteredLocations = allLocations.filter((loc: { id: string | number }) => loc.id.toString() === contextLocationId.toString());
                                                        } else if (contextSiteId) {
                                                            filteredLocations = allLocations.filter((loc: { sites: { id: string | number }[] }) =>
                                                                loc.sites.some((site: { id: string | number }) => site.id.toString() === contextSiteId.toString())
                                                            );
                                                        }

                                                        return filteredLocations.map(
                                                            (location: (typeof allLocations)[number]) => (
                                                                <div key={location.id} className="mb-2">
                                                                    <Link
                                                                        href={`/locations/${location.url_prefix}`}
                                                                        className={`flex items-start gap-3 px-4 py-2.5 transition rounded-lg mx-1 ${isActive(
                                                                            `/locations/${location.url_prefix}`,
                                                                        )
                                                                            ? "bg-blue-50 text-yellow-500"
                                                                            : "hover:bg-gray-50 text-gray-900 hover:text-yellow-500"
                                                                            }`}
                                                                    >
                                                                        <div className="mt-0.5 shrink-0 w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                                                                            <MapPin className="w-3.5 h-3.5 text-[#0D32A3]" />
                                                                        </div>
                                                                        <div>
                                                                            <p className="text-sm font-bold leading-tight">
                                                                                {location.name}
                                                                            </p>
                                                                            <p className="text-xs text-gray-500 mt-0.5">
                                                                                {location.sites.length} site{location.sites.length !== 1 ? "s" : ""}
                                                                            </p>
                                                                        </div>
                                                                    </Link>
                                                                    <div className="ml-6 mb-1.5 space-y-0.5 border-l-2 border-blue-100 pl-3">
                                                                        {location.sites.map(
                                                                            (site: (typeof location.sites)[number]) => {
                                                                                if (contextSiteId && site.id.toString() !== contextSiteId.toString()) {
                                                                                    return null;
                                                                                }
                                                                                return (
                                                                                    <Link
                                                                                        key={site.id}
                                                                                        href={`/locations/${location.url_prefix}/${site.slug}`}
                                                                                        className={`block text-sm font-semibold px-2 py-1.5 rounded transition ${isActive(
                                                                                            `/locations/${location.url_prefix}/${site.slug}`,
                                                                                        )
                                                                                            ? "text-yellow-500 bg-yellow-50"
                                                                                            : "text-gray-600 hover:text-yellow-500 hover:bg-gray-50"
                                                                                            }`}
                                                                                    >
                                                                                        {site.navigation_title || site.name}
                                                                                    </Link>
                                                                                );
                                                                            }
                                                                        )}
                                                                        {locationPages
                                                                            .find((entry) => entry.id.toString() === location.id.toString())
                                                                            ?.pages.map((page) => (
                                                                                <LocationPageLink
                                                                                    key={page.id}
                                                                                    page={page}
                                                                                    isActive={isActive}
                                                                                />
                                                                            ))}
                                                                    </div>
                                                                </div>
                                                            ),
                                                        );
                                                    })()}
                                                    {locationPagesError && (
                                                        <p className="px-4 py-2 text-xs text-red-500">
                                                            Location pages could not be loaded.
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="px-4 py-2.5 border-t border-gray-100 shrink-0">
                                                    <Link
                                                        href="/locations"
                                                        className="flex items-center justify-center gap-1.5 text-sm font-bold text-[#0D32A3] hover:text-yellow-500 transition"
                                                    >
                                                        View all locations
                                                        <ChevronDown className="w-3.5 h-3.5 -rotate-90" />
                                                    </Link>
                                                </div>
                                            </div>
                                        )}
                                </div>
                            ) : (
                                <div
                                    key={item.id || item.label}
                                    className="relative h-full flex items-center"
                                    onMouseEnter={() =>
                                        (item.hasDropdown || (item.children && item.children.length > 0)) && setActiveDropdown(item.dropdownKey || item.id || item.label)
                                    }
                                    onMouseLeave={() => setActiveDropdown(null)}
                                >
                                    <Link
                                        key={item.label}
                                        href={item.href || "#"}
                                        className={`text-[16px] uppercase tracking-widest font-bold transition pb-1 flex items-center gap-1 ${isActive(item.href) ? "text-yellow-500" : "text-gray-100 hover:text-yellow-500"}`}
                                    >
                                        {item.label}
                                        {(item.hasDropdown || (item.children && item.children.length > 0)) && (
                                            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${activeDropdown === (item.dropdownKey || item.id || item.label) ? "rotate-180" : ""}`} />
                                        )}
                                    </Link>
                                </div>
                            )
                        )}

                        {/* ── Desktop User Section ── */}
                        {user ? (
                            <div className="relative" ref={userMenuRef}>
                                <button
                                    onClick={() => setUserMenuOpen((prev) => !prev)}
                                    className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition border border-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
                                    aria-haspopup="true"
                                    aria-expanded={userMenuOpen}
                                >
                                    <UserAvatar user={user} size="sm" />
                                    <span className="text-sm font-semibold text-white leading-tight max-w-[110px] truncate">
                                        {user.name}
                                    </span>
                                    <ChevronDown
                                        className={`w-3.5 h-3.5 text-gray-300 transition-transform duration-200 ${userMenuOpen ? "rotate-180" : ""}`}
                                    />
                                </button>

                                {userMenuOpen && (
                                    <div className="absolute right-0 top-[calc(100%+10px)] w-60 bg-white rounded-xl shadow-xl border border-gray-100 py-1.5 animate-fade-in z-50">
                                        <div className="px-4 py-3 border-b border-gray-100">
                                            <p className="text-sm font-bold text-gray-900 truncate">
                                                {user.name}
                                            </p>
                                            <p className="text-xs text-gray-400 truncate mt-0.5">
                                                {user.email}
                                            </p>
                                        </div>

                                        <div className="py-1">
                                            <Link
                                                href="/user-dashboard"
                                                onClick={() => setUserMenuOpen(false)}
                                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#0D32A3] transition group"
                                            >
                                                <User className="w-4 h-4 text-gray-400 group-hover:text-[#0D32A3]" />
                                                My Dashboard
                                                <ChevronRight className="w-3.5 h-3.5 ml-auto text-gray-300" />
                                            </Link>
                                        </div>

                                        <div className="border-t border-gray-100 pt-1">
                                            <button
                                                onClick={handleLogout}
                                                className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition"
                                            >
                                                <LogOut className="w-4 h-4" />
                                                Sign Out
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <Link
                                href="/user-login"
                                className="flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-400 hover:bg-yellow-300 text-[#0D32A3] text-sm font-bold transition shadow-sm"
                            >
                                <User className="w-4 h-4" />
                                Sign In
                            </Link>
                        )}
                    </nav>

                    {/* Mobile: right-side controls */}
                    <div className="lg:hidden flex items-center gap-3">
                        {user && (
                            <Link href="/user-dashboard" className="flex items-center gap-2">
                                <UserAvatar user={user} size="sm" />
                            </Link>
                        )}
                        <button
                            className="text-white"
                            onClick={() => setMenuOpen(!menuOpen)}
                            aria-label="Toggle menu"
                        >
                            {menuOpen ? <X /> : <Menu />}
                        </button>
                    </div>
                </div>

                {/* ── Mobile Navigation ── */}
                {menuOpen && (
                    <div className="lg:hidden border-t border-white/20 py-6">
                        <nav className="flex flex-col space-y-1">
                            {resolvedNavItems.map((item: any) =>
                                (item.hasDropdown || (item.children && item.children.length > 0)) ? (
                                    <div key={item.label}>
                                        <button
                                            onClick={() => toggleMobileDropdown(item.dropdownKey || item.id || item.label)}
                                            className={`text-sm uppercase tracking-widest font-bold transition w-full flex items-center justify-between px-2 py-2 rounded-lg ${item.href && isActive(item.href)
                                                ? "text-yellow-500"
                                                : "text-gray-100 hover:text-yellow-500 hover:bg-white/10"
                                                }`}
                                        >
                                            {item.label}
                                            <ChevronDown
                                                className={`w-4 h-4 transition-transform duration-200 ${mobileOpenDropdowns[item.dropdownKey || item.id || item.label] ? "rotate-180" : ""}`}
                                            />
                                        </button>

                                        {/* Generic Mobile Dropdown */}
                                        {(item.hasDropdown || (item.children && item.children.length > 0)) && mobileOpenDropdowns[item.dropdownKey || item.id || item.label] && 
                                         item.dropdownKey !== "services" && item.dropdownKey !== "locations" && 
                                         item.label !== "Services" && item.label !== "Locations" && item.children && (
                                            <div className="ml-4 mt-1 border-l-2 border-yellow-500/40 pl-3 space-y-1">
                                                {item.children.map((child: any) => (
                                                    <Link
                                                        key={child.id || child.label}
                                                        href={child.href}
                                                        onClick={() => setMenuOpen(false)}
                                                        className="block py-2 px-2 text-sm text-gray-300 hover:text-yellow-500 transition"
                                                    >
                                                        {child.label}
                                                    </Link>
                                                ))}
                                            </div>
                                        )}

                                        {(item.dropdownKey === "services" || item.label === "Services") &&
                                            mobileOpenDropdowns[item.dropdownKey || item.label] && (
                                                <div className="ml-2 mt-1 space-y-1 border-l-2 border-yellow-500/40 pl-3">
                                                    {(item.children && item.children.length > 0 ? item.children : serviceItems).map((service: any) => (
                                                        <Link
                                                            key={service.label}
                                                            href={service.href}
                                                            onClick={() => setMenuOpen(false)}
                                                            className={`flex items-center gap-2.5 py-2 px-2 rounded-lg transition ${isActive(service.href) ? "text-yellow-500" : "text-gray-300 hover:text-yellow-500 hover:bg-white/10"}`}
                                                        >
                                                            <span className="text-base">{service.icon}</span>
                                                            <div>
                                                                <p className="text-sm font-semibold leading-tight">
                                                                    {service.label}
                                                                </p>
                                                                <p className="text-[11px] text-gray-400">
                                                                    {service.desc}
                                                                </p>
                                                            </div>
                                                        </Link>
                                                    ))}
                                                </div>
                                            )}

                                        {(item.dropdownKey === "locations" || item.label === "Locations") &&
                                            mobileOpenDropdowns[item.dropdownKey || item.label] && (
                                                <div
                                                    className="ml-4 mt-1 border-l-2 border-yellow-500/40 pl-3 overflow-y-auto"
                                                    style={{ maxHeight: "50vh" }}
                                                >
                                                    {sitesLoading ? (
                                                        <div className="flex items-center gap-2 py-2 px-2">
                                                            <Loader2 className="w-4 h-4 text-yellow-400 animate-spin" />
                                                            <span className="text-xs text-gray-400">
                                                                Loading...
                                                            </span>
                                                        </div>
                                                    ) : (() => {
                                                        let filteredLocations = allLocations;
                                                        if (contextLocationId) {
                                                            filteredLocations = allLocations.filter((loc: { id: string | number }) => loc.id.toString() === contextLocationId.toString());
                                                        } else if (contextSiteId) {
                                                            filteredLocations = allLocations.filter((loc: { sites: { id: string | number }[] }) =>
                                                                loc.sites.some((site: { id: string | number }) => site.id.toString() === contextSiteId.toString())
                                                            );
                                                        }

                                                        return filteredLocations.map(
                                                            (location: (typeof allLocations)[number]) => (
                                                                <div key={location.id} className="mb-1">
                                                                    <Link
                                                                        href={`/locations/${location.url_prefix}`}
                                                                        onClick={() => setMenuOpen(false)}
                                                                        className={`flex items-center gap-2 text-sm font-bold transition py-1.5 px-2 rounded ${isActive(`/locations/${location.url_prefix}`) ? "text-yellow-500" : "text-gray-200 hover:text-yellow-500"}`}
                                                                    >
                                                                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                                                                        <span>{location.name}</span>
                                                                    </Link>
                                                                    <div className="ml-5 border-l border-white/20 pl-3 space-y-0.5 mb-1">
                                                                        {location.sites.map(
                                                                            (site: (typeof location.sites)[number]) => {
                                                                                if (contextSiteId && site.id.toString() !== contextSiteId.toString()) {
                                                                                    return null;
                                                                                }
                                                                                return (
                                                                                    <Link
                                                                                        key={site.id}
                                                                                        href={`/locations/${location.url_prefix}/${site.slug}`}
                                                                                        onClick={() => setMenuOpen(false)}
                                                                                        className={`block text-xs font-semibold transition py-1 px-2 rounded ${isActive(`/locations/${location.url_prefix}/${site.slug}`) ? "text-yellow-500" : "text-gray-300 hover:text-yellow-500"}`}
                                                                                    >
                                                                                        {site.navigation_title}
                                                                                    </Link>
                                                                                );
                                                                            }
                                                                        )}
                                                                        {locationPages
                                                                            .find((entry) => entry.id.toString() === location.id.toString())
                                                                            ?.pages.map((page) => (
                                                                                <LocationPageLink
                                                                                    key={page.id}
                                                                                    page={page}
                                                                                    mobile
                                                                                    onNavigate={() => setMenuOpen(false)}
                                                                                    isActive={isActive}
                                                                                />
                                                                            ))}
                                                                    </div>
                                                                </div>
                                                            ),
                                                        );
                                                    })()}
                                                    {locationPagesError && (
                                                        <p className="px-2 py-2 text-xs text-red-300">
                                                            Location pages could not be loaded.
                                                        </p>
                                                    )}
                                                    <Link
                                                        href="/locations"
                                                        onClick={() => setMenuOpen(false)}
                                                        className="flex items-center gap-1.5 text-xs font-bold text-yellow-400 hover:text-yellow-300 transition py-2 px-2"
                                                    >
                                                        View all locations →
                                                    </Link>
                                                </div>
                                            )}
                                    </div>
                                ) : (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        onClick={() => setMenuOpen(false)}
                                        className={`text-sm uppercase tracking-widest font-bold transition px-2 py-2 rounded-lg inline-block w-full ${isActive(item.href) ? "text-yellow-500" : "text-gray-100 hover:text-yellow-500 hover:bg-white/10"}`}
                                    >
                                        {item.label}
                                    </Link>
                                ),
                            )}

                            {/* ── Mobile User Section ── */}
                            <div className="border-t border-white/20 pt-4 mt-2">
                                {user ? (
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-3 px-2 py-2">
                                            <UserAvatar user={user} size="md" />
                                            <div className="min-w-0">
                                                <p className="text-sm font-bold text-white truncate">
                                                    {user.name}
                                                </p>
                                                <p className="text-xs text-gray-400 truncate">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </div>

                                        <Link
                                            href="/user-dashboard"
                                            onClick={() => setMenuOpen(false)}
                                            className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm font-semibold text-gray-200 hover:text-yellow-500 hover:bg-white/10 transition"
                                        >
                                            <User className="w-4 h-4" />
                                            My Dashboard
                                        </Link>

                                        <button
                                            onClick={handleLogout}
                                            className="flex items-center gap-2.5 w-full px-2 py-2 rounded-lg text-sm font-semibold text-red-400 hover:bg-red-500/10 transition"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Sign Out
                                        </button>
                                    </div>
                                ) : (
                                    <Link
                                        href="/user-login"
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-full bg-yellow-400 hover:bg-yellow-300 text-[#0D32A3] text-sm font-bold transition"
                                    >
                                        <User className="w-4 h-4" />
                                        Sign In
                                    </Link>
                                )}
                            </div>
                        </nav>
                    </div>
                )}
            </div>
        </header>
    );
}
