"use client"
import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Store, Heart, ShoppingBag, UserRound } from 'lucide-react'
import { useWishlist } from '../context/wishlistContext'
import { useCart } from '../context/cartContext'

/**
 * Bottom navigation bar for phones and tablets (hidden on large screens).
 * Only links to existing pages; counts come from the same wishlist/cart context as the header.
 */
export default function MobileBottomNav() {
    const pathname = usePathname() || "/"
    const { wishlistIds } = useWishlist()
    const { cartCount } = useCart()
    const [loggedIn, setLoggedIn] = useState(false)

    // Same sign-in check as the header
    useEffect(() => {
        const checkAuth = () => setLoggedIn(!!(localStorage.getItem("token") && localStorage.getItem("user")))
        checkAuth()
        window.addEventListener("auth-change", checkAuth)
        return () => window.removeEventListener("auth-change", checkAuth)
    }, [])

    const items = [
        { label: "Home", href: "/", icon: Home, match: (p: string) => p === "/" },
        { label: "Shop", href: "/shop", icon: Store, match: (p: string) => p.startsWith("/shop") || p.startsWith("/productdetailviewpage") || p.startsWith("/search") },
        { label: "Wishlist", href: "/wishlist", icon: Heart, match: (p: string) => p.startsWith("/wishlist"), count: wishlistIds.length },
        { label: "Cart", href: "/cart", icon: ShoppingBag, match: (p: string) => p.startsWith("/cart"), count: cartCount },
        { label: "Account", href: loggedIn ? "/profile" : "/signin", icon: UserRound, match: (p: string) => p.startsWith("/profile") || p.startsWith("/signin") || p.startsWith("/wallet") },
    ]

    return (
        <>
            {/* Spacer so the footer isn't hidden behind the floating bar */}
            <div className="w-full h-[calc(88px+env(safe-area-inset-bottom))] md:hidden bg-[#061630]" aria-hidden="true" />

            <nav
                aria-label="Main"
                className="md:hidden fixed z-40 inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] rounded-full bg-white/95 backdrop-blur-md border border-[#0C1A3A]/10 shadow-[0_12px_32px_rgba(12,26,58,0.22)]"
            >
                <ul className="grid grid-cols-5 h-[64px] px-1.5">
                    {items.map(({ label, href, icon: Icon, match, count }) => {
                        const active = match(pathname)
                        return (
                            <li key={label} className="flex items-center justify-center">
                                <Link
                                    href={href}
                                    aria-current={active ? "page" : undefined}
                                    className={`relative w-full h-[52px] rounded-full flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition-colors ${active ? 'bg-[#0C1A3A] text-white' : 'text-[#0C1A3A]/60 hover:text-[#0C1A3A]'}`}
                                >
                                    <span className="relative">
                                        <Icon className="w-[21px] h-[21px]" strokeWidth={active ? 2 : 1.7} />
                                        {!!count && count > 0 && (
                                            <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#D4AF37] text-[#0C1A3A] text-[9.5px] font-bold flex items-center justify-center">
                                                {count > 99 ? "99+" : count}
                                            </span>
                                        )}
                                    </span>
                                    <span className="leading-none">{label}</span>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </nav>
        </>
    )
}
