"use client";
import React, { useState, useEffect } from 'react';
import PageBanner from '../../components/PageBanner';
import { usePathname } from 'next/navigation'


const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface HeroContactProps {
    previewConfig?: any;
    previewMode?: boolean;
}

function HeroContact({ previewConfig, previewMode = false }: HeroContactProps) {
    const pathname = usePathname()
    const path = pathname?.split('/')[1] ?? ''

    const [dbConfig, setDbConfig] = useState<any>(null)
    const [loading, setLoading] = useState(!previewConfig)

    useEffect(() => {
        if (previewConfig) {
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                const res = await fetch(`${API_URL}/api/contact-page/hero?t=${Date.now()}`, { cache: 'no-store' });
                const json = await res.json();
                if (json.success && json.data) {
                    setDbConfig(json.data);
                }
            } catch (error) {
                console.error("Failed to fetch Contact Us Hero:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [previewConfig]);

    const activeConfig = previewConfig || dbConfig;

    if (loading) {
        return (
            <div className="w-full min-h-[68vh] md:min-h-[78vh] bg-[#EAF0F8] animate-pulse flex items-center justify-center">
                <div className="w-64 h-12 bg-gray-300 rounded"></div>
            </div>
        );
    }

    if (!activeConfig || (!previewMode && activeConfig.section_enabled !== 1)) {
        return null;
    }

    // First line = big title, any following lines = smaller description underneath.
    const [heroTitle, ...restLines] = String(activeConfig.hero_content || "").split(/\r?\n/);
    const heroText = restLines.join(" ").trim();

    const getImageUrl = (path: string) => {
        if (!path) return "/images/contact/hero-contact.webp";
        if (path.startsWith("http")) return encodeURI(path);
        if (path.startsWith("/uploads")) return encodeURI(`${API_URL}${path}`);
        if (path.startsWith("blob:")) return path; // for local preview
        return encodeURI(path);
    };

    return (
        <PageBanner
            image={getImageUrl(activeConfig.background_image)}
            eyebrow="Contact Us"
            title={activeConfig.hero_content_enabled === 1 ? (heroTitle || `We'd love to hear from you`) : ""}
            subtitle={activeConfig.hero_content_enabled === 1 ? heroText : undefined}
            crumb={previewMode ? undefined : (path || "contact")}
            compact={previewMode}
        />
    )
}
export default HeroContact
