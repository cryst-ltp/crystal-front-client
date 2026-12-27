/**
 * Header Puck Component
 * Full header with logo, navigation, and auth state
 * Matches the static design of the site
 */

"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ComponentConfig } from "@measured/puck";
import { cn } from "@/lib/utils/helpers";
import {
  Menu,
  X,
  ChevronDown,
  User,
  LogOut,
  MapPin,
} from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { useHydrated } from "@/hooks/useHydrated";
import type { RootState, AppDispatch } from "@/lib/redux/store";
import { customerLogout } from "@/lib/redux/slices/customerAuthSlice";
import { useGetLayoutQuery } from "@/lib/redux/api/layoutApi";
import { useGetSitesQuery } from "@/lib/redux/api/sitesApi";
import {
  useGetLocationPageQuery,
  useGetLocationsWithPagesQuery,
} from "@/lib/redux/api/locationsApi";
import { useGetCustomerProfileQuery } from "@/lib/redux/api/customerProfileApi";
import { useSearchParams } from "next/navigation";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
// ─── Types ────────────────────────────────────────────────────────────────────

export interface NavMenuChild {
  id: string;
  label: string;
  href?: string;
  pageId?: number;
  target?: "_self" | "_blank";
  desc?: string;
  icon?: string;
  color?: string;
}

export interface NavMenuItem {
  id: string;
  label: string;
  href?: string;
  target?: "_self" | "_blank";
  hasDropdown?: boolean;
  isLocationsMenu?: boolean;
  dropdownKey?: string;
  children?: NavMenuChild[];
}

export interface HeaderProps {
  logo?: string;
  logoAlt?: string;
  showBetaBadge?: boolean;
  sticky?: boolean;
  items: NavMenuItem[];
  autoPopulateLocations?: boolean;
  useContextIds?: boolean;
  contextSiteId?: string;
  contextLocationId?: string;
}

interface PuckRootProps {
  site_id?: string;
  location_id?: string;
}

interface PuckRenderContext {
  appState?: {
    data?: {
      root?: {
        props?: PuckRootProps;
      };
    };
  };
  data?: {
    root?: {
      props?: PuckRootProps;
    };
  };
}

// ─── Sites API Response Types ─────────────────────────────────────────────────

interface SiteEntry {
  id: number;
  site_id: number;
  name: string;
  slug: string;
  navigation_title: string;
  closed_dates: string[];
}

interface LocationEntry {
  id: number;
  name: string;
  url_prefix: string;
  sites: SiteEntry[];
}

interface SitesApiResponse {
  message: string;
  data: {
    locations: LocationEntry[];
  };
}

function LocationSourcePageLink({
  pageId,
  title,
  mobile = false,
  onClick,
  isActive,
}: {
  pageId: number;
  title: string;
  mobile?: boolean;
  onClick?: () => void;
  isActive: (href: string) => boolean;
}) {
  const { data, isLoading, isError } = useGetLocationPageQuery(pageId);
  const locationPage = data?.data.page;

  if (isLoading) return null;
  if (isError) {
    return (
      <span
        className={
          mobile
            ? "block ml-5 px-3 py-1.5 text-xs text-red-300"
            : "block ml-6 px-2 py-1.5 text-sm text-red-500"
        }
      >
        Unable to load {title}
      </span>
    );
  }
  if (locationPage?.source !== "location") return null;

  const href = `/${locationPage.slug}`;

  return (
    <Link
      href={href}
      onClick={onClick}
      className={
        mobile
          ? `block ml-5 py-1.5 px-3 text-sm transition border-l-2 border-white/20 ${isActive(href) ? "text-yellow-400" : "text-gray-300 hover:text-yellow-400"}`
          : `block ml-6 mb-1 border-l-2 border-blue-100 pl-3 text-sm font-semibold px-2 py-1.5 rounded transition ${isActive(href) ? "text-yellow-500 bg-yellow-50" : "text-gray-600 hover:text-yellow-500 hover:bg-gray-50"}`
      }
    >
      {locationPage.title}
    </Link>
  );
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULT_NAV_ITEMS: NavMenuItem[] = [];

// The static /services page is excluded from the header menu. A menu item that
// points to it keeps its dropdown (if any) but is no longer a link; childless
// items and child links pointing to it are dropped.
const isStaticServicesHref = (href?: string) =>
  (href ?? "").trim().replace(/\/+$/, "").toLowerCase() === "/services";

export const stripStaticServicesPage = (navItems: NavMenuItem[]): NavMenuItem[] =>
  navItems.filter(Boolean).flatMap((item): NavMenuItem[] => {
    const children = item.children?.filter((c) => c && !isStaticServicesHref(c.href));
    if (!isStaticServicesHref(item.href)) return [{ ...item, children }];
    const hasDropdown =
      item.hasDropdown || item.isLocationsMenu || (children?.length ?? 0) > 0;
    return hasDropdown ? [{ ...item, href: undefined, children }] : [];
  });

// Small helper so newly-added Puck array items always get a unique id,
// even if the editor leaves the "id" text field blank.
const genId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// ─── Puck Config ──────────────────────────────────────────────────────────────

export const HeaderConfig: ComponentConfig<HeaderProps> = {
  fields: {
    logo: { type: "text" },
    logoAlt: imageAltField("Logo Alt Text"),
    showBetaBadge: {
      type: "radio",
      options: [
        { label: "Yes", value: true },
        { label: "No", value: false },
      ],
    },
    sticky: {
      type: "radio",
      options: [
        { label: "Yes", value: true },
        { label: "No", value: false },
      ],
    },
    autoPopulateLocations: {
      type: "radio",
      options: [
        { label: "Yes", value: true },
        { label: "No", value: false },
      ],
    },
    useContextIds: {
      type: "radio",
      options: [
        { label: "Yes", value: true },
        { label: "No", value: false },
      ],
      label: "Filter by Page Context",
    },
    items: {
      type: "array",
      getItemSummary: (item) => item.label || "Menu Item",
      defaultItemProps: {
        id: genId("nav"),
        label: "New Item",
        href: "#",
      },
      arrayFields: {
        id: { type: "text" },
        label: { type: "text" },
        href: { type: "text" },
        hasDropdown: {
          type: "radio",
          options: [
            { label: "Yes", value: true },
            { label: "No", value: false },
          ],
        },
        isLocationsMenu: {
          type: "radio",
          label: "Locations Menu",
          options: [
            { label: "Yes", value: true },
            { label: "No", value: false },
          ],
        },
        dropdownKey: {
          type: "select",
          options: [
            { label: "None", value: "" },
            { label: "Services", value: "services" },
            { label: "Locations", value: "locations" },
          ],
        },
        children: {
          type: "array",
          getItemSummary: (child) => child.label || "Child Item",
          defaultItemProps: {
            id: genId("child"),
            label: "New Child",
          },
          arrayFields: {
            id: { type: "text" },
            label: { type: "text" },
            href: { type: "text" },
            desc: { type: "text" },
            icon: { type: "text" },
            color: { type: "text" },
          },
        },
      },
    },
  },

  defaultProps: {
    logo: "/images/logo.png",
    logoAlt: "Crystal Valet",
    showBetaBadge: true,
    sticky: true,
    autoPopulateLocations: true,
    useContextIds: true,
    items: [],
  },
  // @ts-ignore
  render: ({ puck, ...props }) => {
    const ctx = puck as unknown as PuckRenderContext;
    const rootProps: PuckRootProps =
      ctx?.appState?.data?.root?.props ??
      ctx?.data?.root?.props ??
      {};

    return (
      <HeaderComponent
        {...props}
        contextSiteId={rootProps.site_id ?? ""}
        contextLocationId={rootProps.location_id ?? ""}
      />
    );
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

function HeaderComponent({
  logo,
  logoAlt,
  showBetaBadge = true,
  sticky = true,
  items = [],
  autoPopulateLocations = true,
  useContextIds = true,
  contextSiteId = "",
  contextLocationId = "",
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [mobileOpenDropdowns, setMobileOpenDropdowns] = useState<Record<string, boolean>>({});
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const searchParams = useSearchParams();
  const isLayoutEditor = searchParams.get("mode") === "layout";

  const { data: dedicatedLayoutResponse } = useGetLayoutQuery(undefined, {
    skip: isLayoutEditor,
  });

  const { data: sitesApiResponse, isLoading: sitesLoading } =
    useGetSitesQuery(undefined) as {
      data: SitesApiResponse | undefined;
      isLoading: boolean;
    };
  const {
    data: locationPagesResponse,
    isError: locationPagesError,
  } = useGetLocationsWithPagesQuery(undefined, { skip: isLayoutEditor });

  const allLocations: LocationEntry[] = sitesApiResponse?.data?.locations ?? [];
  const locationPages = locationPagesResponse?.data ?? [];

  const layoutFromApi = dedicatedLayoutResponse?.data;
  const globalHeaderProps =
    layoutFromApi?.header?.content?.[0]?.props ||
    layoutFromApi?.header?.props ||
    layoutFromApi?.header;

  const toggleMobileDropdown = (key: string) => {
    setMobileOpenDropdowns((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const { user: rawUser, isAuthenticated: authFromCookie } = useSelector(
    (s: RootState) => s.customerAuth
  );
  // The server always renders "logged out" (no cookies there); show the
  // logged-in UI only after hydration so the first render matches the HTML.
  const hydrated = useHydrated();
  const isAuthenticated = hydrated && authFromCookie;

  const { data: profile } = useGetCustomerProfileQuery(undefined, {
    skip: !isAuthenticated,
  });

  const fullName = profile?.user?.name ?? rawUser?.name ?? "User";
  const profileName = fullName.split(" ").slice(0, 2).join(" ");
  const profilePhoto = profile?.user?.photo ?? null;
  const profileInitial = fullName?.slice(0, 1) ?? "U";

  const isActive = (href: string): boolean => {
    if (!pathname || !href) return false;
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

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

  const handleLogout = () => {
    dispatch(customerLogout());
    setUserMenuOpen(false);
  };

  const resolvedLogo =
    logo || (globalHeaderProps?.logo as string) || "/images/logo.png";
  const resolvedLogoAlt = altText(logoAlt, globalHeaderProps?.logoAlt as string);

  const baseItems: NavMenuItem[] =
    Array.isArray(items) && items.length > 0
      ? items
      : Array.isArray(globalHeaderProps?.items) && globalHeaderProps.items.length > 0
        ? globalHeaderProps.items
        : DEFAULT_NAV_ITEMS;

  // ── Build location children from Sites API ───────────────────────────────
  const buildLocationChildren = (): NavMenuChild[] => {
    let filteredLocations = [...allLocations];

    if (useContextIds) {
      if (contextLocationId) {
        filteredLocations = filteredLocations.filter(
          (loc) => loc.id.toString() === contextLocationId.toString()
        );
      } else if (contextSiteId) {
        filteredLocations = filteredLocations.filter((loc) =>
          loc.sites.some(
            (s) => s.site_id.toString() === contextSiteId.toString()
          )
        );
      }
    }

    const children: NavMenuChild[] = [];

    filteredLocations.forEach((loc) => {
      // Location header — links to /locations/{url_prefix}
      children.push({
        id: `loc-${loc.id}`,
        label: loc.name,
        // href: `/locations/${loc.url_prefix}`, nipun added
        href: `/${loc.url_prefix}`,
      });

      const sitesToShow =
        useContextIds && contextSiteId
          ? loc.sites.filter(
            (s) => s.site_id.toString() === contextSiteId.toString()
          )
          : loc.sites;

      // ✅ Fixed: site href is now /locations/{url_prefix}/{site.slug}
      sitesToShow.forEach((site) => {
        children.push({
          id: `site-${site.id}`,
          label: site.navigation_title || site.name,
          // href: `/locations/${loc.url_prefix}/${site.slug}`,
          href: `/${loc.url_prefix}/${site.slug}`,
          // href: `${site.slug}`,
          //Nipun added
        });
      });

      const locationPagesForLocation =
        locationPages.find((entry) => entry.id.toString() === loc.id.toString())
          ?.pages ?? [];
      const normalizeSlug = (s?: string) =>
        (s ?? "").replace(/^\/+|\/+$/g, "").toLowerCase();
      const parentSlug = normalizeSlug(loc.url_prefix);

      locationPagesForLocation.forEach((page) => {
        // Skip the location's own page — it's already shown as the parent header
        if (normalizeSlug(page.slug) === parentSlug) return;

        children.push({
          id: `location-page-${page.id}`,
          label: page.title,
          href: `/${page.slug}`,
          pageId: page.id,
        });
      });
    });

    return children;
  };

  const processedItems: NavMenuItem[] = stripStaticServicesPage(baseItems).map((item) => {
    const isLocMenu =
      item.isLocationsMenu || item.dropdownKey === "locations";

    if (isLocMenu && autoPopulateLocations) {
      const locationChildren = buildLocationChildren();
      return {
        ...item,
        children:
          locationChildren.length > 0
            ? locationChildren
            : (item.children ?? []),
      };
    }

    return item;
  });

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <header
      className={cn(
        "w-full z-50 bg-[#0D32A3]/80 backdrop-blur-md border-b border-white/10 transition-all",
        sticky ? "sticky top-0" : "relative"
      )}
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center py-1.5 h-14 md:h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img
              src={resolvedLogo}
              alt={resolvedLogoAlt}
              className="w-28 sm:w-36 md:w-44 lg:w-52 h-auto"
            />
            {showBetaBadge && (
              <span className="bg-red-500 text-white rounded py-0 px-2 text-[10px] font-semibold uppercase">
                Beta
              </span>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6 h-full font-barlow">
            {processedItems.map((item, index) => {
              if (!item) return null;
              const hasChildren =
                item.hasDropdown ||
                item.isLocationsMenu ||
                (item.children && item.children.length > 0);
              const dropdownId = item.dropdownKey || item.id;
              const isLocMenu =
                item.isLocationsMenu || item.dropdownKey === "locations";
              // Fallback key in case an item added via Puck was left without an id
              const itemKey = item.id || `${item.label ?? "item"}-${index}`;

              return (
                <div
                  key={itemKey}
                  className="relative h-full flex items-center"
                  onMouseEnter={() => {
                    if (hasChildren) setActiveDropdown(dropdownId);
                  }}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  {(() => {
                    const triggerClass = cn(
                      "text-[15px] uppercase tracking-widest font-bold transition flex items-center gap-1",
                      isActive(item.href ?? "")
                        ? "text-yellow-500"
                        : "text-gray-100 hover:text-yellow-500"
                    );
                    const triggerContent = (
                      <>
                        {item.label}
                        {hasChildren && (
                          <ChevronDown
                            className={cn(
                              "w-4 h-4 transition-transform duration-200",
                              activeDropdown === dropdownId && "rotate-180"
                            )}
                          />
                        )}
                      </>
                    );
                    // Dropdown-only items (e.g. Services) have no page of their own
                    return !item.href && hasChildren ? (
                      <button type="button" className={triggerClass}>
                        {triggerContent}
                      </button>
                    ) : (
                      <Link href={item.href ?? "#"} className={triggerClass}>
                        {triggerContent}
                      </Link>
                    );
                  })()}

                  {/* Dropdown */}
                  {hasChildren && activeDropdown === dropdownId && (
                    <div
                      className={cn(
                        "absolute top-full left-0 pt-2 animate-in fade-in slide-in-from-top-2 duration-200",
                        isLocMenu ? "w-80" : "w-[340px]"
                      )}
                    >
                      <div
                        className="bg-white shadow-2xl rounded-xl border border-gray-100 py-3 overflow-hidden flex flex-col"
                        style={isLocMenu ? { maxHeight: "70vh" } : undefined}
                      >
                        <div className="px-4 pb-2 border-b border-gray-50 mb-2 shrink-0">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            {item.label}
                          </p>
                        </div>

                        {isLocMenu ? (
                          <div className="overflow-y-auto py-1 flex-1 scrollbar-thin scrollbar-thumb-gray-200">
                            {sitesLoading ? (
                              <div className="flex items-center justify-center py-6">
                                <div className="w-5 h-5 border-2 border-[#0D32A3] border-t-transparent rounded-full animate-spin" />
                              </div>
                            ) : (
                              <>
                                {locationPagesError && (
                                  <p role="alert" className="px-4 py-2 text-sm text-red-500">
                                    Unable to load location pages.
                                  </p>
                                )}
                                {item.children?.map((child, childIndex) => {
                                  const childKey =
                                    child.id || `${child.label ?? "child"}-${childIndex}`;
                                  const isLocationHeader = child.id?.startsWith("loc-");

                                  if (child.pageId) {
                                    return (
                                      <LocationSourcePageLink
                                        key={childKey}
                                        pageId={child.pageId}
                                        title={child.label}
                                        isActive={isActive}
                                      />
                                    );
                                  }

                                  if (isLocationHeader) {
                                    return (
                                      <div key={childKey} className="mt-1">
                                        <Link
                                          href={child.href ?? "#"}
                                          className={cn(
                                            "flex items-start gap-3 px-4 py-2.5 transition rounded-lg mx-1",
                                            isActive(child.href ?? "")
                                              ? "bg-blue-50 text-yellow-500"
                                              : "hover:bg-gray-50 text-gray-900 hover:text-yellow-500"
                                          )}
                                        >
                                          <div className="mt-0.5 shrink-0 w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                                            <MapPin className="w-3.5 h-3.5 text-[#0D32A3]" />
                                          </div>
                                          <p className="text-sm font-bold leading-tight">
                                            {child.label}
                                          </p>
                                        </Link>
                                      </div>
                                    );
                                  }

                                  return (
                                    <div
                                      key={childKey}
                                      className="ml-6 mb-1 border-l-2 border-blue-100 pl-3"
                                    >
                                      <Link
                                        href={child.href ?? "#"}
                                        className={cn(
                                          "block text-sm font-semibold px-2 py-1.5 rounded transition",
                                          isActive(child.href ?? "")
                                            ? "text-yellow-500 bg-yellow-50"
                                            : "text-gray-600 hover:text-yellow-500 hover:bg-gray-50"
                                        )}
                                      >
                                        {child.label}
                                      </Link>
                                    </div>
                                  );
                                })}
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 gap-1 px-2">
                            {item.children?.map((child, childIndex) => (
                              <Link
                                key={child.id || `${child.label ?? "child"}-${childIndex}`}
                                href={child.href ?? "#"}
                                className="flex items-start gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-50 transition group"
                              >
                                {child.icon && (
                                  <div
                                    className={cn(
                                      "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 text-base shadow-sm",
                                      child.color ?? "bg-gray-100"
                                    )}
                                  >
                                    {child.icon}
                                  </div>
                                )}
                                <div>
                                  <p
                                    className={cn(
                                      "text-sm font-bold leading-tight transition",
                                      isActive(child.href ?? "")
                                        ? "text-yellow-500"
                                        : "text-gray-900 group-hover:text-yellow-500"
                                    )}
                                  >
                                    {child.label}
                                  </p>
                                  {child.desc && (
                                    <p className="text-[11px] text-gray-400 mt-0.5">
                                      {child.desc}
                                    </p>
                                  )}
                                </div>
                              </Link>
                            ))}
                          </div>
                        )}

                        {isLocMenu && (
                          <div className="px-4 py-2.5 border-t border-gray-100 shrink-0 mt-2">
                            <Link
                              href="/locations"
                              className="flex items-center justify-center gap-1.5 text-sm font-bold text-[#0D32A3] hover:text-yellow-500 transition"
                            >
                              View all locations
                              <ChevronDown className="w-3.5 h-3.5 -rotate-90" />
                            </Link>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Auth Section */}
            <div className="ml-4 border-l border-white/20 pl-6 h-8 flex items-center">
              {isAuthenticated ? (
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition border border-white/20"
                  >
                    {profilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt={altText(profileName)}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-yellow-400 flex items-center justify-center text-[#0D32A3] font-bold text-xs uppercase">
                        {profileInitial}
                      </div>
                    )}
                    <span className="text-sm font-semibold text-white max-w-[100px] truncate">
                      {profileName}
                    </span>
                    <ChevronDown
                      className={cn(
                        "w-3.5 h-3.5 text-gray-300 transition-transform",
                        userMenuOpen && "rotate-180"
                      )}
                    />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 py-1.5 z-[100] animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-4 py-2.5 border-b border-gray-50">
                        <div className="flex items-center gap-3">
                          {profilePhoto ? (
                            <img
                              src={profilePhoto}
                              alt={altText(profileName)}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-yellow-400 flex items-center justify-center text-[#0D32A3] font-bold text-sm uppercase">
                              {profileInitial}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-gray-900 truncate">
                              {profileName}
                            </p>
                            <p className="text-[11px] text-gray-400 truncate">
                              {rawUser?.email}
                            </p>
                          </div>
                        </div>
                      </div>
                      <Link
                        href="/user-dashboard"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-[#0D32A3] transition"
                      >
                        <User className="w-4 h-4" /> My Dashboard
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition border-t border-gray-50 mt-1"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/user-login"
                  className="flex items-center gap-2 px-5 py-2 rounded-full bg-yellow-400 hover:bg-yellow-300 text-[#0D32A3] text-sm font-bold transition shadow-lg shadow-yellow-400/20"
                >
                  <User className="w-4 h-4" /> Sign In
                </Link>
              )}
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-3">
            {isAuthenticated && (
              <Link
                href="/user-dashboard"
                className="w-9 h-9 rounded-full overflow-hidden bg-yellow-400 flex items-center justify-center text-[#0D32A3] font-bold text-sm"
              >
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt={altText(profileName)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  profileInitial
                )}
              </Link>
            )}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="text-white p-1"
            >
              {menuOpen ? (
                <X className="w-7 h-7" />
              ) : (
                <Menu className="w-7 h-7" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="lg:hidden bg-[#0D32A3] border-t border-white/10 animate-in slide-in-from-top duration-300 overflow-y-auto max-h-[80vh]">
          <nav className="p-4 space-y-1">
            {processedItems.map((item, index) => {
              const hasChildren =
                item.hasDropdown ||
                item.isLocationsMenu ||
                (item.children && item.children.length > 0);
              const mobileKey = item.dropdownKey || item.id || item.label || `item-${index}`;
              const isLocMenu =
                item.isLocationsMenu || item.dropdownKey === "locations";

              return (
                <div
                  key={item.id || item.label || `item-${index}`}
                  className="border-b border-white/5 last:border-0 pb-1"
                >
                  {hasChildren ? (
                    <>
                      <button
                        onClick={() => toggleMobileDropdown(mobileKey)}
                        className={cn(
                          "text-sm uppercase tracking-widest font-bold transition w-full flex items-center justify-between px-3 py-3 rounded-lg",
                          isActive(item.href ?? "")
                            ? "text-yellow-500"
                            : "text-gray-100 hover:bg-white/5"
                        )}
                      >
                        {item.label}
                        <ChevronDown
                          className={cn(
                            "w-4 h-4 transition-transform duration-200",
                            mobileOpenDropdowns[mobileKey] && "rotate-180"
                          )}
                        />
                      </button>

                      {mobileOpenDropdowns[mobileKey] && (
                        <div className="pl-4 pb-2 space-y-0.5">
                          {isLocMenu ? (
                            sitesLoading ? (
                              <div className="flex items-center gap-2 py-3 px-3 text-gray-400 text-sm">
                                <div className="w-4 h-4 border-2 border-white/40 border-t-transparent rounded-full animate-spin" />
                                Loading...
                              </div>
                            ) : (
                              <>
                                {locationPagesError && (
                                  <p role="alert" className="px-3 py-2 text-xs text-red-300">
                                    Unable to load location pages.
                                  </p>
                                )}
                                {item.children?.map((child, childIndex) =>
                                  child.pageId ? (
                                    <LocationSourcePageLink
                                      key={child.id || `page-child-${childIndex}`}
                                      pageId={child.pageId}
                                      title={child.label}
                                      mobile
                                      onClick={() => setMenuOpen(false)}
                                      isActive={isActive}
                                    />
                                  ) : child.id?.startsWith("loc-") ? (
                                    <Link
                                      key={child.id || `loc-child-${childIndex}`}
                                      href={child.href ?? "#"}
                                      onClick={() => setMenuOpen(false)}
                                      className="flex items-center gap-2 py-2 px-3 text-sm font-bold text-gray-200 hover:text-yellow-400 transition"
                                    >
                                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                                      {child.label}
                                    </Link>
                                  ) : (
                                    <Link
                                      key={child.id || `site-child-${childIndex}`}
                                      href={child.href ?? "#"}
                                      onClick={() => setMenuOpen(false)}
                                      className="block ml-5 py-1.5 px-3 text-sm text-gray-300 hover:text-yellow-400 transition border-l-2 border-white/20 pl-3"
                                    >
                                      {child.label}
                                    </Link>
                                  )
                                )}
                              </>
                            )
                          ) : (
                            (item.children ?? []).map((child, childIndex) => (
                              <Link
                                key={child.id || child.label || `mobile-child-${childIndex}`}
                                href={child.href ?? "#"}
                                onClick={() => setMenuOpen(false)}
                                className="flex items-center gap-2.5 py-2 px-3 rounded-lg text-gray-300 hover:bg-white/5 transition"
                              >
                                {child.icon && (
                                  <span className="text-base">{child.icon}</span>
                                )}
                                <div className="flex flex-col">
                                  <span className="text-sm font-bold">
                                    {child.label}
                                  </span>
                                  {child.desc && (
                                    <span className="text-[10px] text-gray-400">
                                      {child.desc}
                                    </span>
                                  )}
                                </div>
                              </Link>
                            ))
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <Link
                      href={item.href ?? "#"}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "block px-3 py-3 text-sm uppercase tracking-widest font-bold",
                        isActive(item.href ?? "")
                          ? "text-yellow-500"
                          : "text-gray-100"
                      )}
                    >
                      {item.label}
                    </Link>
                  )}
                </div>
              );
            })}

            {!isAuthenticated && (
              <Link
                href="/user-login"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-center gap-2 mt-4 px-4 py-3 rounded-xl bg-yellow-400 text-[#0D32A3] font-bold text-base"
              >
                <User className="w-5 h-5" /> Sign In
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export default HeaderComponent;