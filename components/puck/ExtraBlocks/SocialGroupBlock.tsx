/**
 * Social Group Block — a row of social / contact icons with brand colors.
 */

"use client";

import type { ComponentConfig } from "@measured/puck";
import type { IconType } from "react-icons";
import {
  FaEnvelope,
  FaFacebookF,
  FaGlobe,
  FaGoogle,
  FaInstagram,
  FaLinkedinIn,
  FaPhone,
  FaPinterestP,
  FaSnapchat,
  FaTelegram,
  FaThreads,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import {
  alignField,
  colorField,
  numberField,
  segmentedField,
  selectField,
  toggleField,
} from "@/components/puck/editor/fields";

type Platform =
  | "facebook"
  | "instagram"
  | "x"
  | "tiktok"
  | "youtube"
  | "linkedin"
  | "whatsapp"
  | "pinterest"
  | "threads"
  | "snapchat"
  | "telegram"
  | "google"
  | "email"
  | "phone"
  | "website";

const PLATFORMS: Record<Platform, { label: string; icon: IconType; color: string }> = {
  facebook: { label: "Facebook", icon: FaFacebookF, color: "#1877F2" },
  instagram: { label: "Instagram", icon: FaInstagram, color: "#E4405F" },
  x: { label: "X (Twitter)", icon: FaXTwitter, color: "#000000" },
  tiktok: { label: "TikTok", icon: FaTiktok, color: "#010101" },
  youtube: { label: "YouTube", icon: FaYoutube, color: "#FF0000" },
  linkedin: { label: "LinkedIn", icon: FaLinkedinIn, color: "#0A66C2" },
  whatsapp: { label: "WhatsApp", icon: FaWhatsapp, color: "#25D366" },
  pinterest: { label: "Pinterest", icon: FaPinterestP, color: "#BD081C" },
  threads: { label: "Threads", icon: FaThreads, color: "#000000" },
  snapchat: { label: "Snapchat", icon: FaSnapchat, color: "#FFFC00" },
  telegram: { label: "Telegram", icon: FaTelegram, color: "#26A5E4" },
  google: { label: "Google reviews", icon: FaGoogle, color: "#4285F4" },
  email: { label: "Email", icon: FaEnvelope, color: "#0D32A3" },
  phone: { label: "Phone", icon: FaPhone, color: "#16A34A" },
  website: { label: "Website", icon: FaGlobe, color: "#334155" },
};

type SocialItem = { platform: Platform; url: string; label?: string };

export type SocialGroupProps = {
  title?: string;
  items: SocialItem[];
  style?: "filled" | "outline" | "soft" | "plain";
  shape?: "circle" | "rounded" | "square";
  colorMode?: "brand" | "custom";
  iconColor?: string;
  backgroundColor?: string;
  size?: number;
  gap?: number;
  alignment?: "left" | "center" | "right";
  showLabels?: boolean;
  openInNewTab?: boolean;
  titleColor?: string;
};

const hrefFor = (it: SocialItem) => {
  const u = (it.url || "").trim();
  if (!u) return "#";
  if (it.platform === "email" && !u.startsWith("mailto:")) return `mailto:${u}`;
  if (it.platform === "phone" && !u.startsWith("tel:")) return `tel:${u.replace(/\s+/g, "")}`;
  if (it.platform === "whatsapp" && /^\+?\d[\d\s]+$/.test(u)) return `https://wa.me/${u.replace(/\D/g, "")}`;
  return u;
};

function SocialGroupView(p: SocialGroupProps) {
  const {
    title,
    items = [],
    style = "filled",
    shape = "circle",
    colorMode = "brand",
    iconColor = "#FFFFFF",
    backgroundColor = "#0D32A3",
    size = 40,
    gap = 10,
    alignment = "center",
    showLabels = false,
    openInNewTab = true,
    titleColor = "#0F172A",
  } = p;

  const justify = alignment === "center" ? "center" : alignment === "right" ? "flex-end" : "flex-start";
  const radius = shape === "circle" ? 9999 : shape === "rounded" ? Math.round(size * 0.28) : 4;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-4" style={{ textAlign: alignment }}>
      {title && (
        <p className="mb-3 text-sm font-semibold uppercase tracking-wider" style={{ color: titleColor }}>
          {title}
        </p>
      )}
      <ul className="m-0 flex list-none flex-wrap p-0" style={{ gap, justifyContent: justify }}>
        {items.map((it, i) => {
          const meta = PLATFORMS[it.platform] ?? PLATFORMS.website;
          const Icon = meta.icon;
          const brand = colorMode === "brand" ? meta.color : backgroundColor;
          const fg = colorMode === "brand" ? (it.platform === "snapchat" ? "#111111" : "#FFFFFF") : iconColor;
          const label = it.label || meta.label;
          const external = openInNewTab && !["email", "phone"].includes(it.platform);

          const box =
            style === "filled"
              ? { background: brand, color: fg, border: `1.5px solid ${brand}` }
              : style === "outline"
                ? { background: "transparent", color: brand, border: `1.5px solid ${brand}` }
                : style === "soft"
                  ? { background: `${brand}1A`, color: brand, border: "1.5px solid transparent" }
                  : { background: "transparent", color: brand, border: "1.5px solid transparent" };

          return (
            <li key={i}>
              <a
                href={hrefFor(it)}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                aria-label={label}
                title={label}
                className="inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
                style={{
                  ...box,
                  borderRadius: radius,
                  height: size,
                  minWidth: size,
                  padding: showLabels ? `0 ${Math.round(size * 0.4)}px` : 0,
                  fontSize: Math.max(12, Math.round(size * 0.34)),
                }}
                onMouseEnter={(e) => {
                  if (style !== "outline") return;
                  e.currentTarget.style.background = brand;
                  e.currentTarget.style.color = fg;
                }}
                onMouseLeave={(e) => {
                  if (style !== "outline") return;
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = brand;
                }}
              >
                <Icon size={Math.round(size * 0.45)} />
                {showLabels && <span>{label}</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const platformOptions = (Object.keys(PLATFORMS) as Platform[]).map((k) => ({ label: PLATFORMS[k].label, value: k }));

export const SocialGroupBlockConfig: ComponentConfig<SocialGroupProps> = {
  label: "Social Group",
  fields: {
    title: { type: "text", label: "Title (optional)", placeholder: "Follow us" },
    items: {
      type: "array",
      label: "Links",
      arrayFields: {
        platform: selectField("Platform", platformOptions),
        url: { type: "text", label: "URL / email / phone number" },
        label: { type: "text", label: "Label (optional)" },
      },
      defaultItemProps: { platform: "instagram", url: "", label: "" },
      getItemSummary: (it) => PLATFORMS[it?.platform as Platform]?.label ?? "Link",
    },
    style: segmentedField("Style", [
      { label: "Filled", value: "filled" },
      { label: "Outline", value: "outline" },
      { label: "Soft", value: "soft" },
      { label: "Icon only", value: "plain" },
    ]),
    shape: segmentedField("Shape", [
      { label: "Circle", value: "circle" },
      { label: "Rounded", value: "rounded" },
      { label: "Square", value: "square" },
    ]),
    colorMode: segmentedField("Colors", [
      { label: "Brand colors", value: "brand" },
      { label: "Custom", value: "custom" },
    ]),
    backgroundColor: colorField("Icon background"),
    iconColor: colorField("Icon color"),
    size: numberField("Size", { min: 24, max: 72, unit: "px", presets: [32, 40, 48, 56] }),
    gap: numberField("Spacing", { min: 0, max: 40, unit: "px", presets: [6, 10, 14, 20] }),
    alignment: alignField("Alignment"),
    showLabels: toggleField("Show names next to icons"),
    openInNewTab: toggleField("Open links in a new tab"),
    titleColor: colorField("Title color"),
  },
  defaultProps: {
    title: "",
    items: [
      { platform: "facebook", url: "https://facebook.com/", label: "" },
      { platform: "instagram", url: "https://instagram.com/", label: "" },
      { platform: "tiktok", url: "https://tiktok.com/", label: "" },
      { platform: "whatsapp", url: "", label: "" },
    ],
    style: "filled",
    shape: "circle",
    colorMode: "brand",
    backgroundColor: "#0D32A3",
    iconColor: "#FFFFFF",
    size: 40,
    gap: 10,
    alignment: "center",
    showLabels: false,
    openInNewTab: true,
    titleColor: "#0F172A",
  },
  resolveFields: (data, { fields }) => {
    if (data.props.colorMode === "custom") return fields;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { backgroundColor, iconColor, ...rest } = fields;
    return rest as typeof fields;
  },
  render: (props) => <SocialGroupView {...props} />,
};
