'use client';

import { PlayCircle, Calendar, ChevronDown } from 'lucide-react';

export default function HeroVideo() {
    return (
        <section
            id="home"
            className="relative w-full overflow-hidden 
                       min-h-[70vh] md:min-h-[80vh] lg:min-h-[85vh]"
        >
            {/* Background Video */}
            <video
                className="absolute inset-0 w-full h-full object-cover"
                src="/images/hero-section-video.MP4"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
            />

            {/* Overlay */}
            <div className="absolute inset-0 bg-black/40 z-10" />

            {/* Content */}
            <div className="relative z-20 h-full flex items-center justify-center text-center">
                <div
                    className="
    max-w-5xl mx-auto px-4
    mt-12 lg:mt-[200px]
    text-white
    animate-heroSlide
  "
                >

                    {/* <span className="uppercase tracking-[0.3em] text-blue-500 font-semibold text-sm">
                        Premium Car Care
                    </span> */}

                    <h1
                        className="
    text-2xl md:text-7xl lg:text-7xl
    font-extrabold uppercase
    mt-6 mb-6
    leading-tight
    
  "
                    >
                        Crystal Valet
                        Car Wash
                    </h1>


                    <p
                        className="
                max-w-2xl mx-auto
                text-lg md:text-xl
                mb-12
                text-gray-100
                drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]
            "
                    >
                        High-performance valet and detailing services powered by
                        modern equipment, eco-friendly processes, and precision execution.
                    </p>

                    <div className="flex flex-wrap justify-center gap-4">
                        <a
                            href="#booking"
                            className="
                    flex items-center gap-2
                    px-10 py-4 rounded-full
                    bg-white text-black
                    hover:bg-gray-200
                    uppercase text-xs font-extrabold tracking-widest
                    transition-all duration-300
                "
                        >
                            <Calendar size={18} />
                            Book Now
                        </a>
                    </div>
                </div>
            </div>


            {/* Scroll Indicator */}
            {/* <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30">
                <a
                    href="#booking"
                    className="w-12 h-12 rounded-full bg-white flex items-center justify-center animate-bounce"
                >
                    <ChevronDown className="text-gray-700" />
                </a>
            </div> */}
        </section>
    );
}
