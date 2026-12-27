/**
 * Puck Editor Types
 * All component props and Puck data types
 */

import { Data } from "@measured/puck";
import { ExtendedComponentMap } from "./config";

/**
 * Puck Data structure stored in database
 * Using Puck's built-in Data type for compatibility
 */
export type PuckData = Data<ExtendedComponentMap>;

/**
 * Hero Slider Block Props
 */
export interface HeroSlide {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  backgroundImage?: string;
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

/**
 * Services Section Block Props
 */
export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  icon?: string;
  image?: string;
  imageAlt?: string;
  link?: string;
  linkText?: string;
}

export interface ServicesSectionProps {
  title: string;
  subtitle?: string;
  services: ServiceItem[];
  layout?: "grid" | "list" | "carousel";
  columns?: 2 | 3 | 4;
}

/**
 * Pricing Section Block Props
 */
export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  duration?: string;
  features: string[];
  ctaText: string;
  ctaLink: string;
  isPopular?: boolean;
  badge?: string;
}

export interface PricingSectionProps {
  title: string;
  subtitle?: string;
  plans: PricingPlan[];
  currency?: string;
  billingPeriod?: "one-time" | "monthly" | "yearly";
}

/**
 * Testimonial Section Block Props
 */
export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role?: string;
  rating?: number;
  image?: string;
}

export interface TestimonialSectionProps {
  title: string;
  subtitle?: string;
  testimonials: Testimonial[];
  layout?: "grid" | "carousel" | "list";
}

/**
 * Booking Section Block Props
 */
export interface BookingSectionProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
  showServices?: boolean;
  ctaText?: string;
  ctaLink?: string;
}

/**
 * Video Section Block Props
 */
export interface VideoSectionProps {
  videoUrl: string;
  title?: string;
  subtitle?: string;
  thumbnail?: string;
  overlayColor?: string;
  showPlayButton?: boolean;
}

/**
 * Brands Section Block Props
 */
export interface Brand {
  id: string;
  name: string;
  logo?: string;
  logoAlt?: string;
  link?: string;
}

export interface BrandsSectionProps {
  title?: string;
  subtitle?: string;
  brands: Brand[];
  columns?: 3 | 4 | 5 | 6;
  grayscale?: boolean;
}

/**
 * Discount Banner Block Props
 */
export interface DiscountBannerProps {
  title: string;
  description?: string;
  discountText?: string;
  ctaText?: string;
  ctaLink?: string;
  backgroundImage?: string;
  backgroundColor?: string;
}

/**
 * Premium Services Block Props
 */
export interface PremiumService {
  id: string;
  title: string;
  description: string;
  price?: number;
  image?: string;
  features?: string[];
  ctaText?: string;
  ctaLink?: string;
}

export interface PremiumServicesProps {
  title: string;
  subtitle?: string;
  services: PremiumService[];
  layout?: "horizontal" | "vertical";
}

/**
 * Dry Cleaning Section Block Props
 */
export interface DryCleaningItem {
  id: string;
  name: string;
  price: number;
  description?: string;
  image?: string;
}

export interface DryCleaningSectionProps {
  title: string;
  subtitle?: string;
  items: DryCleaningItem[];
  backgroundImage?: string;
}

/**
 * Products Section Block Props
 */
export interface Product {
  id: string;
  name: string;
  price: number;
  description?: string;
  image?: string;
  imageAlt?: string;
  link?: string;
  badge?: string;
}

export interface ProductsSectionProps {
  title: string;
  subtitle?: string;
  products: Product[];
  columns?: 3 | 4;
}

/**
 * Content Block Props
 */
export interface ContentBlockProps {
  content: string;
  alignment?: "left" | "center" | "right";
  maxWidth?: "narrow" | "normal" | "wide" | "full";
}

/**
 * Image Block Props
 */
export interface ImageBlockProps {
  src: string;
  alt: string;
  caption?: string;
  aspectRatio?: "square" | "video" | "portrait" | "auto";
  objectFit?: "cover" | "contain" | "fill";
}

/**
 * CTA Block Props
 */
export interface CTABlockProps {
  title: string;
  description?: string;
  primaryText?: string;
  primaryLink?: string;
  secondaryText?: string;
  secondaryLink?: string;
  layout?: "horizontal" | "vertical";
  backgroundImage?: string;
  backgroundColor?: string;
}

/**
 * Divider Block Props
 */
export interface DividerBlockProps {
  style?: "solid" | "dashed" | "dotted";
  color?: string;
  thickness?: number;
  spacing?: number;
}

/**
 * Spacing Block Props
 */
export interface SpacingBlockProps {
  size: "small" | "medium" | "large" | "xl" | "custom";
  customHeight?: number;
  mobileHeight?: number;
}

/**
 * Booking Search Props
 */
export interface BookingSearchProps {
  title?: string;
  subtitle?: string;
}

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
}

export interface ContactCard {
  icon?: "phone" | "email" | "message";
  title: string;
  content: string;
  subtext?: string;
  action?: string;
}

export interface ContactCardsProps {
  cards: ContactCard[];
}

export interface SocialLinkItem {
  platform?: "facebook" | "instagram" | "twitter";
  url: string;
}

export interface SocialLinksProps {
  title?: string;
  links: SocialLinkItem[];
}

/**
 * Map of all component types to their props
 */
export interface ComponentMap {
  HeroSlider: HeroSliderProps;
  ServicesSection: ServicesSectionProps;
  PricingSection: PricingSectionProps;
  TestimonialSection: TestimonialSectionProps;
  BookingSection: BookingSectionProps;
  VideoSection: VideoSectionProps;
  BrandsSection: BrandsSectionProps;
  DiscountBanner: DiscountBannerProps;
  PremiumServices: PremiumServicesProps;
  DryCleaningSection: DryCleaningSectionProps;
  ProductsSection: ProductsSectionProps;
  ContentBlock: ContentBlockProps;
  ImageBlock: ImageBlockProps;
  CTABlock: CTABlockProps;
  DividerBlock: DividerBlockProps;
  SpacingBlock: SpacingBlockProps;
  BookingSearch: BookingSearchProps;
  PageHeader: PageHeaderProps;
  ContactCards: ContactCardsProps;
  SocialLinks: SocialLinksProps;
}

/**
 * Component category for organizing the Puck sidebar
 */
export interface ComponentCategory {
  name: string;
  components: (keyof ComponentMap)[];
}
