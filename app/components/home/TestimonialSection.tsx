"use client";
import Image from "next/image";
import { Quote, ChevronLeft, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";

interface Testimonial {
    name: string;
    role: string;
    message: string;
    image: string;
}

const testimonials: Testimonial[] = [
    {
        name: "Patric Stone",
        role: "Freelancer",
        message: "Morbi viverra volutpat ex, id pellentesque felis volutpat eu. Duis et tellus imperdiet, lacinia risus id, tincidunt ipsum. Integer euismod elit vel nibh commodo, at consequat nisl rhoncus. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae. Proin vitae eros a quam malesuada tincidunt. Curabitur feugiat, elit at cursus facilisis, lacus magna luctus leo, at convallis nisi neque sed nulla. Vivamus sed eros sed lorem fermentum dictum. Donec non purus non justo placerat imperdiet.",
        image: "/images/client-01.jpg",
    },
    {
        name: "Jessica Alba",
        role: "Designer",
        message: "Morbi viverra volutpat ex, id pellentesque felis volutpat eu. Duis et tellus imperdiet, lacinia risus id, tincidunt ipsum. Integer euismod elit vel nibh commodo, at consequat nisl rhoncus. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae. Proin vitae eros a quam malesuada tincidunt. Curabitur feugiat, elit at cursus facilisis, lacus magna luctus leo, at convallis nisi neque sed nulla. Vivamus sed eros sed lorem fermentum dictum. Donec non purus non justo placerat imperdiet.",
        image: "/images/client-02.jpg",
    },
    {
        name: "Michael Doe",
        role: "Entrepreneur",
        message: "Morbi viverra volutpat ex, id pellentesque felis volutpat eu. Duis et tellus imperdiet, lacinia risus id, tincidunt ipsum. Integer euismod elit vel nibh commodo, at consequat nisl rhoncus. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae. Proin vitae eros a quam malesuada tincidunt. Curabitur feugiat, elit at cursus facilisis, lacus magna luctus leo, at convallis nisi neque sed nulla. Vivamus sed eros sed lorem fermentum dictum. Donec non purus non justo placerat imperdiet.",
        image: "/images/client-03.jpg",
    },
];

export default function TestimonialSection() {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        const interval = setInterval(() => {
            handleNext();
        }, 6000);
        return () => clearInterval(interval);
    }, []);

    const handleNext = () => {
        setIsAnimating(true);
        setTimeout(() => {
            setCurrentIndex((prev) => (prev + 1) % testimonials.length);
            setIsAnimating(false);
        }, 400);
    };

    const handlePrev = () => {
        setIsAnimating(true);
        setTimeout(() => {
            setCurrentIndex(
                (prev) => (prev - 1 + testimonials.length) % testimonials.length
            );
            setIsAnimating(false);
        }, 400);
    };

    const testimonial = testimonials[currentIndex];

    return (
        <section className="relative bg-black text-white lg:py-24 md:py-20 py-16 overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0">
                <Image
                    src="/images/serv_05.jpg"
                    alt="Background"
                    fill
                    className="object-cover"
                />
                <div className="absolute inset-0 bg-black/80" />
            </div>

            {/* Content */}
            <div className="relative max-w-4xl mx-auto px-4 text-center">
                <span className="text-sm font-semibold uppercase tracking-widest text-primary">
                    Testimonials
                </span>
                <h2 className="text-3xl md:text-4xl font-black mt-3 mb-12">
                    What our clients say
                </h2>

                {/* Quote Icons */}
                <Quote className="absolute left-0 top-28 w-10 h-10 text-white/20 rotate-180 hidden md:block" />
                <Quote className="absolute right-0 top-28 w-10 h-10 text-white/20 hidden md:block" />

                {/* Animated Text */}
                <div
                    className={`transition-all duration-400 ease-in-out transform ${isAnimating
                        ? "opacity-0 translate-y-4"
                        : "opacity-100 translate-y-0"
                        }`}
                >
                    <p className="text-sm md:text-base leading-relaxed mb-12 max-w-3xl mx-auto">
                        “{testimonial.message}”
                    </p>

                    {/* Client */}
                    <div className="flex flex-col items-center">
                        <div className="relative w-20 h-20 rounded-full overflow-hidden mb-4 border-2 border-blue-600">
                            <Image
                                src={testimonial.image}
                                alt={testimonial.name}
                                fill
                                className="object-cover"
                            />
                        </div>
                        <h5 className="text-primary font-black uppercase tracking-widest text-sm">
                            {testimonial.name}
                        </h5>
                        <span className="text-xs text-gray-300 font-bold uppercase tracking-widest">
                            {testimonial.role}
                        </span>
                    </div>
                </div>

                {/* Navigation */}
                <div className="absolute inset-x-0 top-1/2 flex justify-between px-4 -translate-y-1/2">
                    <button
                        onClick={handlePrev}
                        className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition"
                    >
                        <ChevronLeft className="w-5 h-5 text-black" />
                    </button>
                    <button
                        onClick={handleNext}
                        className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center hover:bg-white transition"
                    >
                        <ChevronRight className="w-5 h-5 text-black" />
                    </button>
                </div>
            </div>
        </section>
    );
}
