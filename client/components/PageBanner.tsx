"use client";

import React from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";

interface PageBannerProps {
    image: string;
    title: string;
    subtitle?: string;
    eyebrow?: string;
    /** Page name shown in the "Home / ..." breadcrumb. Omit to hide the breadcrumb (e.g. admin preview). */
    crumb?: string;
    /** Optional call-to-action (button) under the subtitle. */
    children?: React.ReactNode;
    /** Admin preview: fill the preview box instead of the screen. */
    compact?: boolean;
}

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } },
};
const stagger: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
};

/** One banner design for every inner page (Shop, About, Events, Blogs, Contact). */
export default function PageBanner({ image, title, subtitle, eyebrow, crumb, children, compact = false }: PageBannerProps) {
    return (
        <section className={`relative w-full overflow-hidden bg-[#0C1A3A] flex items-end ${compact ? "h-full min-h-[320px]" : "min-h-[68vh] md:min-h-[78vh]"}`}>
            {image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover object-center" />
            )}
            {/* Light readability shades: only behind the text (left and bottom), so the photo stays clear */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/10 to-transparent" />
            <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/35 to-transparent" />

            <motion.div
                initial="hidden"
                animate="visible"
                variants={stagger}
                className={`relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 ${compact ? "py-10" : "pt-36 pb-14 md:pb-20"}`}
            >
                {crumb && (
                    <motion.nav variants={fadeUp} aria-label="Breadcrumb" className="mb-6 text-xs sm:text-sm tracking-wider text-white/90 [text-shadow:0_1px_3px_rgba(0,0,0,0.7),0_1px_12px_rgba(0,0,0,0.6)]">
                        <Link href="/" className="hover:text-white transition-colors">Home</Link>
                        <span className="mx-2 text-white/40">/</span>
                        <span className="text-white capitalize">{crumb}</span>
                    </motion.nav>
                )}
                {eyebrow && (
                    <motion.div variants={fadeUp} className="flex items-center gap-3">
                        <span className="h-px w-10 bg-[#D4AF37]" />
                        <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.3em] text-[#D4AF37] [text-shadow:0_1px_3px_rgba(0,0,0,0.7),0_1px_12px_rgba(0,0,0,0.6)]">{eyebrow}</span>
                    </motion.div>
                )}
                <motion.h1
                    variants={fadeUp}
                    className="mt-4 max-w-3xl font-instrumentserif text-4xl sm:text-5xl lg:text-6xl leading-[1.05] text-[#F9F6EE] text-balance [text-shadow:0_2px_22px_rgba(0,0,0,0.5)]"
                >
                    {title}
                </motion.h1>
                {subtitle && (
                    <motion.p variants={fadeUp} className="mt-5 max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-[#F9F6EE]/95 [text-shadow:0_1px_12px_rgba(0,0,0,0.6)]">
                        {subtitle}
                    </motion.p>
                )}
                {children && <motion.div variants={fadeUp} className="mt-8">{children}</motion.div>}
            </motion.div>
        </section>
    );
}
