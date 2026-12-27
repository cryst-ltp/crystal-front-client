import PricingSection from '@/app/components/home/Pricing';
import { LinkIcon } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

interface PageProps {
    params: Promise<{
        slug: string;
    }>;
}

export default async function PageHero({ params }: PageProps) {
    const resolvedParams = await params;
    const { slug } = resolvedParams;

    console.log("oi", slug);

    // Format slug for display (converts "my-service" to "My Service")
    const formatSlug = (slug: string) => {
        return slug
            .split('-')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    return (
        <div>
            {/* Hero Section */}
            <div className="relative text-white">
                {/* Background Image with Overlay */}
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundColor: "black" }}
                >
                    <div className="absolute inset-0 bg-gradient-to-b from-black via-black/60 to-blue-700/80"></div>

                </div>

                {/* Content */}
                <div className="relative max-w-7xl mx-auto px-4 py-32 sm:py-32 lg:py-32">
                    <div className="text-center">
                        <nav className="text-sm mb-4 opacity-90">
                            <Link href="/" className="hover:underline cursor-pointer">
                                Home
                            </Link>
                            <span className="mx-2">/</span>
                            <span>Services</span>
                        </nav>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4">
                            {formatSlug(slug)}
                        </h1>
                        <p className="text-lg sm:text-xl opacity-90 max-w-2xl mx-auto">
                            Development in progress. Please check back later.
                        </p>
                    </div>
                </div>
            </div>

        </div>
    )
}