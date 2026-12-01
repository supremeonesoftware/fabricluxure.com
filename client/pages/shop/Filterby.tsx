"use client"
import React from 'react'
import Image from 'next/image'
import { X } from 'lucide-react'
import { Category, ProductType } from './shop'

interface FilterbyProps {
    selectedProductTypeId?: number | null;
    onProductTypeIdChange?: (id: number | null) => void;
    productTypes?: ProductType[];
    selectedCategory?: Category | null;
    onCategorySelect?: (cat: Category | null) => void;
    visibleCategories?: Category[];
}

function Filterby({
    selectedProductTypeId = null,
    onProductTypeIdChange = () => { },
    productTypes = [],
    selectedCategory = null,
    onCategorySelect = () => { },
    visibleCategories = []
}: FilterbyProps) {

    // Helper to handle category click (unselects if clicked again)
    const handleCategoryClick = (cat: Category) => {
        if (selectedCategory?.id === cat.id) {
            onCategorySelect(null);
        } else {
            onCategorySelect(cat);
        }
    };

    const typeTabs: { id: number | null; name: string }[] = [{ id: null, name: "All" }, ...productTypes];

    return (
        <div className='w-full mt-8'>
            {/* Product type tabs (same choices as the old dropdown) */}
            <div className='px-4 sm:px-8 lg:px-16'>
                <div role="tablist" aria-label="Product type" className='-mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto no-scrollbar'>
                    {typeTabs.map((type) => {
                        const isActive = selectedProductTypeId === type.id;
                        return (
                            <button
                                key={type.id ?? "all"}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => onProductTypeIdChange(type.id)}
                                className={`shrink-0 px-5 py-2 rounded-full text-xs sm:text-sm font-semibold uppercase tracking-wider border transition-all duration-200 cursor-pointer
                                    ${isActive
                                        ? 'bg-[#0C1A3A] text-white border-[#0C1A3A] shadow-md'
                                        : 'bg-white text-[#0C1A3A] border-[#0C1A3A]/12 hover:border-[#B8902F] hover:text-[#B8902F]'}`}
                            >
                                {type.name}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Categories: swipeable row, tap to filter, tap again to clear */}
            {visibleCategories.length > 0 && (
                <div className='mt-6 px-4 sm:px-8 lg:px-16'>
                    <div className='flex items-center justify-between gap-3'>
                        <h2 className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#4B4B4B]">
                            Shop By Category
                        </h2>
                        {selectedCategory && (
                            <button
                                type="button"
                                onClick={() => onCategorySelect(null)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-[#B8902F] hover:text-[#0C1A3A] transition-colors cursor-pointer"
                            >
                                <X className="w-3.5 h-3.5" /> Clear category
                            </button>
                        )}
                    </div>
                    <div className='mt-3 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-3 overflow-x-auto no-scrollbar snap-x pb-1'>
                        {visibleCategories.map((cat) => {
                            const isSelected = selectedCategory?.id === cat.id;
                            return (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() => handleCategoryClick(cat)}
                                    aria-pressed={isSelected}
                                    className={`group snap-start shrink-0 w-[132px] sm:w-[150px] rounded-xl overflow-hidden text-left border transition-all duration-200 cursor-pointer
                                        ${isSelected
                                            ? 'border-[#0C1A3A] ring-2 ring-[#B8902F]/60 bg-[#0C1A3A]'
                                            : 'border-[#0C1A3A]/10 bg-white hover:border-[#B8902F]/60 hover:-translate-y-0.5'}`}
                                >
                                    <div className="relative w-full aspect-[4/3] bg-[#EFE8DC] overflow-hidden">
                                        <Image
                                            src={cat.imgUrl}
                                            alt={cat.name}
                                            fill
                                            sizes="150px"
                                            className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105 select-none pointer-events-none"
                                            unoptimized
                                        />
                                    </div>
                                    <span className={`block px-3 py-2 text-[11px] sm:text-xs font-semibold leading-tight line-clamp-2 ${isSelected ? 'text-white' : 'text-[#0C1A3A]'}`}>
                                        {cat.name}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}

export default Filterby;
