// lib/puck/types.ts
// ─── Hero Slide ───────────────────────────────────────────────────────────────
 
export interface HeroSlide {
  id?: string;
  title: string;
  subtitle?: string;
  description?: string;
  backgroundType?: "gradient" | "image" | "video";
  backgroundImage?: string;
  backgroundVideo?: string;
  overlayOpacity?: string;
  ctaText?: string;
  ctaLink?: string;
  ctaSecondaryText?: string;
  ctaSecondaryLink?: string;
}
 
export interface HeroSliderProps {
  slides: HeroSlide[];
  autoplay?: boolean;
  autoplayInterval?: number;
  showArrows?: boolean;
  showDots?: boolean;
}
 
export interface ServiceItem {
  id?: string;
  title: string;
  description?: string;
  icon?: string;
  image?: string;
  imageAlt?: string;
  link?: string;
  linkText?: string;
}

export interface ServicesSectionProps {
  title?: string;
  subtitle?: string;
  description?: string;
  phone?: string;
  sectionLabel?: string;
  heroImage?: string;
  heroImageAlt?: string;
  services?: ServiceItem[];
  layout?: "grid" | "list" | "carousel";
  columns?: 2 | 3 | 4;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ApiSite {
    id: number;
    name: string;
    slug: string;
    navigation_title?: string;
    closed_dates?: string[];
}

export interface ApiLocation {
    id: number;
    name: string;
    url_prefix?: string;
    sites: ApiSite[];
}

export interface ApiProduct {
    id: number;
    name: string;
    description?: string;
    category?: string;
}

export interface ApiGiftVoucher {
    id: number;
    name: string;
    price: number;
    duration?: number;
    image?: string | null;
    video?: string | null;
    product?: ApiProduct;
}

export interface ApiSiteProduct {
    id: number;
    name: string;
    price: number;
    image?: string;
    product?: { description?: string };
}

// ─── react-select option types ────────────────────────────────────────────────

export interface SiteOption {
    value: number;      // site.id
    label: string;      // site.name
    siteName: string;
}

export interface SiteGroup {
    label: string;      // location.name
    options: SiteOption[];
}

// ─── Helper: time slots per site ─────────────────────────────────────────────