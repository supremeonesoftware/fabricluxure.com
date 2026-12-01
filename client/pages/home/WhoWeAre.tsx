"use client";

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Quote } from 'lucide-react'
import SectionHeading from '../../components/home/SectionHeading'

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface WhoWeAreProps {
    previewConfig?: any;
}

function WhoWeAre({ previewConfig }: WhoWeAreProps = {}) {
    const [cmsConfig, setCmsConfig] = useState({
        section_name: "Why Fabric Luxure ?",
        content_1: "Most men don't have the time to search through fabric options or choose what will last. They want fabrics that look good, wear well, and are worth their investment. That's exactly why Fabric Luxre exists.",
        content_1_enabled: 1,
        content_2: "I'm Vijay Balaji, founder of VL Global Companies. Fabric Luxure was created to make fabric selection simple and dependable. Every collection reflects our commitment to offering materials that meet the standards of modern men.",
        content_2_enabled: 1,
        is_enabled: 1
    });

    useEffect(() => {
        const fetchCMSConfig = async () => {
            if (previewConfig) return;
            try {
                const res = await fetch(`${API_URL}/api/home-page/why-fabric-luxure`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        setCmsConfig(data.data);
                    }
                }
            } catch (error) {
                console.error("Error fetching Why Fabric Luxure CMS config:", error);
            }
        };

        fetchCMSConfig();
    }, [previewConfig]);

    const activeConfig = previewConfig || cmsConfig;

    if (activeConfig.is_enabled === 0 && !previewConfig) {
        return null;
    }

    const showStory = activeConfig.content_1_enabled === 1;
    const showFounder = activeConfig.content_2_enabled === 1;

    return (
        <section className='w-full bg-[#F8F4EC] px-4 sm:px-8 lg:px-16 py-14 md:py-20'>
            <div className={`max-w-7xl mx-auto grid grid-cols-1 ${showFounder ? 'lg:grid-cols-2' : ''} gap-10 lg:gap-16 items-center`}>
                <div>
                    <SectionHeading eyebrow="Our Promise" title={activeConfig.section_name} align="left" />
                    {showStory && (
                        <p className='mt-6 text-base sm:text-lg text-[#4B4B4B] leading-relaxed max-w-xl'>
                            {activeConfig.content_1}
                        </p>
                    )}
                    <Link
                        href="/about"
                        className='mt-8 inline-flex items-center gap-2 rounded-full bg-[#0C1A3A] px-7 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white transition-all duration-300 hover:bg-[#1A2E5A] hover:gap-3'
                    >
                        Our Story <ArrowRight size={16} />
                    </Link>
                </div>

                {showFounder && (
                    <div className='relative bg-white rounded-2xl p-7 sm:p-10 border border-[#B8902F]/20 shadow-[0_20px_50px_-25px_rgba(12,26,58,0.35)]'>
                        <div className='absolute -top-5 left-7 sm:left-10 w-10 h-10 rounded-full bg-[#0C1A3A] text-[#D4AF37] flex items-center justify-center'>
                            <Quote className='w-4 h-4' fill="currentColor" />
                        </div>
                        <p className='font-instrumentserif italic text-xl sm:text-2xl text-[#0C1A3A] leading-snug'>
                            {activeConfig.content_2}
                        </p>
                        <div className='mt-7 pt-6 border-t border-[#0C1A3A]/10 flex items-center gap-4'>
                            <Image
                                src="/images/FL New Logo Final.png"
                                alt="Fabric Luxure"
                                width={64}
                                height={64}
                                className='w-14 h-14 object-contain'
                            />
                            <div>
                                <p className='text-sm font-semibold text-[#0C1A3A]'>Fabric Luxure</p>
                                <p className='text-xs uppercase tracking-wider text-[#B8902F]'>A VL Global Company</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </section>
    )
}

export default WhoWeAre
