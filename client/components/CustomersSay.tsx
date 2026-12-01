"use client"
import React, { useState, useEffect } from 'react'
import { Star, ChevronLeft, ChevronRight } from 'lucide-react'
import SectionHeading from './home/SectionHeading'

// Testimonials are fetched dynamically from approved product reviews

interface CustomersSayProps {
    previewConfig?: any;
}

const AUTO_ADVANCE_MS = 6000;

const initialsOf = (name: string = "") =>
    name.trim().split(/\s+/).slice(0, 2).map(p => p[0]?.toUpperCase() || "").join("") || "FL";

export default function CustomersSay({ previewConfig }: CustomersSayProps = {}) {
    const API_URL = process.env.NEXT_PUBLIC_BASE_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

    const [cmsConfig, setCmsConfig] = useState({
        section_name: "What Our Customers Say ?",
        is_enabled: 1
    });

    const [testimonials, setTestimonials] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [index, setIndex] = useState(0)
    const [isPaused, setIsPaused] = useState(false)

    useEffect(() => {
        const fetchCMSConfig = async () => {
            if (previewConfig) return;
            try {
                const res = await fetch(`${API_URL}/api/home-page/customers-say`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        setCmsConfig(data.data);
                    }
                }
            } catch (error) {
                console.error("Error fetching Customers Say CMS config:", error);
            }
        };

        fetchCMSConfig();
    }, [previewConfig, API_URL]);

    useEffect(() => {
        const fetchTestimonials = async () => {
            try {
                const res = await fetch(`${API_URL}/api/reviews/all`);
                const data = await res.json();
                if (data.success && data.reviews) {
                    setTestimonials(data.reviews);
                }
            } catch (err) {
                console.error("Failed to fetch testimonials", err);
            } finally {
                setLoading(false);
            }
        };
        fetchTestimonials();
    }, [API_URL]);

    const count = testimonials.length;

    // Move to the next review on its own unless the visitor is hovering it
    useEffect(() => {
        if (count < 2 || isPaused) return;
        const timer = setInterval(() => setIndex(i => (i + 1) % count), AUTO_ADVANCE_MS);
        return () => clearInterval(timer);
    }, [count, isPaused]);

    const activeConfig = previewConfig || cmsConfig;

    if (activeConfig.is_enabled === 0 && !previewConfig) {
        return null;
    }

    const go = (dir: number) => setIndex(i => (i + dir + count) % count);
    const item = count > 0 ? testimonials[index % count] : null;

    return (
        <section className='bg-[#EAF0F8] px-4 sm:px-8 lg:px-16 py-14 md:py-20 w-full'>
            <div className='max-w-4xl mx-auto'>
                <SectionHeading eyebrow="Testimonials" title={activeConfig.section_name} />

                {loading ? (
                    <div className='min-h-[220px] flex justify-center items-center'>
                        <div className="w-9 h-9 border-4 border-[#0C1A3A]/10 border-t-[#B8902F] rounded-full animate-spin"></div>
                    </div>
                ) : !item ? (
                    <div className='min-h-[220px] flex flex-col justify-center items-center gap-3 text-[#4B4B4B]'>
                        <Star size={36} className="text-[#0C1A3A]/20" />
                        <p className="text-base">No customer reviews available yet.</p>
                    </div>
                ) : (
                    <>
                        <div
                            className='mt-10 flex items-center gap-3 sm:gap-6'
                            onMouseEnter={() => setIsPaused(true)}
                            onMouseLeave={() => setIsPaused(false)}
                        >
                            {count > 1 && (
                                <button
                                    type="button"
                                    onClick={() => go(-1)}
                                    className='hidden sm:flex shrink-0 w-11 h-11 rounded-full border border-[#0C1A3A]/20 bg-white text-[#0C1A3A] items-center justify-center hover:bg-[#0C1A3A] hover:text-white transition-colors cursor-pointer'
                                    aria-label="Previous review"
                                >
                                    <ChevronLeft className='w-5 h-5' />
                                </button>
                            )}

                            <div key={index} className='flex-1 flex flex-col sm:flex-row items-center sm:items-center gap-5 sm:gap-8 rounded-2xl bg-white border border-[#0C1A3A]/8 shadow-[0_18px_40px_-24px_rgba(12,26,58,0.4)] p-6 sm:p-8 animate-fade-in'>
                                <div className='flex flex-col items-center text-center shrink-0 sm:w-40'>
                                    <div className='w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#8B5E00] p-[2px]'>
                                        <div className='w-full h-full rounded-full bg-[#F8F4EC] flex items-center justify-center font-instrumentserif text-2xl sm:text-3xl text-[#B8902F]'>
                                            {initialsOf(item.customer_name)}
                                        </div>
                                    </div>
                                    <p className='mt-3 text-sm font-semibold text-[#0C1A3A]'>{item.customer_name}</p>
                                    {item.product_name && (
                                        <p className='text-xs text-[#4B4B4B] line-clamp-1'>on {item.product_name}</p>
                                    )}
                                    <div className='mt-2 flex gap-0.5'>
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i} size={14} strokeWidth={1} className={i < item.rating ? 'fill-[#E0A82E] text-[#E0A82E]' : 'text-[#0C1A3A]/15'} />
                                        ))}
                                    </div>
                                </div>

                                <div className='hidden sm:block w-px self-stretch bg-[#0C1A3A]/10' />

                                <p className='flex-1 text-center sm:text-left font-instrumentserif italic text-lg sm:text-2xl text-[#0C1A3A] leading-snug whitespace-pre-wrap line-clamp-6'>
                                    &ldquo;{item.review_message}&rdquo;
                                </p>
                            </div>

                            {count > 1 && (
                                <button
                                    type="button"
                                    onClick={() => go(1)}
                                    className='hidden sm:flex shrink-0 w-11 h-11 rounded-full border border-[#0C1A3A]/20 bg-white text-[#0C1A3A] items-center justify-center hover:bg-[#0C1A3A] hover:text-white transition-colors cursor-pointer'
                                    aria-label="Next review"
                                >
                                    <ChevronRight className='w-5 h-5' />
                                </button>
                            )}
                        </div>

                        {count > 1 && (
                            <div className='mt-6 flex items-center justify-center gap-4'>
                                <button type="button" onClick={() => go(-1)} className='sm:hidden w-9 h-9 rounded-full border border-[#0C1A3A]/20 bg-white text-[#0C1A3A] flex items-center justify-center' aria-label="Previous review">
                                    <ChevronLeft className='w-4 h-4' />
                                </button>
                                <div className='flex items-center gap-2'>
                                    {testimonials.slice(0, 10).map((_, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => setIndex(i)}
                                            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${i === index ?'w-6 bg-[#B8902F]' : 'w-2 bg-[#0C1A3A]/20 hover:bg-[#0C1A3A]/40'}`}
                                            aria-label={`Show review ${i + 1}`}
                                        />
                                    ))}
                                </div>
                                <button type="button" onClick={() => go(1)} className='sm:hidden w-9 h-9 rounded-full border border-[#0C1A3A]/20 bg-white text-[#0C1A3A] flex items-center justify-center' aria-label="Next review">
                                    <ChevronRight className='w-4 h-4' />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </section>
    )
}
