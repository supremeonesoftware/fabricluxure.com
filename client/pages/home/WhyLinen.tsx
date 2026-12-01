"use client";
import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { Tag, Gem, Sparkles } from 'lucide-react'
import SectionHeading from '../../components/home/SectionHeading'

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const resolveImageUrl = (img: string) => {
    if (!img) return "/images/home/whylinen.webp";
    if (img.startsWith("/uploads")) {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || (typeof window !== "undefined" ? `http://${window.location.hostname}:5000` : "http://localhost:5000");
        return `${baseUrl}${img}`;
    }
    return img;
};

interface WhyLinenProps {
    previewConfig?: any;
}

function WhyLinen({ previewConfig }: WhyLinenProps = {}) {
    const [cmsConfig, setCmsConfig] = useState({
        section_name: "Why Choose Us",
        background_image: "/images/home/whylinen.webp",
        feature_1_title: "Direct Mill Pricing",
        feature_1_description: "Skip the heavy retail markups and buy straight from the source. We bring you genuine mill-rate pricing on every single meter. Get luxury shirt, kurta, and suit fabrics without the middlemen. Unbeatable value whether you are buying a single cut or in bulk.",
        feature_2_title: "Unmatched Fabric Quality",
        feature_2_description: "Every roll is handpicked for superior weave, finish, and durability. Experience breathable pure linens, crisp cottons, and rich suiting blends. Colors that stay vibrant and textures that feel comfortable all day. Tailoring-grade materials crafted to hold a sharp, lasting drape.",
        feature_3_title: "Curated for Every Occasion",
        feature_3_description: "From everyday office shirts to festive kurtas and formal suits. Explore timeless solids, classic stripes, and fresh seasonal weaves. Conveniently cut and packed for personal wardrobes and boutiques alike. Fast, reliable doorstep delivery straight from the mill to your tailor.",
        is_enabled: 1
    });

    useEffect(() => {
        const fetchCMSConfig = async () => {
            if (previewConfig) return;
            try {
                const res = await fetch(`${API_URL}/api/home-page/why-linen`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        setCmsConfig(data.data);
                    }
                }
            } catch (error) {
                console.error("Error fetching Why Linen CMS config:", error);
            }
        };

        fetchCMSConfig();
    }, [previewConfig]);

    const activeConfig = previewConfig || cmsConfig;

    if (activeConfig.is_enabled === 0 && !previewConfig) {
        return null;
    }

    const featuresData = [
        { id: 1, Icon: Tag, title: activeConfig.feature_1_title, description: activeConfig.feature_1_description },      // pricing
        { id: 2, Icon: Gem, title: activeConfig.feature_2_title, description: activeConfig.feature_2_description },      // quality
        { id: 3, Icon: Sparkles, title: activeConfig.feature_3_title, description: activeConfig.feature_3_description }, // occasions
    ];

    return (
        <section className='w-full bg-white px-4 sm:px-8 lg:px-16 py-14 md:py-20'>
            <div className='max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center'>
                {/* Image with offset gold frame */}
                <div className='relative mx-2 sm:mx-6 lg:mx-0'>
                    <div className='absolute -inset-0 translate-x-3 translate-y-3 sm:translate-x-5 sm:translate-y-5 rounded-2xl border border-[#B8902F]/40' />
                    <div className='relative w-full aspect-[4/3] lg:aspect-[5/6] rounded-2xl overflow-hidden'>
                        <Image
                            src={resolveImageUrl(activeConfig.background_image)}
                            alt={activeConfig.section_name || "Why Linen"}
                            fill
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            className='object-cover object-top'
                            unoptimized
                        />
                    </div>
                </div>

                {/* Reasons */}
                <div>
                    <SectionHeading eyebrow="The Fabric Difference" title={activeConfig.section_name} align="left" />
                    <div className='mt-8 flex flex-col divide-y divide-[#0C1A3A]/10'>
                        {featuresData.map(({ id, Icon, title, description }) => (
                            <div key={id} className='flex gap-4 sm:gap-5 py-5 first:pt-0 last:pb-0'>
                                <div className='w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full border border-[#B8902F]/30 bg-[#F8F4EC] flex items-center justify-center text-[#B8902F]'>
                                    <Icon className='w-5 h-5' strokeWidth={1.5} />
                                </div>
                                <div>
                                    <h3 className='font-instrumentserif text-2xl sm:text-[28px] text-[#0C1A3A] leading-tight'>{title}</h3>
                                    <p className='mt-1.5 text-sm sm:text-base text-[#4B4B4B] leading-relaxed'>{description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}

export default WhyLinen
