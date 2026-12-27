/**
 * Curated icon set + visual icon picker field for blocks (Card, etc.).
 */

"use client";

import { useMemo, useState } from "react";
import type { CustomField } from "@measured/puck";
import { FieldLabel } from "@measured/puck";
import type { LucideIcon } from "lucide-react";
import {
  Award,
  BadgeCheck,
  Brush,
  Building2,
  Calendar,
  CalendarCheck,
  Camera,
  Car,
  CarFront,
  CircleCheck,
  Clock,
  CreditCard,
  Crown,
  Droplet,
  Droplets,
  Gauge,
  Gift,
  Globe,
  HandHeart,
  Headphones,
  Heart,
  House,
  Info,
  Leaf,
  Lightbulb,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Percent,
  Phone,
  Recycle,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  Shirt,
  Smile,
  Snowflake,
  Sparkles,
  SprayCan,
  Star,
  Sun,
  Tag,
  ThumbsUp,
  Timer,
  Trophy,
  Truck,
  Users,
  Waves,
  Wind,
  Wrench,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";

export const ICONS: Record<string, LucideIcon> = {
  Car,
  CarFront,
  Droplets,
  Droplet,
  Sparkles,
  SprayCan,
  Brush,
  Waves,
  Wind,
  ShieldCheck,
  BadgeCheck,
  CircleCheck,
  Award,
  Trophy,
  Crown,
  Star,
  ThumbsUp,
  Heart,
  HandHeart,
  Smile,
  Clock,
  Timer,
  Calendar,
  CalendarCheck,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Headphones,
  CreditCard,
  Tag,
  Percent,
  Gift,
  Leaf,
  Recycle,
  Sun,
  Snowflake,
  Zap,
  Gauge,
  Wrench,
  Settings,
  Truck,
  Package,
  Shirt,
  Users,
  House,
  Building2,
  Globe,
  Camera,
  Lightbulb,
  Rocket,
  Info,
};

export function DynamicIcon({ name, size = 24, className, color }: { name?: string; size?: number; className?: string; color?: string }) {
  const Icon = (name && ICONS[name]) || Sparkles;
  return <Icon size={size} className={className} color={color} />;
}

function IconPicker({ value, onChange, readOnly }: { value?: string; onChange: (v: string) => void; readOnly?: boolean }) {
  const [q, setQ] = useState("");
  const names = useMemo(() => {
    const t = q.trim().toLowerCase();
    return Object.keys(ICONS).filter((n) => !t || n.toLowerCase().includes(t));
  }, [q]);

  return (
    <div className="cv-icon-picker">
      <div className="cv-search" style={{ marginBottom: 8 }}>
        <Search size={13} className="cv-search-icon" />
        <input
          className="cv-search-input"
          style={{ height: 34 }}
          placeholder="Search icons…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <div className="cv-icon-grid">
        {names.map((n) => {
          const Icon = ICONS[n];
          return (
            <button
              key={n}
              type="button"
              title={n}
              disabled={readOnly}
              className={cn("cv-icon-cell", value === n && "cv-icon-cell--active")}
              onClick={() => onChange(n)}
            >
              <Icon size={18} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function iconField(label = "Icon"): CustomField<any> {
  return {
    type: "custom",
    label,
    render: ({ value, onChange, readOnly, field }) => (
      <FieldLabel label={field.label ?? label} readOnly={readOnly} el="div">
        <IconPicker value={value} onChange={onChange} readOnly={readOnly} />
      </FieldLabel>
    ),
  };
}
