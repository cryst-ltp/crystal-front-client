'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface Brand {
    image: string;
}

const brands: Brand[] = [
    { image: '/images/brands/audi.png' },
    { image: '/images/brands/garda.png' },
    { image: '/images/brands/hyundai.png' },
    { image: '/images/brands/joeduffy.png' },
    { image: '/images/brands/western.png' },
];

// clone for seamless loop
const loopBrands = [...brands, ...brands, ...brands];

export default function BrandsSection() {
    const sliderRef = useRef<HTMLDivElement>(null);
    const [index, setIndex] = useState(brands.length);
    const [transition, setTransition] = useState(true);

    const slideWidth = 200; // px per brand

    // Auto slide
    useEffect(() => {
        const interval = setInterval(() => {
            moveNext();
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    // Handle transform
    useEffect(() => {
        if (!sliderRef.current) return;

        sliderRef.current.style.transition = transition
            ? 'transform 0.6s ease-in-out'
            : 'none';

        sliderRef.current.style.transform = `translateX(-${index * slideWidth
            }px)`;
    }, [index, transition]);

    // Reset position (no jump)
    useEffect(() => {
        if (index === loopBrands.length - brands.length) {
            setTimeout(() => {
                setTransition(false);
                setIndex(brands.length);
            }, 600);
        }

        if (index === 0) {
            setTimeout(() => {
                setTransition(false);
                setIndex(brands.length);
            }, 600);
        }
    }, [index]);

    const moveNext = () => {
        setTransition(true);
        setIndex((prev) => prev + 1);
    };

    const movePrev = () => {
        setTransition(true);
        setIndex((prev) => prev - 1);
    };

    return (
        <section className="border-y border-gray-200 py-16 overflow-hidden">
            <div className="max-w-7xl  mx-auto px-4 relative">

                {/* Slider */}
                <div className="overflow-hidden">
                    <div
                        ref={sliderRef}
                        className="flex items-center"
                        style={{ width: loopBrands.length * slideWidth }}
                    >
                        {loopBrands.map((brand, i) => (
                            <div
                                key={i}
                                className="w-[200px] flex justify-center items-center"
                            >
                                <img
                                    src={brand.image}
                                    alt={`Brand ${i + 1}`}
                                    className="max-w-full h-auto  transition"
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Navigation */}
                <button
                    onClick={movePrev}
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow flex items-center justify-center hover:bg-gray-100 transition"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>

                <button
                    onClick={moveNext}
                    className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white shadow flex items-center justify-center hover:bg-gray-100 transition"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>

            </div>
        </section>
    );
}
