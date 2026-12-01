"use client";

import React, { useState, useEffect } from "react";
import PageBanner from "../../components/PageBanner";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface EventsHeroProps {
    previewConfig?: any;
}

export default function EventsHero({ previewConfig }: EventsHeroProps = {}) {
    const [loading, setLoading] = useState(!previewConfig);
    const [cmsConfig, setCmsConfig] = useState<any>({
        section_name: "EVENTS HERO",
        eyebrow_text: "Fabric Luxure",
        hero_title: "Events & Experiences",
        hero_description: "Experience Fabric Luxure beyond fashion. Explore our exhibitions, launches, craftsmanship showcases, design workshops, luxury collaborations, and exclusive events.",
        background_image: "/images/events.webp",
        content_enabled: 1,
        is_enabled: 1
    });

    useEffect(() => {
        const fetchCMSConfig = async () => {
            if (previewConfig) return;
            try {
                const res = await fetch(`${API_URL}/api/events-page/events-hero`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.success && data.data) {
                        setCmsConfig({
                            ...data.data,
                            background_image: data.data.hero_image
                        });
                    }
                }
            } catch (error) {
                console.error("Error fetching Events Hero CMS config:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchCMSConfig();
    }, [previewConfig]);

    if (loading) {
        return <div className="min-h-[68vh] md:min-h-[78vh] bg-[#EAF0F8] animate-pulse"></div>;
    }

    const activeConfig = previewConfig || cmsConfig;

    if (activeConfig.is_enabled === 0 && !previewConfig) {
        return null;
    }

    const heroImageRaw = activeConfig.hero_image || activeConfig.background_image;
    let bgImage = heroImageRaw;
    if (bgImage && bgImage.startsWith("/uploads")) {
        bgImage = `${API_URL}${bgImage}`;
    }
    const showText = activeConfig.content_enabled === 1;

    return (
        <PageBanner
            image={bgImage}
            eyebrow={showText ? (activeConfig.eyebrow_text || "Events") : undefined}
            title={showText ? activeConfig.hero_title : ""}
            subtitle={showText ? activeConfig.hero_description : undefined}
            crumb={previewConfig ? undefined : "events"}
            compact={!!previewConfig}
        >
            <button
                type="button"
                onClick={() => {
                    if (!previewConfig) {
                        document.getElementById("events-listing")?.scrollIntoView({ behavior: "smooth" })
                    }
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] text-[#0C1A3A] px-8 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-wider hover:bg-[#E6C068] transition-colors cursor-pointer"
            >
                Explore Events
            </button>
        </PageBanner>
    );
}
