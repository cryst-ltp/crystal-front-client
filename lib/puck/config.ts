/**
 * Puck Editor Configuration
 * Defines all available components and their field configurations
 */

import { Config, ComponentConfig } from "@measured/puck";
import { withBlockStyleAll } from "@/components/puck/editor/blockStyle";
import { colorField } from "@/components/puck/editor/fields";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
// type AnyComponentConfig = ComponentConfig<any>;

/**
 * Exported so lib/puck/types.ts can import it.
 * Using a plain record avoids cross-file HeroSliderProps type conflicts.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ExtendedComponentMap = Record<string, any>;

// Import home component configs
import { HeroSliderConfig } from "@/components/puck/HeroSlider/config";
import { ServicesSectionConfig } from "@/components/puck/ServicesSection/config";
import { PricingSectionConfig } from "@/components/puck/PricingSection/config";
import { TestimonialSectionConfig } from "@/components/puck/TestimonialSection/config";
import { BookingSectionConfig } from "@/components/puck/BookingSection/config";
import { VideoSectionConfig } from "@/components/puck/VideoSection/config";
import { BrandsSectionConfig } from "@/components/puck/BrandsSection/config";
import { DiscountBannerConfig } from "@/components/puck/DiscountBanner/config";
import { DiscountsListConfig } from "@/components/puck/DiscountsList/config";
import { DiscountDetailsConfig } from "@/components/puck/DiscountDetails/config";
import { PremiumServicesConfig } from "@/components/puck/PremiumServices/config";
import { DryCleaningSectionConfig } from "@/components/puck/DryCleaningSection/config";
import { ProductsSectionConfig } from "@/components/puck/ProductsSection/config";
import { ContentBlockConfig } from "@/components/puck/ContentBlock/config";
import { ImageBlockConfig } from "@/components/puck/ImageBlock/config";
import { CTABlockConfig } from "@/components/puck/CTABlock/config";
import { DividerBlockConfig } from "@/components/puck/DividerBlock/config";
import { SpacingBlockConfig } from "@/components/puck/SpacingBlock/config";
import { DefaultSiteConfig } from "@/components/puck/DefaultSite/config";

// Import page-specific component configs
import { AboutIntroConfig } from "@/components/puck/AboutIntro/config";
import { TimelineConfig } from "@/components/puck/Timeline/config";
import { ServicesGridConfig } from "@/components/puck/ServicesGrid/config";
import { ContactFormConfig } from "@/components/puck/ContactForm/config";
import { LocationsFinderConfig } from "@/components/puck/LocationsFinder/config";
import { NearestLocationConfig } from "@/components/puck/NearestLocation/config";
import { EnquiryFormConfig } from "@/components/puck/EnquiryForm/config";
import { BookingSearchConfig } from "@/components/puck/BookingSearch/config";
import { AppDownloaderConfig } from "@/components/puck/AppDownloader/config";
import { PageHeaderConfig } from "@/components/puck/PageHeader/config";
import { ContactCardsConfig } from "@/components/puck/ContactCards/config";
import { SocialLinksConfig } from "@/components/puck/SocialLinks/config";
import { HeaderConfig } from "@/components/puck/Layout/Header";
import { FooterConfig } from "@/components/puck/Layout/Footer";
import { PriceTableConfig } from "@/components/puck/PriceTable/config";

// Import site-specific component configs
import { SiteDetailsConfig } from "@/components/puck/SiteDetails/config";

import { DefaultLocationConfig } from "@/components/puck/DefaultLocation/config";
import { DefaultBlogSingleConfig } from "@/components/puck/DefaultBlogSingle/config";
import {
  ButtonBlockConfig,
  ColumnBlockConfig,
  ContainerBlockConfig,
  HeadingBlockConfig,
  RowBlockConfig,
  SectionBlockConfig,
  TableBlockConfig,
} from "@/components/puck/BasicBlocks/config";
import { FAQBlockConfig } from "@/components/puck/ExtraBlocks/FAQBlock";
import { CardBlockConfig } from "@/components/puck/ExtraBlocks/CardBlock";
import { GalleryBlockConfig } from "@/components/puck/ExtraBlocks/GalleryBlock";
import { SliderBlockConfig } from "@/components/puck/ExtraBlocks/SliderBlock";
import { SocialGroupBlockConfig } from "@/components/puck/ExtraBlocks/SocialGroupBlock";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponentConfig = ComponentConfig<any>;

/**
 * Puck Configuration
 * This defines all available components in the editor
 */
export const puckConfig: Config = {
  // Every block gets the universal "Design" panel (spacing, typography,
  // background, border, size, visibility). Header/Footer keep their own layout.
  components: withBlockStyleAll({
    // Home components
    HeroSlider: HeroSliderConfig as AnyComponentConfig,
    ServicesSection: ServicesSectionConfig as AnyComponentConfig,
    PricingSection: PricingSectionConfig as AnyComponentConfig,
    TestimonialSection: TestimonialSectionConfig as AnyComponentConfig,
    BookingSection: BookingSectionConfig as AnyComponentConfig,
    VideoSection: VideoSectionConfig as AnyComponentConfig,
    BrandsSection: BrandsSectionConfig as AnyComponentConfig,
    DiscountBanner: DiscountBannerConfig as AnyComponentConfig,
    DiscountsList: DiscountsListConfig as AnyComponentConfig,
    DiscountDetails: DiscountDetailsConfig as AnyComponentConfig,
    PremiumServices: PremiumServicesConfig as AnyComponentConfig,
    DryCleaningSection: DryCleaningSectionConfig as AnyComponentConfig,
    ProductsSection: ProductsSectionConfig as AnyComponentConfig,
    ContentBlock: ContentBlockConfig as AnyComponentConfig,
    ImageBlock: ImageBlockConfig as AnyComponentConfig,
    CTABlock: CTABlockConfig as AnyComponentConfig,
    DividerBlock: DividerBlockConfig as AnyComponentConfig,
    SpacingBlock: SpacingBlockConfig as AnyComponentConfig,
    PriceTable: PriceTableConfig as AnyComponentConfig,
    // Page-specific components
    AboutIntro: AboutIntroConfig as AnyComponentConfig,
    Timeline: TimelineConfig as AnyComponentConfig,
    ServicesGrid: ServicesGridConfig as AnyComponentConfig,
    ContactForm: ContactFormConfig as AnyComponentConfig,
    PageHeader: PageHeaderConfig as AnyComponentConfig,
    ContactCards: ContactCardsConfig as AnyComponentConfig,
    SocialLinks: SocialLinksConfig as AnyComponentConfig,
    LocationsFinder: LocationsFinderConfig as AnyComponentConfig,
    NearestLocation: NearestLocationConfig as AnyComponentConfig,
    EnquiryForm: EnquiryFormConfig as AnyComponentConfig,
    BookingSearch: BookingSearchConfig as AnyComponentConfig,
    AppDownloader: AppDownloaderConfig as AnyComponentConfig,

    // Layout components
    Header: HeaderConfig as AnyComponentConfig,
    Footer: FooterConfig as AnyComponentConfig,
    // Site-specific components
    SiteDetails: SiteDetailsConfig as AnyComponentConfig,
    DefaultLocation: DefaultLocationConfig as AnyComponentConfig,
    DefaultSite: DefaultSiteConfig as AnyComponentConfig,
    DefaultBlogSingle: DefaultBlogSingleConfig as AnyComponentConfig,
    HeadingBlock: HeadingBlockConfig as AnyComponentConfig,
    ButtonBlock: ButtonBlockConfig as AnyComponentConfig,
    TableBlock: TableBlockConfig as AnyComponentConfig,
    ContainerBlock: ContainerBlockConfig as AnyComponentConfig,
    SectionBlock: SectionBlockConfig as AnyComponentConfig,
    RowBlock: RowBlockConfig as AnyComponentConfig,
    ColumnBlock: ColumnBlockConfig as AnyComponentConfig,
    FAQBlock: FAQBlockConfig as AnyComponentConfig,
    CardBlock: CardBlockConfig as AnyComponentConfig,
    GalleryBlock: GalleryBlockConfig as AnyComponentConfig,
    SliderBlock: SliderBlockConfig as AnyComponentConfig,
    SocialGroupBlock: SocialGroupBlockConfig as AnyComponentConfig,
  }, ["Header", "Footer", "ColumnBlock"]),
  categories: {
    "Hero & Banners": {
      title: "Hero & Banners",
      components: ["HeroSlider", "SliderBlock", "DiscountBanner", "CTABlock"],
    },
    "Services & Products": {
      title: "Services & Products",
      components: [
        "ServicesSection",
        "PremiumServices",
        "DryCleaningSection",
        "ProductsSection",
        "PricingSection",
        "ServicesGrid",
        "PriceTable",
      ],
    },
    Content: {
      title: "Content",
      components: [
        "HeadingBlock",
        "ContentBlock",
        "CardBlock",
        "FAQBlock",
        "TableBlock",
        "ImageBlock",
        "GalleryBlock",
        "VideoSection",
      ],
    },
    Discounts: {
      title: "Discounts",
      components: ["DiscountsList", "DiscountDetails"],
    },
    "Social Proof": {
      title: "Social Proof",
      components: ["TestimonialSection", "BrandsSection"],
    },
    Conversion: {
      title: "Conversion",
      components: ["BookingSection", "BookingSearch", "AppDownloader"],
    },
    Layout: {
      title: "Layout",
      components: [
        "SectionBlock",
        "ContainerBlock",
        "RowBlock",
        "ColumnBlock",
        "DividerBlock",
        "SpacingBlock",
      ],
    },
    "Buttons & Links": {
      title: "Buttons & Links",
      components: ["ButtonBlock", "SocialGroupBlock"],
    },
    "Page Sections": {
      title: "Page Sections",
      components: [
        "AboutIntro",
        "Timeline",
        "PageHeader",
        "ContactCards",
        "ContactForm",
        "SocialLinks",
        "LocationsFinder",
        "NearestLocation",
        "EnquiryForm",
      ],
    },
    "Location & Site Pages": {
      title: "Location & Site Pages",
      components: ["DefaultLocation", "SiteDetails", "DefaultSite"],
      defaultExpanded: false,
    },
    Blog: {
      title: "Blog",
      components: ["DefaultBlogSingle"],
    },
    "Site Layout": {
      title: "Site Layout",
      components: ["Header", "Footer"],
      defaultExpanded: false,
    },
  },
  root: {
    fields: {
      theme: {
        type: "object",
        label: "Global Styling",
        objectFields: {
          color: colorField("Primary color"),
          font: { type: "text", label: "Base Font Variable" },
        }
      },
      site_id: { type: "text", label: "Site ID (Internal)" },
      location_id: { type: "text", label: "Location ID (Internal)" },
    },
    defaultProps: {
      theme: {
        color: "#0D32A3",
        font: "var(--font-barlow)",
      },
      site_id: "",
      location_id: "",
    },
  },
};

export default puckConfig;