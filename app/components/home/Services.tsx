'use client';

import {
    Car,
    SprayCan,
    ShieldCheck,
    Sparkles,
    ArrowRightCircle,
} from 'lucide-react';


const features = [
    {
        icon: Sparkles, // best fit for touchless / premium wash
        title: 'Contactless Washing',
        description: 'The quality of a car wash is often determined by the equipment.',
    },
    {
        icon: ShieldCheck, // safety & protection
        title: 'Safety Materials',
        description:
            'Car washes often include tire cleaning, ensuring proper attention.',
    },
    {
        icon: SprayCan, // equipment & pressure wash
        title: 'Modern Equipment',
        description:
            'High-pressure water jets are effective at removing road grime.',
    },
    {
        icon: Car, // full vehicle care
        title: 'Extensive Cleaning',
        description:
            'Car wash stations often provide detailing services like waxing.',
    },
];


export default function Services() {
    return (
        <section id="services" className="pt-10 pb-16">
            <div className="max-w-7xl  mx-auto px-4">

                {/* Intro Section */}
                <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8">

                    {/* Content Section – Smaller */}
                    <div className="lg:col-span-5">
                        <div className="flex items-center mb-5">
                            <span className="h-[1px] w-10 bg-primary mr-4"></span>
                            <span className="text-primary font-bold tracking-[0.3em] uppercase text-[13px]">
                                Modern Equipment
                            </span>
                        </div>

                        <h2 className="text-[38px] leading-tight font-black text-[#111] mb-6">
                            Professional car washing & detailing
                        </h2>

                        <p className="text-gray-800 leading-relaxed mb-8">
                            Professional car washing & detailing built for speed, quality, and convenience. Our automated systems use premium-grade equipment to deliver a flawless clean inside and out. From exterior wash to interior detailing, we ensure consistent, high-standard results. Enjoy seasonal offers and value-driven packages for smarter vehicle care.
                        </p>

                        <p className="text-[16px] font-black text-[#111] mb-8">
                            Call for booking:
                            <span className="text-primary ml-2 text-[18px]">0818 855 855</span>
                        </p>

                        {/* <button className="bg-primary text-white rounded-full px-10 py-4 font-bold uppercase text-[11px] tracking-widest flex items-center gap-3 hover:bg-red-700 transition">
                            Read More <ArrowRightCircle size={18} />
                        </button> */}
                    </div>

                    {/* Image Section – Larger */}
                    <div className="lg:col-span-7">
                        <img
                            src="/images/services-image.png"
                            alt="Car Washing Machine"
                            className="w-full h:lg-[520px] h-[300px] object-cover"
                        />
                    </div>

                </div>


                {/* Feature Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
                    {features.map((feature, i) => (
                        <div
                            key={i}
                            className={`
                text-center px-8 py-10
                ${i !== features.length - 1 ? 'lg:border-r border-[#ddd]' : ''}
              `}
                        >
                            {/* Icon */}
                            <div className="mb-6 flex justify-center">
                                <feature.icon
                                    size={64}
                                    strokeWidth={1.2}
                                    className="text-primary"
                                />
                            </div>

                            {/* Title */}
                            <h3 className="text-[18px] font-black mb-3 tracking-tight uppercase">
                                {feature.title}
                            </h3>

                            {/* Description */}
                            <p className="text-gray-500 text-[14px] leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}
