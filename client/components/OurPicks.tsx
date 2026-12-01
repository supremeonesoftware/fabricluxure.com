"use client";
import { useRouter } from "next/navigation";
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShoppingCart, Heart, ArrowRight } from 'lucide-react';
import Image from 'next/image'
import { useWishlist } from '../context/wishlistContext'
import { useCart } from '../context/cartContext'
import QuickAddModal from './QuickAddModal';
import SectionHeading from './home/SectionHeading';

interface Product {
    pro_id: number;
    cat_id: number;
    pro_name: string;
    price: number;
    pro_img: string;
    cover_description?: string;
    is_top_pics: number | boolean;
    is_exclusive: number | boolean;
    category_name: string;
    product_type_name: string;
    descriptions?: { title?: string | null; text: string; number: number }[];
    specifications?: { key: string; value: string }[];
    additionalImages?: string[];
    standard_size?: string;
    stitching_price?: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const MAX_CARDS = 4; // one row; the rest are reachable through "View All"

const resolveImageUrl = (img: string) => {

    if (!img) return "/images/home/cat-01.webp";
    if (img.startsWith("/uploads")) {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || (typeof window !== "undefined" ? `http://${window.location.hostname}:5000` : "http://localhost:5000");
        return `${baseUrl}${img}`;
    }
    return img;
};

interface OurPicksProps {
    previewConfig?: { section_name: string; is_enabled: number };
}

function OurPicks({ previewConfig }: OurPicksProps = {}) {
    const router = useRouter();
    const { isWishlisted, toggleWishlist } = useWishlist();
    const { addToCart } = useCart();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [cmsConfig, setCmsConfig] = useState({ section_name: "OUR TOP PICKS", is_enabled: 1 });

    // Selection popup states
    const [showQuickAddPopup, setShowQuickAddPopup] = useState(false);
    const [activeItem, setActiveItem] = useState<Product | null>(null);

    const handleAddToCartClick = async (item: Product) => {
        setActiveItem(item);
        const pType = (item.product_type_name || "").toLowerCase();
        const isTowel = pType === "towel" || pType === "towels" || item.pro_name.toLowerCase().includes("towel");

        if (isTowel) {
            // Directly add towel to cart with standard size
            await addToCart({
                pro_id: item.pro_id,
                quantity: 1,
                selected_meter: item.standard_size || null,
                is_custom: 0,
                pro_name: item.pro_name,
                price: item.price,
                pro_img: item.pro_img,
                cover_description: item.cover_description,
                pro_type_name: item.product_type_name,
                stitching_price: item.stitching_price
            });
            setActiveItem(null);
        } else {
            setShowQuickAddPopup(true);
        }
    };

    useEffect(() => {
        const fetchTopPicks = async () => {
            try {
                const res = await fetch(`${API_URL}/api/products`);
                const resData = await res.json();
                if (res.ok && resData.success) {
                    const topPicks = (resData.data || []).filter(
                        (p: any) => (p.is_top_pics === 1 || p.is_top_pics === true) && p.is_active !== 0
                    );
                    setProducts(topPicks);
                } else {
                    setError(resData.error || "Failed to load products.");
                }
            } catch (err: any) {
                setError(err.message || "Failed to connect to backend server.");
            } finally {
                setLoading(false);
            }
        };

        const fetchCMSConfig = async () => {
            if (previewConfig) return; // Skip fetch if in preview mode
            try {
                const res = await fetch(`${API_URL}/api/home-page/top-picks`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        setCmsConfig(data.data);
                    }
                }
            } catch (error) {
                console.error("Error fetching Top Picks CMS config:", error);
            }
        };

        fetchTopPicks();
        fetchCMSConfig();
    }, [previewConfig]);

    const activeConfig = previewConfig || cmsConfig;

    if (activeConfig.is_enabled === 0 && !previewConfig) {
        return null; // Hide if disabled and not in preview mode
    }

    if (error) {
        return (
            <section className='bg-[#EAF0F8] py-14 w-full flex flex-col items-center px-4'>
                <SectionHeading eyebrow="Our Collections" title={activeConfig.section_name} />
                <div className="mt-6 text-red-400 text-xs tracking-wider uppercase">
                    Failed to load Top Picks: {error}
                </div>
            </section>
        );
    }

    if (!loading && products.length === 0) {
        return null; // Hide gracefully if no Top Picks are available
    }

    const visible = products.slice(0, MAX_CARDS);

    return (
        <>
            <section className='bg-[#EAF0F8] px-4 sm:px-8 lg:px-16 py-14 md:py-20 w-full'>
                <div className='max-w-7xl mx-auto'>
                    <div className='flex items-end justify-between gap-4'>
                        <SectionHeading eyebrow="Our Collections" title={activeConfig.section_name} align="left" />
                        <Link
                            href="/shop"
                            className='shrink-0 inline-flex items-center gap-2 rounded-full border border-[#0C1A3A]/20 bg-white px-4 sm:px-6 py-2 sm:py-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#0C1A3A] hover:bg-[#0C1A3A] hover:text-white transition-colors'
                        >
                            View All <ArrowRight size={14} />
                        </Link>
                    </div>

                    {/* Single row: 4 cards on desktop, swipe row on smaller screens */}
                    <div className='mt-8 md:mt-10 -mx-4 px-4 lg:mx-0 lg:px-0 flex lg:grid lg:grid-cols-4 gap-3 sm:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar'>
                        {loading
                            ? Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} className='shrink-0 w-[62%] sm:w-[40%] lg:w-auto aspect-square rounded-xl bg-white animate-pulse' />
                            ))
                            : visible.map((d) => (
                                <div
                                    key={d.pro_id}
                                    onClick={() => router.push(`/productdetailviewpage?id=${d.pro_id}`)}
                                    className='group relative shrink-0 w-[62%] sm:w-[40%] lg:w-auto snap-start aspect-square rounded-xl overflow-hidden cursor-pointer ring-1 ring-[#0C1A3A]/10 hover:ring-[#D4AF37]/60 shadow-[0_10px_30px_-18px_rgba(12,26,58,0.5)] transition-all duration-300'
                                >
                                    <Image
                                        src={resolveImageUrl(d.pro_img)}
                                        fill
                                        sizes="(max-width: 1024px) 50vw, 25vw"
                                        alt={d.pro_name}
                                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                        unoptimized
                                    />
                                    <div className='absolute inset-0 bg-gradient-to-t from-[#0C1A3A]/90 via-[#0C1A3A]/10 to-transparent' />

                                    {/* Quick actions */}
                                    <div className='absolute top-2.5 right-2.5 flex flex-col gap-2'>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); toggleWishlist(d.pro_id); }}
                                            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer ${isWishlisted(d.pro_id) ? 'bg-white text-red-500' : 'bg-white/80 text-[#0C1A3A] hover:bg-white'}`}
                                            aria-label="Save to Wishlist"
                                        >
                                            <Heart className="w-4 h-4" fill={isWishlisted(d.pro_id) ? "currentColor" : "none"} />
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleAddToCartClick(d); }}
                                            className='w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center bg-white/80 text-[#0C1A3A] hover:bg-white backdrop-blur-sm transition-all cursor-pointer lg:opacity-0 lg:group-hover:opacity-100'
                                            aria-label="Add to Cart"
                                        >
                                            <ShoppingCart className="w-4 h-4" />
                                        </button>
                                    </div>

                                    <div className='absolute inset-x-0 bottom-0 p-3 sm:p-5'>
                                        <h3 className='text-white font-instrumentserif text-lg sm:text-2xl leading-tight line-clamp-2'>
                                            {d.pro_name}
                                        </h3>
                                        <div className='mt-1.5 flex items-center justify-between gap-2'>
                                            <span className='inline-flex items-center gap-1.5 text-[10px] sm:text-xs uppercase tracking-wider text-white/85 group-hover:text-[#D4AF37] transition-colors'>
                                                Shop Now <ArrowRight className='w-3.5 h-3.5 transition-transform group-hover:translate-x-1' />
                                            </span>
                                            <span className='text-xs sm:text-sm font-semibold text-[#D4AF37]'>₹{d.price}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            </section>

            <QuickAddModal
                isOpen={showQuickAddPopup}
                onClose={() => { setShowQuickAddPopup(false); setActiveItem(null); }}
                product={activeItem as any}
            />
        </>
    )
}

export default OurPicks
