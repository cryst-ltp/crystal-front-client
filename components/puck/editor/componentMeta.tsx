/**
 * Component metadata for the editor UI — icon + short description shown in the
 * component library and the settings panel header.
 */

"use client";

import type { LucideIcon } from "lucide-react";
import {
  BadgePercent,
  Building2,
  CalendarCheck,
  Columns3,
  Contact,
  CreditCard,
  FileText,
  Footprints,
  GalleryHorizontal,
  Heading,
  History,
  Image as ImageIcon,
  LayoutGrid,
  LayoutPanelTop,
  LayoutTemplate,
  ListChecks,
  MapPin,
  Megaphone,
  MessageSquareQuote,
  Minus,
  MousePointerClick,
  Navigation,
  Package,
  PanelTop,
  RectangleHorizontal,
  Search,
  Send,
  Share2,
  Shirt,
  Sparkles,
  Square,
  Star,
  Table,
  Tags,
  Text,
  UnfoldVertical,
  Video,
  Wrench,
  Box,
  CircleHelp,
  IdCard,
  Images,
  GalleryHorizontalEnd,
  Users,
  Newspaper,
  Smartphone,
} from "lucide-react";

export type ComponentMeta = { icon: LucideIcon; description: string; label?: string };

export const COMPONENT_META: Record<string, ComponentMeta> = {
  HeroSlider: { icon: GalleryHorizontal, description: "Full-width image slider with headline" },
  DiscountBanner: { icon: BadgePercent, description: "Promo strip with offer & code" },
  DiscountsList: { icon: BadgePercent, label: "Discounts List", description: "Grid of all discount offers" },
  DiscountDetails: { icon: MapPin, label: "Discount Locations and Products", description: "Locations & products for one discount" },
  CTABlock: { icon: Megaphone, label: "Call to Action", description: "Call-to-action band with button" },

  ServicesSection: { icon: Sparkles, description: "Highlight your key services" },
  PremiumServices: { icon: Star, description: "Premium service showcase" },
  DryCleaningSection: { icon: Shirt, description: "Dry cleaning feature section" },
  ProductsSection: { icon: Package, description: "Product cards grid" },
  PricingSection: { icon: CreditCard, description: "Pricing plans" },
  ServicesGrid: { icon: LayoutGrid, description: "Grid of service cards" },
  PriceTable: { icon: Tags, description: "Price list table" },

  HeadingBlock: { icon: Heading, description: "Title or section heading" },
  ContentBlock: { icon: Text, description: "Rich text editor" },
  ImageBlock: { icon: ImageIcon, description: "Single image with caption" },
  TableBlock: { icon: Table, description: "Simple data table" },
  VideoSection: { icon: Video, description: "Embedded video" },

  TestimonialSection: { icon: MessageSquareQuote, description: "Customer reviews" },
  BrandsSection: { icon: Building2, description: "Logos of brands / partners" },

  BookingSection: { icon: CalendarCheck, description: "Booking call-to-action" },
  BookingSearch: { icon: Search, description: "Search & book a service" },

  SectionBlock: { icon: LayoutPanelTop, description: "Full-width section with background" },
  ContainerBlock: { icon: Box, description: "Centered content container" },
  RowBlock: { icon: Columns3, label: "Columns", description: "Holds Row blocks side by side" },
  ColumnBlock: { icon: RectangleHorizontal, label: "Row", description: "Drop into Columns, then set its width" },
  FAQBlock: { icon: CircleHelp, label: "FAQ", description: "Questions and answers accordion" },
  CardBlock: { icon: IdCard, label: "Card", description: "Image or icon, title, text, link" },
  GalleryBlock: { icon: Images, label: "Gallery", description: "Image grid with lightbox" },
  SliderBlock: { icon: GalleryHorizontalEnd, label: "Slider", description: "Image slides with text and button" },
  SocialGroupBlock: { icon: Users, label: "Social Group", description: "Social media and contact icons" },
  DividerBlock: { icon: Minus, description: "Horizontal line" },
  SpacingBlock: { icon: UnfoldVertical, description: "Vertical empty space" },

  ButtonBlock: { icon: MousePointerClick, description: "Customisable button / link" },

  AboutIntro: { icon: FileText, description: "About us introduction" },
  Timeline: { icon: History, description: "Milestones timeline" },
  PageHeader: { icon: PanelTop, description: "Page title banner" },
  ContactCards: { icon: Contact, description: "Contact info cards" },
  ContactForm: { icon: Send, description: "Contact form" },
  SocialLinks: { icon: Share2, description: "Social media links" },
  LocationsFinder: { icon: MapPin, description: "Find a location" },
  NearestLocation: { icon: Navigation, description: "Nearest location finder" },
  EnquiryForm: { icon: ListChecks, description: "Enquiry form" },
  AppDownloader: { icon: Smartphone, label: "App Downloader", description: "App download section with Android & iOS buttons" },

  SiteDetails: { icon: Wrench, description: "Site details article" },
  DefaultLocation: { icon: MapPin, description: "Default location page" },
  DefaultSite: { icon: LayoutTemplate, description: "Default site page" },
  DefaultBlogSingle: { icon: Newspaper, description: "Blog post page: title, image, content, tags, related posts, share" },

  Header: { icon: PanelTop, description: "Site header & navigation" },
  Footer: { icon: Footprints, description: "Site footer" },
};

export const getComponentMeta = (name?: string | null): ComponentMeta =>
  (name && COMPONENT_META[name]) || { icon: Square, description: "" };
