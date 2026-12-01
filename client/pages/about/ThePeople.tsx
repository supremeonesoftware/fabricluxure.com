"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ThePeopleProps {
  previewConfig?: any;
}

function ThePeople({ previewConfig }: ThePeopleProps) {
  const [dbConfig, setDbConfig] = useState<any>(null);
  const [loading, setLoading] = useState(!previewConfig);

  useEffect(() => {
    if (previewConfig) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        const res = await fetch(`${API_URL}/api/about-page/the-people`);
        const json = await res.json();
        if (json.success && json.data) {
          setDbConfig(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch The People config:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [previewConfig]);

  const activeConfig = previewConfig || dbConfig;

  if (loading) {
    return (
      <div className="w-full bg-[#EAF0F8] px-4 sm:px-8 md:px-16 lg:px-16 py-16 md:py-24 animate-pulse">
        <div className="h-[600px] bg-[#0C1A3A]/5 rounded-xl max-w-6xl mx-auto"></div>
      </div>
    );
  }

  if (!activeConfig || (!previewConfig && activeConfig.is_enabled !== 1)) {
    return null;
  }

  const getImageUrl = (path: string) => {
    if (!path) return "/images/about-us/thepeople.webp";
    if (path.startsWith("http")) return encodeURI(path);
    if (path.startsWith("/uploads")) return encodeURI(`${API_URL}${path}`);
    return encodeURI(path);
  };

  return (
    <div className="w-full bg-[#EAF0F8] px-4 sm:px-8 md:px-16 lg:px-16 py-16 md:py-24">
      <div className="w-full mx-auto flex flex-col items-center text-center">
        {activeConfig.title_line_1_enabled === 1 && activeConfig.title_line_1 && (
          <h2 className="flex items-center gap-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.25em] text-[#B8902F] before:content-[''] before:h-px before:w-10 before:bg-[#B8902F]/50 justify-center mb-2">
            {activeConfig.title_line_1}
          </h2>
        )}
        
        {activeConfig.title_line_2_enabled === 1 && activeConfig.title_line_2 && (
          <span className="mt-4 font-instrumentserif text-4xl sm:text-5xl lg:text-6xl xl:text-7xl text-[#0C1A3A] leading-[1.1] tracking-tight font-normal mt-3 text-balance">
            {activeConfig.title_line_2}
          </span>
        )}
        
        <div className="w-full rounded-2xl mt-10 overflow-hidden shadow-[0_20px_50px_-25px_rgba(12,26,58,0.35)] bg-white border border-[#0C1A3A]/10">
          <div className="w-full relative aspect-video md:aspect-21/9 lg:aspect-16/7">
            <Image
              src={getImageUrl(activeConfig.section_image)}
              alt="The VL Global Craftsmanship Team"
              fill
              sizes="100vw"
              className="object-cover object-center"
              priority
              unoptimized
            />
          </div>
          
          {(activeConfig.content_paragraph_1_enabled === 1 || activeConfig.content_paragraph_2_enabled === 1) && (
            <div className="bg-white border-t border-[#0C1A3A]/10 px-4 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12 text-left">
              <p className="text-[#4B4B4B] font-light text-base sm:text-lg lg:text-xl tracking-wide leading-relaxed">
                {activeConfig.content_paragraph_1_enabled === 1 && activeConfig.content_paragraph_1 && (
                  <span>{activeConfig.content_paragraph_1}</span>
                )}
                
                {activeConfig.content_paragraph_1_enabled === 1 && activeConfig.content_paragraph_2_enabled === 1 && activeConfig.content_paragraph_1 && activeConfig.content_paragraph_2 && (
                  <br />
                )}
                
                {activeConfig.content_paragraph_2_enabled === 1 && activeConfig.content_paragraph_2 && (
                  <span>{activeConfig.content_paragraph_2}</span>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ThePeople;
