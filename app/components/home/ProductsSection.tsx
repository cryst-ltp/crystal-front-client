'use client';

import Image from 'next/image';
import { ShoppingCart, ArrowRight } from 'lucide-react';

interface Product {
    id: number;
    title: string;
    description: string;
    image: string;
    price: number;
    oldPrice?: number;
    badge?: string;
}

const products: Product[] = [
    {
        id: 1,
        title: 'Tire Car Wheel',
        description:
            'Sed ut perspiciatis unde omnis iste natus error sit voluptatem...',
        image: '/images/shop_01.jpg',
        price: 237.99,
    },
    {
        id: 2,
        title: 'Aqualine Diesel Oil',
        description:
            'Sed ut perspiciatis unde omnis iste natus error sit voluptatem...',
        image: '/images/shop_02.jpg',
        price: 168.39,
        oldPrice: 178.99,
        badge: 'Sale',
    },
    {
        id: 3,
        title: 'Brake Disc Rotor',
        description:
            'Sed ut perspiciatis unde omnis iste natus error sit voluptatem...',
        image: '/images/shop_03.jpg',
        price: 189.99,
    },
    {
        id: 4,
        title: 'Gasoline Canister',
        description:
            'Sed ut perspiciatis unde omnis iste natus error sit voluptatem...',
        image: '/images/shop_04.jpg',
        price: 45.99,
    },
];

export default function ProductsSection() {
    return (
        <section id="products" className="bg-white py-24">
            <div className="max-w-7xl  mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-16">
                    <span className="text-sm font-semibold uppercase tracking-widest text-primary">
                        Online Store
                    </span>
                    <h2 className="text-3xl md:text-4xl font-black tracking-tight mt-3">
                        Popular Products
                    </h2>
                </div>

                {/* Products Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {products.map((product) => (
                        <div
                            key={product.id}
                            className="group rounded-2xl border border-gray-200 p-6 transition hover:shadow-xl"
                        >
                            {/* Image */}
                            <div className="relative mb-6 overflow-hidden rounded-xl bg-gray-50">
                                {product.badge && (
                                    <span className="absolute left-4 top-4 z-10 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase text-white">
                                        {product.badge}
                                    </span>
                                )}
                                <Image
                                    src={product.image}
                                    alt={product.title}
                                    width={360}
                                    height={360}
                                    className="h-full w-full object-cover transition group-hover:scale-105"
                                />
                            </div>

                            {/* Content */}
                            <h3 className="mb-3 text-lg font-black uppercase text-[#111]">
                                {product.title}
                            </h3>

                            <p className="mb-6 line-clamp-2 text-xs text-gray-400">
                                {product.description}
                            </p>

                            {/* Price */}
                            <div className="mb-6">
                                {product.oldPrice && (
                                    <span className="mr-2 text-sm text-gray-300 line-through">
                                        ${product.oldPrice}
                                    </span>
                                )}
                                <span
                                    className={`text-xl font-black ${product.oldPrice ? 'text-primary' : 'text-[#111]'
                                        }`}
                                >
                                    ${product.price}
                                </span>
                            </div>

                            {/* CTA */}
                            <button
                                type="button"
                                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                            >
                                Add to cart
                                <ShoppingCart className="h-4 w-4" />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Footer CTA */}
                <div className="mt-16 text-center">
                    <button
                        type="button"
                        className="mx-auto inline-flex items-center gap-3 rounded-full bg-[#111] px-12 py-5 text-xs font-black uppercase tracking-widest text-white transition hover:bg-black focus:outline-none focus:ring-2 focus:ring-black/40"
                    >
                        More Products
                        <ArrowRight className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </section>
    );
}
