"use client";
import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import SectionHeading from '../../components/home/SectionHeading'

interface Category {
    cat_id: number;
    pro_type_id: number;
    category_name: string;
    category_desc: string;
    category_img: string;
    product_type_name: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const MAX_CATEGORIES = 4; // one row; "View All" opens the shop for the selected type

const resolveImageUrl = (img: string) => {

    if (!img) return "/images/home/cat-01.webp";
    if (img.startsWith("/uploads")) {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || (typeof window !== "undefined" ? `http://${window.location.hostname}:5000` : "http://localhost:5000");
        return `${baseUrl}${img}`;
    }
    return img;
};

interface ShopbycategoryProps {
    previewConfig?: { section_name: string; is_enabled: number };
}

function Shopbycategory({ previewConfig }: ShopbycategoryProps = {}) {
    const [productTypes, setProductTypes] = useState<any[]>([]);
    const [activeTypeId, setActiveTypeId] = useState<number | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [cmsConfig, setCmsConfig] = useState({ section_name: "SHOP BY CATEGORY", is_enabled: 1 });

    useEffect(() => {
        const fetchTypesAndCategories = async () => {
            try {
                const [typeRes, catRes] = await Promise.all([
                    fetch(`${API_URL}/api/product-types`),
                    fetch(`${API_URL}/api/product-categories`),
                ]);
                const [typeData, catData] = await Promise.all([typeRes.json(), catRes.json()]);

                if (typeRes.ok && typeData.success && catRes.ok && catData.success) {
                    const fetchedCats: Category[] = (catData.data || []).filter((c: any) => c.is_active !== 0);
                    // Only offer product types that actually have categories to show
                    const fetchedTypes = (typeData.data || []).filter(
                        (t: any) => t.is_active !== 0 && fetchedCats.some(c => c.pro_type_id === t.pro_type_id)
                    );
                    setCategories(fetchedCats);
                    setProductTypes(fetchedTypes);
                    if (fetchedTypes.length > 0) setActiveTypeId(fetchedTypes[0].pro_type_id);
                }
            } catch (err) {
                console.error("Failed to load Shop by Category backend data:", err);
            } finally {
                setLoading(false);
            }
        };

        const fetchCMSConfig = async () => {
            if (previewConfig) return;
            try {
                const res = await fetch(`${API_URL}/api/home-page/shop-category`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        setCmsConfig(data.data);
                    }
                }
            } catch (error) {
                console.error("Error fetching Shop Category CMS config:", error);
            }
        };

        fetchTypesAndCategories();
        fetchCMSConfig();
    }, [previewConfig]);

    const activeConfig = previewConfig || cmsConfig;

    if (activeConfig.is_enabled === 0 && !previewConfig) {
        return null; // Hide if disabled and not in preview mode
    }

    if (!loading && categories.length === 0) {
        return null; // Gracefully hide the section if no categories exist
    }

    const currentCategories = categories.filter(c => c.pro_type_id === activeTypeId);

    return (
        <section className='bg-[#F8F4EC] px-4 sm:px-8 lg:px-16 py-14 md:py-20 w-full'>
            <div className='max-w-7xl mx-auto'>
                <div className='flex items-end justify-between gap-4'>
                    <SectionHeading eyebrow="Find Your Fit" title={activeConfig.section_name} align="left" />
                    <Link
                        href={activeTypeId !== null ? `/shop?productType=${activeTypeId}` : '/shop'}
                        className='shrink-0 inline-flex items-center gap-2 rounded-full border border-[#0C1A3A]/20 bg-white px-4 sm:px-6 py-2 sm:py-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#0C1A3A] hover:bg-[#0C1A3A] hover:text-white transition-colors'
                    >
                        View All <ArrowRight size={14} />
                    </Link>
                </div>

                {/* Product type pills */}
                {productTypes.length > 1 && (
                    <div className='mt-8 -mx-4 px-4 lg:mx-0 lg:px-0 flex gap-2 sm:gap-3 overflow-x-auto no-scrollbar'>
                        {productTypes.map((typeObj) => {
                            const isActive = activeTypeId === typeObj.pro_type_id;
                            return (
                                <button
                                    key={typeObj.pro_type_id}
                                    type="button"
                                    onClick={() => setActiveTypeId(typeObj.pro_type_id)}
                                    className={`shrink-0 px-5 sm:px-6 py-2 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all duration-300 cursor-pointer border
                                        ${isActive
                                            ? 'bg-[#0C1A3A] text-white border-[#0C1A3A] shadow-md'
                                            : 'bg-white text-[#0C1A3A] border-[#0C1A3A]/10 hover:border-[#B8902F]/50'
                                        }`}
                                >
                                    {typeObj.product_type}
                                </button>
                            );
                        })}
                    </div>
                )}

                {/* Single row: first 4 categories on desktop, swipe row on smaller screens */}
                <div className='mt-8 md:mt-10 -mx-4 px-4 lg:mx-0 lg:px-0 flex lg:grid lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory no-scrollbar'>
                    {loading
                        ? Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className='shrink-0 w-[68%] sm:w-[40%] lg:w-auto aspect-[4/3] rounded-2xl bg-white animate-pulse' />
                        ))
                        : currentCategories.slice(0, MAX_CATEGORIES).map((cat) => (
                            <Link
                                key={cat.cat_id}
                                href={`/shop?category=${cat.cat_id}`}
                                className='group shrink-0 w-[68%] sm:w-[40%] lg:w-auto snap-start flex flex-col rounded-2xl overflow-hidden bg-white border border-[#0C1A3A]/8 hover:shadow-[0_18px_40px_-18px_rgba(12,26,58,0.35)] hover:-translate-y-1 transition-all duration-300'
                            >
                                <div className='relative w-full aspect-[4/3] overflow-hidden'>
                                    <Image
                                        src={resolveImageUrl(cat.category_img)}
                                        alt={cat.category_name}
                                        fill
                                        sizes="(max-width: 640px) 72vw, (max-width: 1024px) 50vw, 25vw"
                                        className='object-cover transition-transform duration-700 ease-out group-hover:scale-105'
                                        unoptimized
                                    />
                                    <span className='absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-[#0C1A3A] flex items-center justify-center opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300'>
                                        <ArrowUpRight className='w-4 h-4' />
                                    </span>
                                </div>
                                <div className='p-3.5 sm:p-4 flex flex-col flex-1'>
                                    <h3 className='font-instrumentserif text-2xl text-[#0C1A3A] leading-tight'>{cat.category_name}</h3>
                                    {cat.category_desc && (
                                        <p className='mt-1 text-[13px] text-[#4B4B4B] leading-snug line-clamp-1'>{cat.category_desc}</p>
                                    )}
                                    <span className='mt-auto pt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B8902F]'>
                                        Explore <ArrowRight className='w-3.5 h-3.5 transition-transform group-hover:translate-x-1' />
                                    </span>
                                </div>
                            </Link>
                        ))}
                </div>
            </div>
        </section>
    )
}

export default Shopbycategory;
