"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut, RotateCcw, X, ChevronLeft, ChevronRight } from "lucide-react";

interface ImageLightboxProps {
    images: string[];          // already-resolved image URLs
    startIndex?: number;
    alt?: string;
    onClose: () => void;
    onIndexChange?: (index: number) => void; // keeps the page's selected photo in sync
}

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const STEP = 0.5;

/** Full-screen photo viewer on a white background: zoom in/out, reset, close, prev/next, thumbnails. */
export default function ImageLightbox({ images, startIndex = 0, alt = "Product image", onClose, onIndexChange }: ImageLightboxProps) {
    const [index, setIndex] = useState(Math.min(Math.max(startIndex, 0), Math.max(images.length - 1, 0)));
    const [scale, setScale] = useState(1);
    const [origin, setOrigin] = useState({ x: 50, y: 50 });
    const stageRef = useRef<HTMLDivElement>(null);
    const touchX = useRef<number | null>(null);
    const count = images.length;

    const reset = useCallback(() => { setScale(1); setOrigin({ x: 50, y: 50 }); }, []);
    const zoomIn = useCallback(() => setScale(s => Math.min(MAX_SCALE, +(s + STEP).toFixed(2))), []);
    const zoomOut = useCallback(() => setScale(s => {
        const next = Math.max(MIN_SCALE, +(s - STEP).toFixed(2));
        if (next === 1) setOrigin({ x: 50, y: 50 });
        return next;
    }), []);
    const go = useCallback((dir: number) => {
        if (count < 2) return;
        setIndex(i => (i + dir + count) % count);
        reset();
    }, [count, reset]);

    useEffect(() => { onIndexChange?.(index); }, [index, onIndexChange]);

    // Keyboard + scroll lock
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            else if (e.key === "ArrowRight") go(1);
            else if (e.key === "ArrowLeft") go(-1);
            else if (e.key === "+" || e.key === "=") zoomIn();
            else if (e.key === "-") zoomOut();
            else if (e.key === "0") reset();
        };
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", onKey);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.body.style.overflow = prevOverflow;
        };
    }, [onClose, go, zoomIn, zoomOut, reset]);

    // Zoomed in: the part of the photo under the pointer stays in view
    const onPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (scale <= 1 || !stageRef.current) return;
        const r = stageRef.current.getBoundingClientRect();
        setOrigin({
            x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)),
            y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)),
        });
    };

    const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
        if (e.deltaY < 0) zoomIn(); else zoomOut();
    };

    // Click the photo: zoom in one step, or back to normal at max zoom
    const onStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
        onPointerMove(e);
        if (scale >= MAX_SCALE) reset(); else zoomIn();
    };

    const iconBtn = "w-11 h-11 rounded-full flex items-center justify-center bg-[#F1F2F5] text-[#0C1A3A] hover:bg-[#0C1A3A] hover:text-white disabled:opacity-35 disabled:hover:bg-[#F1F2F5] disabled:hover:text-[#0C1A3A] transition-colors cursor-pointer";

    if (!count) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Product photos"
            className="fixed inset-0 z-[130] bg-white flex flex-col animate-fade-in"
        >
            {/* Top bar */}
            <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4">
                <span className="text-sm font-semibold text-[#0C1A3A]/70 tabular-nums">
                    {count > 1 ? `${index + 1} / ${count}` : ""}
                </span>
                <div className="flex items-center gap-2 sm:gap-3">
                    <button type="button" onClick={zoomOut} disabled={scale <= MIN_SCALE} className={iconBtn} aria-label="Zoom out" title="Zoom out (−)">
                        <ZoomOut className="w-5 h-5" />
                    </button>
                    <button type="button" onClick={zoomIn} disabled={scale >= MAX_SCALE} className={iconBtn} aria-label="Zoom in" title="Zoom in (+)">
                        <ZoomIn className="w-5 h-5" />
                    </button>
                    <button type="button" onClick={reset} disabled={scale === 1} className={iconBtn} aria-label="Reset zoom" title="Reset (0)">
                        <RotateCcw className="w-5 h-5" />
                    </button>
                    <button type="button" onClick={onClose} className="w-11 h-11 rounded-full flex items-center justify-center bg-[#0C1A3A] text-white hover:bg-[#B8902F] transition-colors cursor-pointer" aria-label="Close" title="Close (Esc)">
                        <X className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Photo */}
            <div className="relative flex-1 min-h-0 flex items-center justify-center px-2 sm:px-16">
                {count > 1 && (
                    <button type="button" onClick={() => go(-1)} className={`${iconBtn} absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-10 shadow-sm`} aria-label="Previous photo">
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                )}

                <div
                    ref={stageRef}
                    onMouseMove={onPointerMove}
                    onWheel={onWheel}
                    onClick={onStageClick}
                    onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
                    onTouchEnd={(e) => {
                        if (touchX.current === null || scale > 1) return;
                        const dx = e.changedTouches[0].clientX - touchX.current;
                        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
                        touchX.current = null;
                    }}
                    className={`relative w-full h-full max-w-5xl overflow-hidden select-none ${scale > 1 ? (scale >= MAX_SCALE ? "cursor-zoom-out" : "cursor-zoom-in") : "cursor-zoom-in"}`}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        key={images[index]}
                        src={images[index]}
                        alt={`${alt} ${index + 1}`}
                        draggable={false}
                        className="absolute inset-0 w-full h-full object-contain transition-transform duration-200 ease-out"
                        style={{ transform: `scale(${scale})`, transformOrigin: `${origin.x}% ${origin.y}%` }}
                    />
                </div>

                {count > 1 && (
                    <button type="button" onClick={() => go(1)} className={`${iconBtn} absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-10 shadow-sm`} aria-label="Next photo">
                        <ChevronRight className="w-6 h-6" />
                    </button>
                )}
            </div>

            {/* Thumbnails */}
            {count > 1 && (
                <div className="px-4 sm:px-6 py-3 sm:py-4 flex justify-center">
                    <div className="flex gap-2 sm:gap-3 overflow-x-auto no-scrollbar max-w-full">
                        {images.map((src, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => { setIndex(i); reset(); }}
                                aria-label={`Show photo ${i + 1}`}
                                aria-current={i === index ? "true" : undefined}
                                className={`relative shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${i === index ? "border-[#B8902F]" : "border-transparent opacity-60 hover:opacity-100"}`}
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={src} alt="" className="w-full h-full object-cover" />
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
