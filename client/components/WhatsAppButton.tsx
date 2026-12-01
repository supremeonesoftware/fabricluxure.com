"use client"
import React, { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

const DEFAULT_NUMBER = "+91 73050 15970" // used until the footer settings load
const GREETING = "Hi Fabric Luxure, I'd like to know more about your fabrics."

/** Floating WhatsApp chat button. Number comes from Admin -> Footer Settings -> Phone. */
export default function WhatsAppButton() {
    const pathname = usePathname()
    const [number, setNumber] = useState(DEFAULT_NUMBER)
    const [pageUrl, setPageUrl] = useState("")

    useEffect(() => {
        const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
        fetch(`${rawApiUrl.replace("localhost", "127.0.0.1")}/api/footer-settings`)
            .then(res => (res.ok ? res.json() : null))
            .then(data => { if (data?.phone_number) setNumber(data.phone_number) })
            .catch(() => { /* keep default */ })
    }, [])

    // Include the page the customer is on, so product questions come with the product link
    useEffect(() => { setPageUrl(window.location.href) }, [pathname])

    const digits = number.replace(/[^\d]/g, "")
    if (!digits) return null
    const text = encodeURIComponent(pageUrl ? `${GREETING}\n${pageUrl}` : GREETING)
    const href = `https://wa.me/${digits}?text=${text}`

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            title="Chat with us on WhatsApp"
            className="group fixed z-40 right-4 bottom-[calc(92px+env(safe-area-inset-bottom))] md:right-6 md:bottom-6 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-[0_10px_25px_rgba(37,211,102,0.45)] hover:scale-105 hover:shadow-[0_12px_30px_rgba(37,211,102,0.6)] transition-all duration-300"
        >
            <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-40 animate-ping [animation-duration:2.5s]" aria-hidden="true" />
            <svg viewBox="0 0 32 32" className="relative w-7 h-7" fill="currentColor" aria-hidden="true">
                <path d="M16.004 3C9.38 3 4 8.38 4 15.004c0 2.117.553 4.183 1.604 6.004L4 29l8.192-1.57a11.94 11.94 0 0 0 3.812.623h.004C22.627 28.053 28 22.672 28 16.05 28 12.844 26.752 9.83 24.485 7.563A11.92 11.92 0 0 0 16.004 3zm0 21.857h-.003a9.87 9.87 0 0 1-5.03-1.378l-.36-.214-4.86.932.95-4.735-.235-.375a9.83 9.83 0 0 1-1.51-5.083c0-5.45 4.437-9.886 9.893-9.886 2.64 0 5.122 1.03 6.99 2.898a9.82 9.82 0 0 1 2.893 6.993c-.002 5.452-4.438 9.848-9.728 9.848zm5.43-7.4c-.297-.149-1.759-.868-2.032-.967-.272-.1-.47-.149-.669.149-.198.297-.768.966-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.884-.788-1.48-1.761-1.654-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.372-.025-.52-.074-.149-.668-1.612-.916-2.207-.241-.579-.486-.5-.668-.51l-.57-.01c-.198 0-.52.074-.792.372-.273.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.29.173-1.413-.074-.124-.272-.198-.57-.347z" />
            </svg>
        </a>
    )
}
