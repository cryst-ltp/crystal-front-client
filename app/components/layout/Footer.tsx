'use client';
import { useGetLayoutQuery } from '@/lib/redux/api/layoutApi';
import { useGetSitesQuery } from '@/lib/redux/api/sitesApi';
import { useGetPublicSettingsQuery } from '@/lib/redux/api/settingsApi';
import { Phone, MapPin, Mail, ArrowUp } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';

interface Location {
    id: number;
    name: string;
    url_prefix: string;
}
const FacebookIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
);

const InstagramIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
);

const TwitterIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
);

const LinkedInIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" />
        <circle cx="4" cy="4" r="2" />
    </svg>
);



// Filter out test/placeholder locations
const EXCLUDED_LOCATION_IDS = [8, 9]; // Kerry (test franchisee) and Test City

export default function Footer() {
    const [showScrollTop, setShowScrollTop] = useState(false);
    const { data: layoutResponse, isLoading: layoutLoading } = useGetLayoutQuery(undefined);
    const { data, isLoading } = useGetSitesQuery(undefined);
    const { data: settingsData, isLoading: settingsLoading } = useGetPublicSettingsQuery(undefined);

    // Resolve global footer data from Layout API
    const layoutData = layoutResponse?.data;
    const globalFooterProps = layoutData?.footer?.content?.[0]?.props || 
                            layoutData?.footer?.props ||
                            layoutData?.footer;

    const resolvedDescription = (globalFooterProps?.description as string) || '';

    const resolvedColumns = (Array.isArray(globalFooterProps?.columns) && (globalFooterProps.columns as unknown[]).length > 0)
        ? globalFooterProps.columns as any[]
        : [];

    const resolvedSocialLinks = (Array.isArray(globalFooterProps?.socialLinks) && (globalFooterProps.socialLinks as unknown[]).length > 0)
        ? globalFooterProps.socialLinks as any[]
        : [];

    const resolvedLogo = (globalFooterProps?.logo as string) || '';
    const resolvedCopyright = (globalFooterProps?.copyright as string) || `© ${new Date().getFullYear()} — All Rights Reserved`;

    const getSocialIcon = (platform: string) => {
        switch (platform.toLowerCase()) {
            case 'facebook': return <FacebookIcon />;
            case 'instagram': return <InstagramIcon />;
            case 'twitter': return <TwitterIcon />;
            case 'linkedin': return <LinkedInIcon />;
            default: return null;
        }
    };

    useEffect(() => {
        const handleScroll = () => setShowScrollTop(window.scrollY > 300);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);


    const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    // Build locations list, excluding test entries
    const locations = (data?.data?.locations as Location[] ?? [])
        .filter((loc) => !EXCLUDED_LOCATION_IDS.includes(loc.id))
        .map((loc) => ({ name: loc.name, url_prefix: loc.url_prefix }));

    return (
        <footer className="bg-light text-gray-200 lg:pt-20 md:pt-16 pt-14 pb-5 relative">
            <div className="max-w-7xl mx-auto px-4">
                {/* Main Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 md:gap-x-10 lg:gap-12 mb-10 md:mb-14 text-center md:text-left">

    {/* About - mobile full width */}
    <div className="col-span-2 lg:col-span-1 flex flex-col items-center md:items-start">
        {layoutLoading ? (
            <div className="w-[220px] max-w-[80%] mx-auto mb-10 bg-primary p-5 rounded-2xl flex items-center justify-center">
                <div className="animate-pulse h-11 w-48 bg-white rounded mx-auto"></div>
            </div>
        ) : (
            <div className="bg-primary p-2 mb-3 rounded-lg w-[220px] max-w-[80%]">
                <Image
                    src={resolvedLogo}
                    alt="Crystal Valet Logo"
                    width={320}
                    height={100}
                    className="w-full h-auto brightness-0 invert"
                />
            </div>
        )}
        <p className="text-gray-600 text-[15px] md:text-[16px] leading-relaxed max-w-md">
            {resolvedDescription}
        </p>
        {/* Social Icons */}
        <div className="flex items-center justify-center md:justify-start gap-3 mt-5">
            {resolvedSocialLinks.map((link: any, index: number) => (
                <a
                    key={index}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.platform}
                    className="w-9 h-9 flex items-center justify-center rounded-full border border-gray-300 text-gray-500 hover:bg-[#0A4DA2] hover:text-white hover:border-primary transition-all duration-200"
                >
                    {getSocialIcon(link.platform)}
                </a>
            ))}
        </div>
    </div>

    {/* Dynamic Columns from API */}
    {resolvedColumns.map((column: any) => (
        <div key={column.id} className="flex flex-col items-center md:items-start">
            <h4 className="text-lg md:text-xl font-black mb-4 md:mb-5 text-gray-900 uppercase tracking-wide">
                {column.title}
            </h4>
            <nav className="flex flex-col items-center md:items-start gap-2.5 text-[15px]">
                {column.links?.map((link: any) => (
                    <Link
                        key={link.id || link.label}
                        href={link.href || '#'}
                        className="text-gray-600 hover:text-primary transition-colors duration-200"
                    >
                        {link.label}
                    </Link>
                ))}
            </nav>
        </div>
    ))}

    {/* Fallback/Fixed Locations Column if only one column exists (legacy support) */}
    {resolvedColumns.length === 1 && (
        <div className="flex flex-col items-center md:items-start">
            <h4 className="text-lg md:text-xl font-black mb-4 md:mb-5 text-gray-900 uppercase tracking-wide">
                Locations
            </h4>
            {isLoading ? (
                <div className="space-y-2 w-full">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="animate-pulse h-4 bg-gray-300 rounded w-3/4 mx-auto md:mx-0" />
                    ))}
                </div>
            ) : (
                <nav className="flex flex-col items-center md:items-start gap-2.5 text-[15px]">
                    {locations.map(({ name, url_prefix }) => (
                        <Link
                            key={url_prefix}
                            href={`/locations/${url_prefix}`}
                            className="text-gray-600 hover:text-primary transition-colors duration-200"
                        >
                                {name}
                        </Link>
                    ))}
                </nav>
            )}
        </div>
    )}

    {/* Contact Info - mobile full width */}
    <div className="col-span-2 lg:col-span-1 flex flex-col items-center md:items-start">
        <h4 className="text-lg md:text-xl font-black mb-4 md:mb-5 text-gray-900 uppercase tracking-wide">
            {(globalFooterProps?.contactTitle as string) || 'Contact Info'}
        </h4>
        <div className="space-y-4 text-[15px] w-fit max-w-full mx-auto md:mx-0 text-left">
            {/* Phone */}
            <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                <div>
                    {settingsLoading ? (
                        <div className="animate-pulse h-4 w-28 bg-gray-300 rounded mb-1" />
                    ) : (
                        settingsData?.data?.settings?.phone && (
                            <a
                                href={`tel:${settingsData.data.settings.phone}`}
                                className="text-gray-700 hover:text-primary transition font-bold block"
                            >
                                {settingsData.data.settings.phone}
                            </a>
                        )
                    )}
                    <span className="text-primary text-xs uppercase font-bold tracking-wider">Available 24/7</span>
                </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                {settingsLoading ? (
                    <div className="animate-pulse h-4 w-36 bg-gray-300 rounded" />
                ) : (
                    settingsData?.data?.settings?.support_email && (
                        <a
                            href={`mailto:${settingsData.data.settings.support_email}`}
                            className="text-gray-700 hover:text-primary transition break-all"
                        >
                            {settingsData.data.settings.support_email}
                        </a>
                    )
                )}
            </div>

            {/* Address */}
            {settingsData?.data?.settings?.address && (
                <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                    {settingsLoading ? (
                        <div className="animate-pulse h-4 w-36 bg-gray-300 rounded" />
                    ) : (
                        <p className="text-gray-600 leading-relaxed text-left">
                            {settingsData.data.settings.address}
                        </p>
                    )}
                </div>
            )}
        </div>
    </div>

</div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-200 pt-5 md:pt-6 flex flex-col md:flex-row items-center justify-between gap-2 md:gap-4 text-sm text-gray-900 text-center md:text-left">
                    <p>
                        {resolvedCopyright}
                    </p>
                    <p>
                        Developed by{' '}
                        <a
                            href="https://codewareltd.com"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary font-bold hover:underline"
                        >
                            CodeWare Limited
                        </a>
                    </p>
                </div>
            </div>

            {/* Scroll to Top */}
            <button
                onClick={scrollToTop}
                className={`fixed bottom-5 right-5 md:bottom-8 md:right-8 cursor-pointer bg-primary text-white p-3 md:p-4 rounded-full shadow-lg hover:bg-opacity-90 transition-all duration-300 z-50 ${showScrollTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-16 pointer-events-none'
                    }`}
                aria-label="Scroll to top"
            >
                <ArrowUp className="w-5 h-5 md:w-6 md:h-6 animate-bounce" />
            </button>
        </footer>
    );
}