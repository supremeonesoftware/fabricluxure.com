"use client";

import React, { useState, useEffect } from "react";
import PageBanner from "../../components/PageBanner";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface AboutHeroProps {
  previewConfig?: any;
}

function AboutHero({ previewConfig }: AboutHeroProps) {
  const [loading, setLoading] = useState(!previewConfig);
  const [cmsConfig, setCmsConfig] = useState<any>({
    is_enabled: 1,
    hero_image: "/images/about-us/about1.webp",
    title_line_1: "Made To Be Worn, Remembered,",
    title_line_2: "And Chosen Again",
    section_description: "A well-chosen fabric stays with you through countless moments. Our collections are thoughtfully selected for men who appreciate refined dressing and lasting value in every wardrobe.",
  });

  useEffect(() => {
    const fetchCMSConfig = async () => {
      if (previewConfig) return;
      try {
        const res = await fetch(`${API_URL}/api/about-page/about-hero`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            if (data.data) {
              setCmsConfig(data.data);
            } else {
              setCmsConfig({ is_enabled: 0 });
            }
          }
        }
      } catch (error) {
        console.error("Error fetching About Hero config:", error);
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

  // Ensure image URL is absolute if it's from uploads
  const getImageUrl = (path: string) => {
    if (!path) return "/images/about-us/about1.webp";
    if (path.startsWith("http")) return encodeURI(path);
    if (path.startsWith("/uploads")) return encodeURI(`${API_URL}${path}`);
    return encodeURI(path);
  };

  const imageSrc = previewConfig?.hero_image instanceof File
    ? URL.createObjectURL(previewConfig.hero_image)
    : getImageUrl(activeConfig.hero_image);
  const heading = [activeConfig.title_line_1, activeConfig.title_line_2].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();

  return (
    <PageBanner
      image={imageSrc}
      eyebrow="About Us"
      title={heading}
      subtitle={activeConfig.section_description}
      crumb={previewConfig ? undefined : "about us"}
      compact={!!previewConfig}
    />
  );
}
export default AboutHero;
