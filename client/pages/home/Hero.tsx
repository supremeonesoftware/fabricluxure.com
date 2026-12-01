"use client";

import React, { useEffect, useState, useCallback } from 'react'
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import MarqueeList from '../../components/MarqueeList'

interface HeroData {
    heading: string;
    heading_enabled: number;
    sub_heading: string;
    sub_heading_enabled: number;
    description_line_1: string;
    description_line_1_enabled: number;
    description_line_2: string;
    description_line_2_enabled: number;
    background_image: string;
    is_enabled: number;
}

interface MarqueeItem {
    marquee_text: string;
    item_order: number;
    is_enabled: number;
}

// Home banner slides. Edit text / images here.
const SLIDES = [
    {
        eyebrow: "Sold By The Meter",
        title: ["Crafted to Be Stitched.", "Made to Be Felt."],
        text: "Explore breathable 100% cotton, fluid viscose, rich kurta fabrics, and everyday blends sold by the meter for designers, tailors, and creators.",
        image: "/images/home/home bg.webp",
    },
    {
        eyebrow: "Giza Cotton",
        title: ["Silky Lustre.", "Extra-Long Staple Giza Cotton."],
        text: "Smooth, strong, and effortlessly refined, ideal for crisp shirts, festive kurtas, and elevated daily wear.",
        image: "/images/home/heroimg.webp",
    },
    {
        eyebrow: "100% Cotton",
        title: ["Pure 100% Cotton.", "All-Day Breathability."],
        text: "Soft on the skin, durable through every wash, and ready for shirts, dresses, loungewear, and custom tailoring.",
        image: "/images/home/Rectangle 40087.webp",
    },
    {
        eyebrow: "Kurta Fabrics",
        title: ["Timeless Kurta Fabrics", "for Every Occasion."],
        text: "From festive weaves and subtle textures to everyday comfort, find unstitched fabrics for classic and modern kurtas.",
        image: "/images/home/home2.webp",
    },
    {
        eyebrow: "Blended Fabrics",
        title: ["Smart Blended Fabrics.", "Built for Everyday Ease."],
        text: "The best of both worlds, combining softness, wrinkle resistance, and lasting structure for workwear and daily staples.",
        image: "/images/contact/hero-contact.webp",
    },
];

const SLIDE_MS = 6000;

const fallbackMarquee: MarqueeItem[] = [
    { marquee_text: "100% Pure European Linen", item_order: 1, is_enabled: 1 },
    { marquee_text: "Free Swatch Samples", item_order: 2, is_enabled: 1 },
    { marquee_text: "Sustainable & Conscious", item_order: 3, is_enabled: 1 },
    { marquee_text: "Secure Checkout", item_order: 4, is_enabled: 1 }
];

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const API_URL = rawApiUrl.replace("localhost", "127.0.0.1");

function Hero() {
    const [heroEnabled, setHeroEnabled] = useState(true);
    const [marqueeData, setMarqueeData] = useState<MarqueeItem[]>(fallbackMarquee);
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);

    useEffect(() => {
        // The banner on/off switch and the scrolling strip still come from Admin -> Home Page -> Hero.
        const fetchHeroData = async () => {
            try {
                const res = await fetch(`${API_URL}/api/home-page/hero`);
                if (!res.ok) throw new Error("API Error");
                const data = await res.json();
                if (data.success && data.hero) {
                    setHeroEnabled((data.hero as HeroData).is_enabled !== 0);
                    setMarqueeData(data.marquee || []);
                }
            } catch (err) {
                console.error("Failed to fetch dynamic Hero, using fallback.", err);
            }
        };
        fetchHeroData();
    }, []);

    const go = useCallback((dir: number) => setIndex(i => (i + dir + SLIDES.length) % SLIDES.length), []);

    useEffect(() => {
        if (paused) return;
        const timer = setInterval(() => go(1), SLIDE_MS);
        return () => clearInterval(timer);
    }, [paused, go, index]);

    if (!heroEnabled) {
        return null;
    }

    const activeMarquees = marqueeData
        .filter(m => m.is_enabled === 1)
        .sort((a, b) => a.item_order - b.item_order)
        .map(m => m.marquee_text);
    const combinedMarquee = activeMarquees.length > 0 ? [...activeMarquees, ...activeMarquees, ...activeMarquees, ...activeMarquees, ...activeMarquees] : [];

    const slide = SLIDES[index];

    return (
        <div className='relative w-full min-h-screen overflow-hidden'>
            <section
                className='relative w-full min-h-screen flex items-center overflow-hidden px-6 md:px-16 lg:px-24 bg-[#0C1A3A]'
                onMouseEnter={() => setPaused(true)}
                onMouseLeave={() => setPaused(false)}
                aria-roledescription="carousel"
            >
                {/* Background images (all mounted, cross-fade) */}
                {SLIDES.map((s, i) => (
                    <img
                        key={s.image}
                        src={s.image}
                        alt=""
                        aria-hidden="true"
                        loading={i === 0 ? "eager" : "lazy"}
                        className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-[1400ms] ease-out ${i === index ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}
                    />
                ))}
                {/* Light readability shade: only behind the text (left side), so the photo stays clear */}
                <div className="absolute inset-0 bg-black/20 md:bg-transparent md:bg-gradient-to-r md:from-black/50 md:via-black/15 md:to-transparent" />
                <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/30 to-transparent" />

                {/* Text */}
                <div className='relative z-10 w-full max-w-2xl md:ml-6 lg:ml-12 pt-24 pb-28'>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -16 }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className='flex flex-col items-center md:items-start text-center md:text-left'
                        >
                            <div className='flex items-center gap-3'>
                                <span className='h-px w-10 bg-[#D4AF37]' />
                                <span className='text-[11px] sm:text-xs font-semibold uppercase tracking-[0.3em] text-[#D4AF37] [text-shadow:0_1px_3px_rgba(0,0,0,0.7),0_1px_12px_rgba(0,0,0,0.6)]'>{slide.eyebrow}</span>
                            </div>
                            <h1 className='mt-5 font-instrumentserif text-[40px] leading-[1.05] sm:text-6xl lg:text-7xl text-[#F9F6EE] [text-shadow:0_2px_22px_rgba(0,0,0,0.5)]'>
                                {slide.title[0]}
                                <br />
                                <span className='italic text-[#E6C068]'>{slide.title[1]}</span>
                            </h1>
                            <p className='mt-5 max-w-xl text-sm sm:text-base lg:text-lg leading-relaxed text-[#F9F6EE]/95 [text-shadow:0_1px_12px_rgba(0,0,0,0.6)]'>
                                {slide.text}
                            </p>
                            <Link
                                href="/shop"
                                className='group mt-8 inline-flex items-center gap-2 rounded-full bg-[#F9F6EE] text-[#0C1A3A] px-8 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-wider transition-all duration-300 hover:bg-[#D4AF37] hover:-translate-y-0.5'
                            >
                                Shop Now
                                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </Link>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Controls */}
                <div className='absolute z-10 bottom-20 sm:bottom-24 inset-x-0 px-6 md:px-16 lg:px-24 flex items-center justify-center md:justify-between gap-4'>
                    <div className='flex items-center gap-2 md:ml-6 lg:ml-12'>
                        {SLIDES.map((s, i) => (
                            <button
                                key={s.eyebrow}
                                type="button"
                                onClick={() => setIndex(i)}
                                className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${i === index ? 'w-10 bg-[#D4AF37]' : 'w-5 bg-white/40 hover:bg-white/70'}`}
                                aria-label={`Show slide ${i + 1}: ${s.eyebrow}`}
                            />
                        ))}
                    </div>
                    <div className='hidden md:flex items-center gap-3'>
                        <button type="button" onClick={() => go(-1)} className='w-11 h-11 rounded-full border border-white/40 text-white flex items-center justify-center hover:bg-white hover:text-[#0C1A3A] transition-colors cursor-pointer' aria-label="Previous slide">
                            <ChevronLeft className='w-5 h-5' />
                        </button>
                        <button type="button" onClick={() => go(1)} className='w-11 h-11 rounded-full border border-white/40 text-white flex items-center justify-center hover:bg-white hover:text-[#0C1A3A] transition-colors cursor-pointer' aria-label="Next slide">
                            <ChevronRight className='w-5 h-5' />
                        </button>
                    </div>
                </div>
            </section>
            {combinedMarquee.length > 0 && (
                <MarqueeList lists={combinedMarquee as any} />
            )}
        </div>
    )
}

export default Hero
