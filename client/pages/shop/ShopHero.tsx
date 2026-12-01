"use client"
import { usePathname } from 'next/navigation'
import PageBanner from '../../components/PageBanner'
import OrderScuredModal from './OrderScuredModal'

import { useState, useEffect } from 'react'

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ShopHeroProps {
    previewConfig?: any;
}

function ShopHero({ previewConfig }: ShopHeroProps = {}) {
    const [cmsConfig, setCmsConfig] = useState<any>({
        section_name: "SHOP HERO",
        background_image: "/images/about-us/about bg.webp",
        content: "Pure. Natural. Linen.",
        content_enabled: 1,
        is_enabled: 1
    });

    useEffect(() => {
        const fetchCMSConfig = async () => {
            if (previewConfig) return;
            try {
                const res = await fetch(`${API_URL}/api/shop-page/shop-hero`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        setCmsConfig(data.data);
                    }
                }
            } catch (error) {
                console.error("Error fetching Shop Hero CMS config:", error);
            }
        };

        fetchCMSConfig();
    }, [previewConfig]);

    const activeConfig = previewConfig || cmsConfig;

    const pathname = usePathname()
    const path = pathname?.split('/')[1];


    if (activeConfig.is_enabled === 0 && !previewConfig) {
        return null;
    }

    // First line = big title, any following lines = smaller description underneath.
    const [heroTitle, ...restLines] = String(activeConfig.content || "").split(/\r?\n/);
    const heroText = restLines.join(" ").trim();

    let bgImage = activeConfig.background_image;
    if (bgImage && bgImage.startsWith('/uploads')) {
        bgImage = `${API_URL}${bgImage}`;
    }

    return (
        <>
            <PageBanner
                image={bgImage}
                eyebrow="Shop"
                title={activeConfig.content_enabled === 1 ? heroTitle : ""}
                subtitle={activeConfig.content_enabled === 1 ? heroText : undefined}
                crumb={previewConfig ? undefined : (path || "shop")}
                compact={!!previewConfig}
            />
            <OrderScuredModal isOpen={false} onClose={() => { }} />
        </>
    )
}
export default ShopHero
