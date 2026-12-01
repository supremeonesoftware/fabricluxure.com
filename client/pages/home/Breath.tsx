"use client";

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

interface BreathData {
    heading_line_1: string;
    heading_line_1_enabled: number;
    heading_line_2: string;
    heading_line_2_enabled: number;
    heading_highlight: string;
    heading_highlight_enabled: number;
    heading_line_3: string;
    heading_line_3_enabled: number;
    description: string;
    description_enabled: number;
    image: string;
    is_enabled: number;
}

const fallbackBreath: BreathData = {
    heading_line_1: "Made",
    heading_line_1_enabled: 1,
    heading_line_2: "For",
    heading_line_2_enabled: 1,
    heading_highlight: "Men ,",
    heading_highlight_enabled: 1,
    heading_line_3: "Inspired by Nature",
    heading_line_3_enabled: 1,
    description: "The right fabric makes every shirt better. Soft, breathable, and comfortable materials designed for men who value quality and everyday style.",
    description_enabled: 1,
    image: "/images/home/breath.webp",
    is_enabled: 1
};

// Numbers shown in the stats column. Edit these to match the real figures.
const STATS = [
    { value: "42+", label: "Collections" },
    { value: "10K+", label: "Happy Customers" },
    { value: "4.8★", label: "Customer Rating" },
];

const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const API_URL = rawApiUrl.replace("localhost", "127.0.0.1");

const capitalizeWords = (s: string) => s.replace(/(^|\s)([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());

function Breath() {
    const [breathData, setBreathData] = useState<BreathData>(fallbackBreath);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBreathData = async () => {
            try {
                const res = await fetch(`${API_URL}/api/home-page/breath`);
                if (!res.ok) throw new Error("API Error");
                const data = await res.json();

                if (data.success && data.breath) {
                    setBreathData(data.breath);
                }
            } catch (err) {
                console.error("Failed to fetch dynamic Breath, using fallback.", err);
            } finally {
                setLoading(false);
            }
        };

        fetchBreathData();
    }, []);

    if (!loading && breathData.is_enabled === 0) {
        return null;
    }

    let imageUrl = breathData.image;
    if (imageUrl && imageUrl.startsWith('/uploads')) {
        imageUrl = `${API_URL}${imageUrl}`;
    }

    // "Made For Men ," + "Inspired by Nature" -> "Made For Men" / "Inspired By Nature"
    const firstLine = [
        breathData.heading_line_1_enabled === 1 ? breathData.heading_line_1 : "",
        breathData.heading_line_2_enabled === 1 ? breathData.heading_line_2 : "",
    ].filter(Boolean).join(" ");
    const highlight = breathData.heading_highlight_enabled === 1
        ? breathData.heading_highlight.replace(/\s*,\s*$/, "").trim()
        : "";
    const secondLine = breathData.heading_line_3_enabled === 1 ? capitalizeWords(breathData.heading_line_3) : "";

    return (
        <section className={`w-full bg-[#F8F4EC] px-4 sm:px-8 lg:px-16 py-12 md:py-20 ${loading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-500`}>
            <div className='max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1.1fr_1.2fr_auto] gap-8 lg:gap-12 items-center'>
                {/* Image */}
                <div className='relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-[0_20px_50px_-20px_rgba(12,26,58,0.35)]'>
                    {imageUrl && (
                        <img
                            src={imageUrl || "/images/home/breath.webp"}
                            alt="Made For Men"
                            className='absolute inset-0 w-full h-full object-cover'
                        />
                    )}
                </div>

                {/* Text */}
                <div className='flex flex-col items-center lg:items-start text-center lg:text-left'>
                    <div className='flex items-center gap-3'>
                        <span className='h-px w-10 bg-[#B8902F]/50' />
                        <span className='text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-[#B8902F]'>
                            Crafted For Modern Men
                        </span>
                    </div>
                    <h2 className='mt-4 font-instrumentserif text-4xl sm:text-5xl lg:text-6xl text-[#0C1A3A] leading-[1.05]'>
                        {firstLine} {highlight && <span className='italic text-[#B8902F]'>{highlight}</span>}
                        {secondLine && <><br />{secondLine}</>}
                    </h2>
                    {breathData.description_enabled === 1 && (
                        <p className='mt-5 text-[#4B4B4B] text-sm sm:text-base leading-relaxed max-w-md'>
                            {breathData.description}
                        </p>
                    )}
                    <Link
                        href="/about"
                        className='mt-7 inline-flex items-center gap-2 rounded-full bg-[#0C1A3A] px-7 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white transition-all duration-300 hover:bg-[#1A2E5A] hover:gap-3'
                    >
                        Know More <ArrowRight size={16} />
                    </Link>
                </div>

                {/* Stats */}
                <div className='grid grid-cols-3 lg:grid-cols-1 gap-3 lg:gap-0 lg:border-l lg:border-[#0C1A3A]/10 lg:pl-10'>
                    {STATS.map((stat, i) => (
                        <div
                            key={stat.label}
                            className={`flex flex-col items-center lg:items-start text-center lg:text-left rounded-xl bg-white/70 lg:bg-transparent py-4 lg:py-6 ${i < STATS.length - 1 ? 'lg:border-b lg:border-[#0C1A3A]/10' : ''}`}
                        >
                            <span className='font-instrumentserif text-3xl sm:text-4xl text-[#0C1A3A] leading-none'>{stat.value}</span>
                            <span className='mt-1.5 text-[11px] sm:text-xs uppercase tracking-wider text-[#4B4B4B]'>{stat.label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Breath
