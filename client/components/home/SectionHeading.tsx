import React from "react";

// "Made For Men" -> keeps CMS names readable even when they are saved in CAPS.
export const toTitleCase = (value: string = "") =>
    value
        .toLowerCase()
        .replace(/\s+\?/g, "?")
        .replace(/(^|[\s(-])([a-z])/g, (_, sep, ch) => sep + ch.toUpperCase());

interface SectionHeadingProps {
    eyebrow: string;
    title: string;
    tone?: "light" | "dark"; // light = cream background, dark = navy background
    align?: "center" | "left" | "responsive"; // responsive = centred on phones, left on large screens
    className?: string;
}

/** Small gold label between thin lines, with a serif title underneath (home page style). */
export default function SectionHeading({ eyebrow, title, tone = "light", align = "center", className = "" }: SectionHeadingProps) {
    const isCenter = align === "center";
    const alignClass = align === "center"
        ? "items-center text-center"
        : align === "left"
            ? "items-start text-left"
            : "items-center text-center lg:items-start lg:text-left";
    const lineColor = tone === "dark" ? "bg-[#D4AF37]/50" : "bg-[#B8902F]/40";
    const eyebrowColor = tone === "dark" ? "text-[#D4AF37]" : "text-[#B8902F]";
    const titleColor = tone === "dark" ? "text-white" : "text-[#0C1A3A]";

    return (
        <div className={`flex flex-col ${alignClass} ${className}`}>
            <div className="flex items-center gap-3">
                <span className={`h-px w-8 sm:w-12 ${lineColor} ${isCenter ? "" : align === "responsive" ? "lg:hidden" : "hidden"}`} />
                <span className={`text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] ${eyebrowColor}`}>
                    {eyebrow}
                </span>
                <span className={`h-px w-8 sm:w-12 ${lineColor}`} />
            </div>
            <h2 className={`mt-3 font-instrumentserif text-3xl sm:text-4xl lg:text-5xl leading-tight ${titleColor}`}>
                {toTitleCase(title)}
            </h2>
        </div>
    );
}
