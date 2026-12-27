'use client';

import { useState } from "react";
import Image from "next/image";
import { FaCheck, FaClock, FaArrowAltCircleRight } from "react-icons/fa";
import Link from "next/link";
// import { Link } from "lucide-react";

const images = [
    "/images/serv_03.jpg",
    "/images/serv_01.jpg",
    "/images/serv_02.jpg",
    "/images/serv_04.jpg",
];

export default function PremiumServices() {
    const [currentSlide, setCurrentSlide] = useState(0);

    const handleDotClick = (index: number) => setCurrentSlide(index);

    return (
        <section className="lg:py-24 md:py-20 py-16 bg-[#0b0b0b] text-white">
            <div className="max-w-7xl  mx-auto px-4">
                {/* Section Header */}
                <div className="text-center mb-16">
                    <span className="text-blue-500 text-[14px] tracking-[0.3em] font-bold uppercase block mb-3">
                        What We Do
                    </span>
                    <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-4">
                        Premium Washing Services
                    </h2>
                    <p className="text-gray-400 text-[15px] max-w-xl mx-auto leading-relaxed">
                        Car washes using natural cleaners help maintain your vehicle's finish
                        while being environmentally responsible.
                    </p>
                </div>

                {/* Content */}
                <div className="flex flex-col lg:flex-row max-w-7xl  mx-auto rounded-xl overflow-hidden shadow-xl">
                    {/* Image Slider */}
                    <div className="relative lg:w-1/2 h-[320px] lg:h-auto">
                        <Image
                            src={images[currentSlide]}
                            alt={`Exterior Washing ${currentSlide + 1}`}
                            fill
                            className="object-cover"
                            priority
                        />

                        {/* Slide Counter */}
                        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-black/60 px-4 py-2 rounded-full text-xs font-bold">
                            {currentSlide + 1} / {images.length}
                        </div>

                        {/* Circle Navigation */}
                        <div className="absolute bottom-5 right-5 flex gap-2">
                            {images.map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleDotClick(idx)}
                                    className={`w-3 h-3 rounded-full transition-all ${currentSlide === idx ? "bg-primary" : "bg-white/50"
                                        }`}
                                ></button>
                            ))}
                        </div>
                    </div>

                    {/* Content Card */}
                    <div className="lg:w-1/2 bg-white text-[#111] p-8 md:p-12 flex flex-col justify-between">
                        <div>
                            <h3 className="text-2xl font-black uppercase tracking-tight mb-3">
                                Exterior Washing
                            </h3>


                            <p className="text-gray-500 text-[15px] leading-relaxed mb-8">
                                Automatic car washes combine convenience and efficiency, offering
                                quick cleaning solutions for busy drivers.
                            </p>

                            <ul className="space-y-3 mb-10">
                                {[
                                    "Seats washing",
                                    "Vacuum cleaning",
                                    "Interior wet cleaning",
                                    "Window wiping",
                                ].map((item, index) => (
                                    <li
                                        key={index}
                                        className="flex items-center gap-3 text-[14px] font-medium"
                                    >
                                        <FaCheck className="text-blue-500" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>


                        <Link className="bg-primary hover:bg-primary transition-all text-white rounded-full px-10 py-4 font-bold uppercase text-[12px] tracking-widest flex items-center justify-center gap-3 w-full sm:w-fit" href="/booking">  Get Plan <FaArrowAltCircleRight className="text-lg" /></Link>


                    </div>
                </div>
            </div>
        </section>
    );
}
