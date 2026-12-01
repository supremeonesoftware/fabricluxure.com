"use client";

import React, { useState, useEffect } from "react";
import PageBanner from "../../components/PageBanner";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface BlogsHeroProps {
  previewConfig?: any;
}

export default function BlogsHero({ previewConfig }: BlogsHeroProps) {
  const [loading, setLoading] = useState(!previewConfig);
  const [cmsConfig, setCmsConfig] = useState<any>({
    eyebrow_text: "THE EDITORIAL",
    hero_title: "Journal & Stories",
    hero_description: "Discover craftsmanship, premium fabrics, styling inspiration, care guides, tailoring knowledge, and everything behind the world of Fabric Luxure.",
    background_image: "/images/blogs.webp",
    is_enabled: 1
  });

  useEffect(() => {
    const fetchCMSConfig = async () => {
      if (previewConfig) return;
      try {
        const res = await fetch(`${API_URL}/api/blogs-page/blogs-hero`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.data) {
            setCmsConfig(data.data);
          }
        }
      } catch (error) {
        console.error("Error fetching Blogs Hero CMS config:", error);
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

  const getMediaUrl = (path: string) => {
    if (!path) return "";
    if (path.startsWith("/images/")) return path;
    if (path.startsWith("http")) return path;
    return `${API_URL}${path}`;
  };

  return (
    <PageBanner
      image={getMediaUrl(activeConfig.background_image)}
      eyebrow={activeConfig.eyebrow_text || "The Editorial"}
      title={activeConfig.hero_title || "Journal & Stories"}
      subtitle={activeConfig.hero_description || "Discover craftsmanship, premium fabrics, styling inspiration, care guides, tailoring knowledge, and everything behind the world of Fabric Luxure."}
      crumb={previewConfig ? undefined : "blogs"}
      compact={!!previewConfig}
    >
      <button
        type="button"
        onClick={() => document.getElementById('all-blogs')?.scrollIntoView({ behavior: 'smooth' })}
        className="inline-flex items-center gap-2 rounded-full border border-[#F9F6EE]/80 text-[#F9F6EE] px-8 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-wider hover:bg-[#F9F6EE] hover:text-[#0C1A3A] transition-colors cursor-pointer"
      >
        Read Latest Articles
      </button>
    </PageBanner>
  );
}
