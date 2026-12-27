// ── Site & Product Types ──────────────────────────────────────────────────

interface SiteInfo {
    id: number;
    name: string;
    slug: string;
    address: string;
    contact_phone: string;
    contact_email: string;
    navigation_title: string;
    is_dublin: number;
    map_x: string;
    map_y: string;
    map_url?: string;
    schedule: ApiSchedule;
    closed_dates: string[];
    time_slots: string[];
    stripe_public_key?: string;
    voucher_stripe_public_key?: string;
}
interface ScheduleDay {
    from: string | null;
    to: string | null;
}
interface ApiSchedule {
    monday?: ScheduleDay;
    tuesday?: ScheduleDay;
    wednesday?: ScheduleDay;
    thursday?: ScheduleDay;
    friday?: ScheduleDay;
    saturday?: ScheduleDay;
    sunday?: ScheduleDay;
}
export interface SiteProductSite {
    id: number;
    name: string;
    stripe_public_key: string;
    voucher_stripe_public_key: string;
}

export interface SiteProductDetail {
    id: number;
    name: string;
    image: string;
    description: string;
    features: string;
    category: string;
}

export interface SiteProduct {
    id: number;
    site_id: number;
    site_product_id: number;
    name: string;
    type: string;
    price: number;
    discount: number;
    discount_price: number;
    applied_discount: string | null;
    duration: number;
    image: string;
    video: string | null;
    site: SiteProductSite;
    product: SiteProductDetail;
}

export interface SiteByDateResponse {
    data?: {
        data?: {
            site?: SiteInfo;
            site_products?: SiteProduct[];
        };
    };
}