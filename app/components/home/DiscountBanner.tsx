import { ArrowRight } from 'lucide-react';

export default function DiscountBanner() {
    return (
        <section className="relative bg-primary py-20 overflow-hidden">

            <div className="relative z-10 max-w-7xl  mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-8">
                {/* Text */}
                <div className="text-white text-center md:text-left">
                    <h2 className="text-2xl md:text-3xl xl:text-[36px] font-black uppercase leading-tight mb-2">
                        Hurry to join the{' '}
                        <span className="underline decoration-2 underline-offset-8">
                            discount
                        </span>
                    </h2>
                    <h2 className="text-2xl md:text-3xl xl:text-[36px] font-black uppercase">
                        program
                    </h2>
                </div>

                {/* CTA */}
                <button
                    type="button"
                    className="inline-flex items-center gap-3 rounded-full bg-[#111] px-10 py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-black focus:outline-none focus:ring-2 focus:ring-white/40"
                >
                    Join Now
                    <ArrowRight className="h-4 w-4" />
                </button>
            </div>
        </section>
    );
}
