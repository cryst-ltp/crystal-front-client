/**
 * Footer Puck Component
 * Full footer with columns, links, and social icons
 * Matches the static design of the site
 */

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ComponentConfig } from "@measured/puck";
import { cn } from "@/lib/utils/helpers";
import { 
  Facebook, 
  Instagram, 
  Twitter, 
  Linkedin, 
  MapPin, 
  Phone, 
  Mail, 
  ArrowUp 
} from "lucide-react";
import { useGetLayoutQuery } from "@/lib/redux/api/layoutApi";
import { useSearchParams } from "next/navigation";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
export interface FooterLink {
  id: string;
  label: string;
  href?: string;
  target?: "_self" | "_blank";
}

export interface FooterColumn {
  id: string;
  title: string;
  links: FooterLink[];
}

export interface SocialLink {
  id: string;
  platform: "facebook" | "instagram" | "twitter" | "linkedin";
  url: string;
}

export interface FooterProps {
  logo?: string;
  logoAlt?: string;
  description?: string;
  columns: FooterColumn[];
  socialLinks?: SocialLink[];
  contactTitle?: string;
  contactAddress?: string;
  contactPhone?: string;
  contactEmail?: string;
  copyright?: string;
}

export const FooterConfig: ComponentConfig<FooterProps> = {
  fields: {
    logo: { type: "text", label: "Logo URL" },
    logoAlt: imageAltField("Logo Alt Text"),
    description: { type: "textarea", label: "About Description" },
    columns: {
      type: "array",
      getItemSummary: (col) => col.title || "Column",
      arrayFields: {
        id: { type: "text" },
        title: { type: "text" },
        links: {
          type: "array",
          label: "Links",
          getItemSummary: (link) => link.label || "Link",
          arrayFields: {
            id: { type: "text" },
            label: { type: "text" },
            href: { type: "text", label: "URL" },
            target: {
              type: "select",
              options: [
                { label: "Same window", value: "_self" },
                { label: "New window", value: "_blank" },
              ],
            },
          },
        },
      },
      defaultItemProps: {
        id: "",
        title: "New Column",
        links: [],
      },
    },
    socialLinks: {
      type: "array",
      label: "Social Links",
      getItemSummary: (link) => link.platform || "Social",
      arrayFields: {
        id: { type: "text" },
        platform: {
          type: "select",
          options: [
            { label: "Facebook", value: "facebook" },
            { label: "Instagram", value: "instagram" },
            { label: "Twitter", value: "twitter" },
            { label: "LinkedIn", value: "linkedin" },
          ],
        },
        url: { type: "text", label: "URL" },
      },
    },
    contactTitle: { type: "text", label: "Contact Section Title" },
    contactAddress: { type: "text", label: "Address" },
    contactPhone: { type: "text", label: "Phone" },
    contactEmail: { type: "text", label: "Email" },
    copyright: { type: "text", label: "Copyright Text" },
  },
  defaultProps: {
    logo: "/images/logo.png",
    logoAlt: "Crystal Valet",
    description: "Crystal Valet provides professional car valeting services across Ireland. Available 24/7 to keep your vehicle in pristine condition.",
    columns: [
      {
        id: "quick-links",
        title: "Quick Links",
        links: [
          { id: "1", label: "About Us", href: "/about-us" },
          { id: "2", label: "Services", href: "/services" },
          { id: "3", label: "Locations", href: "/locations" },
          { id: "4", label: "Blogs", href: "/blogs" },
          { id: "5", label: "Contact Us", href: "/contact-us" },
        ],
      },
      {
        id: "locations",
        title: "Locations",
        links: [
          { id: "l1", label: "Dublin", href: "/locations/dublin" },
          { id: "l2", label: "Cork", href: "/locations/cork" },
          { id: "l3", label: "Galway", href: "/locations/galway" },
          { id: "l4", label: "Limerick", href: "/locations/limerick" },
        ],
      },
    ],
    socialLinks: [
      { id: "s1", platform: "facebook", url: "https://facebook.com/crystalvalet" },
    ],
    contactTitle: "Contact Info",
    contactAddress: "Dublin, Ireland",
    contactPhone: "0818 855 855",
    contactEmail: "info@crystalvalet.ie",
    copyright: `© ${new Date().getFullYear()} Crystal Valet — All Rights Reserved`,
  },
  render: (props) => <FooterComponent {...props} />,
};

const SocialIcon = ({ platform }: { platform: string }) => {
  switch (platform) {
    case "facebook": return <Facebook className="w-4 h-4" />;
    case "instagram": return <Instagram className="w-4 h-4" />;
    case "twitter": return <Twitter className="w-4 h-4" />;
    case "linkedin": return <Linkedin className="w-4 h-4" />;
    default: return null;
  }
};

function FooterComponent({
  logo,
  logoAlt,
  description,
  columns = [],
  socialLinks = [],
  contactTitle,
  contactAddress,
  contactPhone,
  contactEmail,
  copyright,
}: FooterProps) {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const searchParams = useSearchParams();
  const isLayoutEditor = searchParams.get("mode") === "layout";

  // Get global layout data (dedicated API)
  const { data: dedicatedLayoutResponse } = useGetLayoutQuery(undefined, {
    skip: isLayoutEditor
  });
  
  const layoutFromApi = dedicatedLayoutResponse?.data;
  
  // Extract global footer data from API with robust path checking
  const globalFooterProps = layoutFromApi?.footer?.content?.[0]?.props || 
                          layoutFromApi?.footer?.props ||
                          layoutFromApi?.footer;

  // Resolve values: props > global layout > empty
  const resolvedLogo = logo || (globalFooterProps?.logo as string) || "";
  const resolvedLogoAlt = altText(logoAlt, globalFooterProps?.logoAlt as string);
  const resolvedDescription = description || (globalFooterProps?.description as string) || "";

  const resolvedColumns = (Array.isArray(columns) && columns.length > 0)
    ? columns
    : (Array.isArray(globalFooterProps?.columns) && (globalFooterProps.columns as unknown[]).length > 0
        ? globalFooterProps.columns as any[]
        : []);

  const resolvedSocialLinks = (Array.isArray(socialLinks) && socialLinks.length > 0)
    ? socialLinks
    : (Array.isArray(globalFooterProps?.socialLinks) && (globalFooterProps.socialLinks as unknown[]).length > 0
        ? globalFooterProps.socialLinks as any[]
        : []);

  const resolvedContactTitle = contactTitle || (globalFooterProps?.contactTitle as string) || "";
  const resolvedContactAddress = contactAddress || (globalFooterProps?.contactAddress as string) || "";
  const resolvedContactPhone = contactPhone || (globalFooterProps?.contactPhone as string) || "";
  const resolvedContactEmail = contactEmail || (globalFooterProps?.contactEmail as string) || "";
  const resolvedCopyright = copyright || (globalFooterProps?.copyright as string) || `© ${new Date().getFullYear()} — All Rights Reserved`;

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="bg-[#f8f9fa] text-[#666] pt-14 md:pt-16 lg:pt-20 pb-6 md:pb-8 relative font-barlow border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Main Grid — mobile: about (full) / link columns side by side / contact (full) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 md:gap-x-10 lg:gap-12 mb-10 md:mb-14">

          {/* About Column */}
          <div className="col-span-2 lg:col-span-1 flex flex-col items-center md:items-start text-center md:text-left">
            <div className="bg-[#0D32A3] p-3 mb-5 rounded-xl shadow-md w-fit">
              <img
                src={resolvedLogo}
                alt={resolvedLogoAlt}
                className="h-9 md:h-10 w-auto brightness-0 invert"
              />
            </div>
            {resolvedDescription && (
              <p className="text-gray-600 text-[15px] leading-relaxed mb-5 max-w-md">
                {resolvedDescription}
              </p>
            )}
            {/* Social Icons */}
            {resolvedSocialLinks.length > 0 && (
              <div className="flex items-center justify-center md:justify-start gap-3">
                {resolvedSocialLinks.map((link: any) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.platform}
                    className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-300 text-gray-500 hover:bg-[#0D32A3] hover:text-white hover:border-[#0D32A3] transition-all duration-300 shadow-sm"
                  >
                    <SocialIcon platform={link.platform} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Menu Columns */}
          {resolvedColumns.map((column: any) => (
            <div key={column.id} className="col-span-1 flex flex-col items-center md:items-start text-center md:text-left">
              <h4 className="text-lg md:text-xl font-black mb-4 md:mb-5 text-gray-900 uppercase tracking-wide">
                {column.title}
              </h4>
              <nav className="flex flex-col items-center md:items-start gap-2.5 text-[15px]">
                {column.links.map((link: any, idx: number) => (
                  <Link
                    key={link.id ?? `${column.id}-link-${idx}`}
                    href={link.href || "#"}
                    target={link.target || "_self"}
                    className="text-gray-600 hover:text-[#0D32A3] transition-colors duration-200"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          ))}

          {/* Contact Column */}
          <div className="col-span-2 lg:col-span-1 flex flex-col items-center md:items-start text-center md:text-left">
            {resolvedContactTitle && (
              <h4 className="text-lg md:text-xl font-black mb-4 md:mb-5 text-gray-900 uppercase tracking-wide">
                {resolvedContactTitle}
              </h4>
            )}
            {/* w-fit + mx-auto keeps icons aligned in one column while the block stays centred on mobile */}
            <div className="space-y-4 text-[15px] w-fit max-w-full mx-auto md:mx-0 text-left">
              {resolvedContactPhone && (
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#0D32A3] mt-0.5 shrink-0" />
                  <div>
                    <a href={`tel:${resolvedContactPhone.replace(/\s/g, "")}`} className="text-gray-900 hover:text-[#0D32A3] transition font-bold block">
                      {resolvedContactPhone}
                    </a>
                    <span className="text-[#0D32A3] text-xs uppercase font-bold tracking-wider">Available 24/7</span>
                  </div>
                </div>
              )}
              {resolvedContactEmail && (
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#0D32A3] mt-0.5 shrink-0" />
                  <a href={`mailto:${resolvedContactEmail}`} className="text-gray-600 hover:text-[#0D32A3] transition break-all">
                    {resolvedContactEmail}
                  </a>
                </div>
              )}
              {resolvedContactAddress && (
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#0D32A3] mt-0.5 shrink-0" />
                  <p className="text-gray-600 leading-relaxed">
                    {resolvedContactAddress}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-200 pt-6 md:pt-8 flex flex-col md:flex-row items-center justify-between gap-2 md:gap-4 text-sm text-gray-900 text-center md:text-left">
          <p className="font-medium">
            {resolvedCopyright}
          </p>
          <p className="font-medium">
            Developed by{" "}
            <a
              href="https://codewareltd.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0D32A3] font-bold hover:underline"
            >
              CodeWare Limited
            </a>
          </p>
        </div>
      </div>

      {/* Scroll to Top */}
      <button
        onClick={scrollToTop}
        className={cn(
          "fixed bottom-5 right-5 md:bottom-8 md:right-8 cursor-pointer bg-[#0D32A3] text-white p-3 md:p-4 rounded-full shadow-2xl hover:bg-[#0A267A] transition-all duration-300 z-[100]",
          showScrollTop ? "opacity-100 scale-100" : "opacity-0 scale-50 pointer-events-none"
        )}
        aria-label="Scroll to top"
      >
        <ArrowUp className="w-5 h-5 md:w-6 md:h-6 animate-bounce" />
      </button>
    </footer>
  );
}

export default FooterComponent;

