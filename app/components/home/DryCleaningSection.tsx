'use client';

import { ArrowLeftRight, Leaf, Heart, SprayCan } from 'lucide-react';
import { useRef, useState } from 'react';

export default function DryCleaningSection() {
    const containerRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState(50);

    const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percent = Math.min(Math.max((x / rect.width) * 100, 0), 100);

        setPosition(percent);
    };

    return (
        <section className="bg-[#111] text-white py-24 overflow-hidden">
            <div className="max-w-7xl  mx-auto px-4">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                    {/* Left Content */}
                    <div className="lg:w-4/12">
                        <div className="flex items-center mb-6">
                            <span className="h-px w-10 bg-primary mr-4" />
                            <span className="text-primary font-bold tracking-[0.3em] text-xs uppercase">
                                Dry Cleaning
                            </span>
                        </div>

                        <h2 className="text-3xl md:text-4xl xl:text-[44px] font-black uppercase leading-tight mb-8">
                            Dry cleaning any dirt inside the car and trunk
                        </h2>
                    </div>

                    {/* Comparison Slider */}
                    <div className="lg:w-5/12 w-full">
                        <div
                            ref={containerRef}
                            onMouseMove={handleMove}
                            className="relative w-full h-[260px] md:h-[320px] rounded-xl overflow-hidden cursor-ew-resize select-none"
                        >
                            {/* After */}
                            <img
                                src="/images/after_01.jpg"
                                alt="After Cleaning"
                                className="absolute inset-0 w-full h-full object-cover"
                            />

                            {/* Before */}
                            <div
                                className="absolute inset-0 overflow-hidden"
                                style={{ width: `${position}%` }}
                            >
                                <img
                                    src="/images/before_01.jpg"
                                    alt="Before Cleaning"
                                    className="absolute inset-0 w-full h-full object-cover"
                                />
                            </div>

                            {/* Handle */}
                            <div
                                className="absolute top-0 bottom-0 w-[2px] bg-white"
                                style={{ left: `${position}%` }}
                            >
                                <span className="absolute top-1/2 -translate-y-1/2 -left-5 bg-primary text-white p-2 rounded-full">
                                    <ArrowLeftRight className="w-4 h-4" />
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Features */}
                    <div className="lg:w-3/12 space-y-12">
                        <Feature
                            icon={<Leaf />}
                            title="Natural Cleaners"
                            text="Eco-friendly products protect your car and the environment."
                        />
                        <Feature
                            icon={<Heart />}
                            title="Heightened Care"
                            text="Detail-focused service ensures a premium clean."
                        />
                        <Feature
                            icon={<SprayCan />}
                            title="Aromatization"
                            text="Long-lasting fragrance for interior freshness."
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}

function Feature({
    icon,
    title,
    text,
}: {
    icon: React.ReactNode;
    title: string;
    text: string;
}) {
    return (
        <div className="flex items-start gap-5">
            <span className="text-primary">{icon}</span>
            <div>
                <h3 className="font-black uppercase text-sm mb-2">{title}</h3>
                <p className="text-gray-400 text-xs leading-relaxed">{text}</p>
            </div>
        </div>
    );
}