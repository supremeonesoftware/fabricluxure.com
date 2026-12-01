"use client"
import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import { ArrowUpRight, Heart, ShoppingCart, X } from 'lucide-react'
import Link from 'next/link'
import { useWishlist } from '../../context/wishlistContext'
import { useCart } from '../../context/cartContext'
import QuickAddModal from '../../components/QuickAddModal'

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Display only: "Rs. 2798/-" -> "₹2,798". Falls back to the original text if it isn't a plain number.
const formatPrice = (price?: string) => {
    const digits = (price || "").replace(/^\s*Rs\.?\s*/i, "").replace(/\/-\s*$/, "").replace(/,/g, "").trim();
    const value = Number(digits);
    if (!digits || Number.isNaN(value)) return price || "";
    return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
};

export interface ProductItem {
    id?: number;
    imgUrl: string;
    title?: string;
    price?: string;
    desc?: string;
    product_type_name?: string;
    productTypeId?: number;
    standard_size?: string;
    stock_quantity?: number;
  stitching_price?: number;
}

function Products(props: { list?: ProductItem[], className?: string }) {
    const combinedList = props.list || []
    const { isWishlisted, toggleWishlist } = useWishlist()
    const { addToCart } = useCart()

    // Selection popup states
    const [activeItem, setActiveItem] = useState<ProductItem | null>(null);
    const [showQuickAddPopup, setShowQuickAddPopup] = useState(false);

    const handleAddToCartClick = async (item: ProductItem) => {
        setActiveItem(item);
        console.log("DEBUG: products.tsx handleAddToCartClick:", item);
        const pType = (item.product_type_name || "").toLowerCase();
        const isTowel = pType === "towel" || pType === "towels" || item.title?.toLowerCase().includes("towel");

        if (isTowel) {
            // Directly add towel to cart with standard size
            const rawPriceStr = (item.price || "").replace(/[^0-9]/g, '');
            const numericPrice = parseInt(rawPriceStr, 10) || 0;

            await addToCart({
                pro_id: Number(item.id),
                quantity: 1,
                selected_meter: item.standard_size || null,
                is_custom: 0,
                pro_name: item.title,
                price: numericPrice,
                pro_img: item.imgUrl,
                cover_description: item.desc,
                pro_type_name: item.product_type_name,
      stitching_price: item.stitching_price
            });
            setActiveItem(null);
        } else {
            setShowQuickAddPopup(true);
        }
    };

    const mappedActiveItem = activeItem ? {
        pro_id: Number(activeItem.id),
        pro_name: activeItem.title || "",
        price: parseInt((activeItem.price || "").replace(/[^0-9]/g, ''), 10) || 0,
        pro_img: activeItem.imgUrl,
        cover_description: activeItem.desc,
        product_type_name: activeItem.product_type_name,
        productTypeId: activeItem.productTypeId,
        standard_size: activeItem.standard_size
    } : null;


    return (
        <div className={props.className || "grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mt-8 px-4 sm:px-8 lg:px-16 mx-auto w-full"}>
            {combinedList.map((item, i) => {
                const wishlisted = isWishlisted(Number(item.id));
                return (
                    <div key={i} className="group block relative h-full">
                        <Link href={`/productdetailviewpage?id=${item.id || 1}`} className="block h-full">
                            <div
                                className="bg-white rounded-xl overflow-hidden border border-[#0C1A3A]/8 hover:shadow-[0_18px_40px_-18px_rgba(12,26,58,0.45)] hover:-translate-y-0.5 transition-all duration-300 ease-out cursor-pointer flex flex-col h-full"
                            >
                                <div className="relative aspect-square w-full bg-[#EFE8DC] overflow-hidden shrink-0">
                                    {(item.stock_quantity === 0) && (
                                        <div className="absolute top-2.5 left-2.5 z-10 bg-[#0C1A3A]/85 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                                            Out of Stock
                                        </div>
                                    )}
                                    <Image
                                        src={item.imgUrl}
                                        alt={item.title || "product image"}
                                        fill
                                        sizes="(max-width: 1024px) 50vw, 25vw"
                                        className={`object-cover group-hover:scale-105 transition-transform duration-700 ease-out ${item.stock_quantity === 0 ? 'opacity-70' : ''}`}
                                        unoptimized
                                    />
                                    <button
                                        className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center shadow-sm transition-colors duration-200 cursor-pointer ${
                                            wishlisted
                                                ? 'bg-white text-red-500'
                                                : 'bg-white/90 text-[#0C1A3A] hover:bg-white hover:text-red-500'
                                        }`}
                                        aria-label={wishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            e.preventDefault();
                                            toggleWishlist(Number(item.id));
                                        }}
                                    >
                                        <Heart
                                            className="w-4 h-4"
                                            fill={wishlisted ? "currentColor" : "none"}
                                        />
                                    </button>
                                </div>

                                <div className="p-3 sm:p-4 flex flex-col flex-1 gap-2">
                                    {item.product_type_name && (
                                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B8902F]">
                                            {item.product_type_name}
                                        </span>
                                    )}
                                    <div className="flex justify-between items-start gap-2">
                                        <h3 className="text-[#0C1A3A] font-semibold text-sm sm:text-[15px] text-left leading-snug line-clamp-2 capitalize">
                                            {(item.title || "").toLowerCase()}
                                        </h3>
                                        <ArrowUpRight className="hidden sm:block w-4 h-4 text-[#0C1A3A]/30 group-hover:text-[#B8902F] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 shrink-0 mt-0.5" />
                                    </div>

                                    {/* Stock Badges */}
                                    {(item.stock_quantity !== undefined && item.stock_quantity !== null && item.stock_quantity > 0 && item.stock_quantity <= 10) && (
                                        <div className={`text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-full w-max ${item.stock_quantity <= 5 ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-orange-50 text-orange-600 border border-orange-200'}`}>
                                            {item.stock_quantity <= 5 ? `Hurry! Only ${item.stock_quantity} left` : `Only ${item.stock_quantity} left`}
                                        </div>
                                    )}

                                    <p className="hidden sm:block text-[#4B4B4B] font-normal text-[13px] text-left line-clamp-1 leading-relaxed overflow-hidden">
                                        {item.desc}
                                    </p>

                                    <div className="flex justify-between items-center gap-2 pt-3 mt-auto border-t border-[#0C1A3A]/8">
                                        <span className="text-[15px] sm:text-lg font-bold text-[#0C1A3A] select-none whitespace-nowrap">
                                            {formatPrice(item.price)}
                                        </span>
                                        <div className="flex items-center">
                                            <button
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] sm:text-xs font-semibold uppercase tracking-wider transition-colors duration-200 ${item.stock_quantity === 0 ? 'bg-[#0C1A3A]/10 text-[#0C1A3A]/35 cursor-not-allowed' : 'bg-[#0C1A3A] text-white hover:bg-[#B8902F] cursor-pointer'}`}
                                                aria-label="Add to Cart"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    e.preventDefault();
                                                    if (item.stock_quantity === 0) {
                                                        const toast = document.createElement('div');
                                                        toast.className = 'fixed bottom-4 right-4 bg-red-600 text-white px-6 py-3 rounded-md shadow-lg z-50 animate-bounce text-sm font-semibold tracking-wide';
                                                        toast.innerText = 'Product is currently out of stock.';
                                                        document.body.appendChild(toast);
                                                        setTimeout(() => document.body.removeChild(toast), 3000);
                                                        return;
                                                    }
                                                    handleAddToCartClick(item);
                                                }}
                                                disabled={item.stock_quantity === 0}
                                            >
                                                <ShoppingCart className="w-3.5 h-3.5" />
                                                <span className="hidden sm:inline">Add</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </div>
                )
            })}

            <QuickAddModal 
                isOpen={showQuickAddPopup}
                onClose={() => { setShowQuickAddPopup(false); setActiveItem(null); }}
                product={mappedActiveItem as any}
            />


        </div>
    )
}

export default Products
