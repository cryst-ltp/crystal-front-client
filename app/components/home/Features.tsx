// app/components/Features.tsx
import { FaCar, FaGasPump, FaTools, FaHandsWash } from "react-icons/fa";

const features = [
    {
        icon: FaCar,
        title: "CONTACTLESS WASHING",
        description:
            "The quality of a car wash is often determined by the equipment.",
    },
    {
        icon: FaGasPump,
        title: "SAFETY MATERIALS",
        description:
            "Car washes often include tire cleaning, ensuring proper attention.",
    },
    {
        icon: FaTools,
        title: "MODERN EQUIPMENT",
        description:
            "High-pressure water jets are effective at removing road grime.",
    },
    {
        icon: FaHandsWash,
        title: "EXTENSIVE CLEANING",
        description:
            "Car wash stations often provide detailing services like waxing.",
    },
];

export default function Features() {
    return (
        <section className="bg-white py-16">
            <div className="max-w-7xl  mx-auto px-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-center">
                    {features.map((item, index) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={index}
                                className="flex flex-col items-center space-y-4"
                            >
                                <div className="text-red-500 text-4xl">
                                    <Icon />
                                </div>

                                <h3 className="text-sm font-bold tracking-wide text-gray-900">
                                    {item.title}
                                </h3>

                                <p className="text-sm text-gray-500 leading-relaxed max-w-xs">
                                    {item.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
