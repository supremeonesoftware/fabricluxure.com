"use client"
import React, { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import Products from './products';
import WhereComfortMeets from '../../components/WhereComfortMeets';
import Filterby from './Filterby';

export interface ProductType {
    id: number;
    name: string;
}

export interface Category {
    id: number;
    productTypeId: number;
    name: string;
    imgUrl: string;
}

export interface Product {
    id: number;
    categoryId: number;
    productTypeId: number;
    title: string;
    imgUrl: string;
    price: string;
    desc: string;
    product_type_name?: string;
    stock_quantity?: number;
}

export interface ProductType {
    id: number;
    name: string;
}

export interface Category {
    id: number;
    productTypeId: number;
    name: string;
    imgUrl: string;
}

export interface Product {
    id: number;
    categoryId: number;
    productTypeId: number;
    title: string;
    imgUrl: string;
    price: string;
    desc: string;
    product_type_name?: string;
    stock_quantity?: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const resolveImageUrl = (img: string) => {
    if (!img) return "/images/shop/category.webp";
    if (img.startsWith("/uploads")) {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || (typeof window !== "undefined" ? `http://${window.location.hostname}:5000` : "http://localhost:5000");
        return `${baseUrl}${img}`;
    }
    return img;
};

function Shop() {
    const searchParams = useSearchParams();

    const [productTypes, setProductTypes] = useState<ProductType[]>([]);
    const [selectedProductTypeId, setSelectedProductTypeId] = useState<number | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [searchQuery, setSearchQuery] = useState<string>("");

    const [categories, setCategories] = useState<Category[]>([]);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const gridTopRef = useRef<HTMLDivElement>(null); // results bar, scrolled to when the page changes
    const [pageSize, setPageSize] = useState(24);

    // Responsive pageSize handler
    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth < 640) {
                setPageSize(8); // Mobile (4 before banner, 4 after)
            } else if (window.innerWidth < 1024) {
                setPageSize(16); // Tablet (8 before banner, 8 after)
            } else {
                setPageSize(24); // Desktop (12 before banner, 12 after)
            }
        };
        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    // Save scroll position in real-time
    useEffect(() => {
        const handleScroll = () => {
            sessionStorage.setItem("shop_scroll_y", window.scrollY.toString());
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Save current page to sessionStorage whenever it changes
    useEffect(() => {
        if (typeof window !== "undefined") {
            sessionStorage.setItem("shop_current_page", currentPage.toString());
        }
    }, [currentPage]);

    // Fetch dynamic categories and products
    useEffect(() => {
        const fetchShopData = async () => {
            try {
                const typeRes = await fetch(`${API_URL}/api/product-types`);
                const typeData = await typeRes.json();

                const catRes = await fetch(`${API_URL}/api/product-categories`);
                const catData = await catRes.json();

                const prodRes = await fetch(`${API_URL}/api/products`);
                const prodData = await prodRes.json();

                if (typeRes.ok && typeData.success && catRes.ok && catData.success && prodRes.ok && prodData.success) {
                    const mappedTypes = (typeData.data || [])
                        .filter((t: any) => t.is_active !== 0)
                        .map((t: any) => ({
                            id: t.pro_type_id,
                            name: t.product_type
                        }));
                    setProductTypes(mappedTypes);

                    const mappedCats = (catData.data || [])
                        .filter((c: any) => c.is_active !== 0)
                        .map((c: any) => ({
                            id: c.cat_id,
                            productTypeId: c.pro_type_id,
                            name: c.category_name,
                            imgUrl: resolveImageUrl(c.category_img)
                        }));


                    const mappedProds = (prodData.data || [])
                        .filter((p: any) => p.is_active !== 0)
                        .map((p: any) => ({
                            id: p.pro_id,
                            categoryId: p.cat_id,
                            productTypeId: p.pro_type_id,
                            title: p.pro_name,
                            imgUrl: resolveImageUrl(p.pro_img),
                            price: `Rs. ${p.price}/-`,
                            desc: p.cover_description || "",
                            product_type_name: p.product_type_name,
                            standard_size: p.standard_size,
                            stock_quantity: p.stock_quantity
                        }));

                    setCategories(mappedCats);
                    setProducts(mappedProds);
                }
            } catch (err) {
                console.error("Failed to load Shop page data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchShopData();
    }, []);

    // Restore filters, page number and scroll position on back/reload navigation
    useEffect(() => {
        if (loading) return;

        const savedType = sessionStorage.getItem("shop_product_type");
        const savedCategory = sessionStorage.getItem("shop_selected_category");
        const savedPage = sessionStorage.getItem("shop_current_page");
        const isBreadcrumbNav = sessionStorage.getItem("shop_breadcrumb_nav") === "true";

        const navigationEntries = performance.getEntriesByType("navigation");
        const navType = navigationEntries[0] ? (navigationEntries[0] as any).type : "";

        if (navType === "back_forward" || navType === "reload" || isBreadcrumbNav) {
            if (isBreadcrumbNav) {
                sessionStorage.removeItem("shop_breadcrumb_nav");
            }
            if (savedType) {
                if (savedType === "All") {
                    setSelectedProductTypeId(null);
                } else {
                    const parsedId = parseInt(savedType, 10);
                    if (!isNaN(parsedId)) {
                        setSelectedProductTypeId(parsedId);
                    }
                }
            }
            if (savedCategory) {
                try {
                    setSelectedCategory(JSON.parse(savedCategory));
                } catch (e) { }
            }
            // Restore page number (skip for breadcrumb nav which always resets to 1)
            if (savedPage && !isBreadcrumbNav) {
                const parsedPage = parseInt(savedPage, 10);
                if (!isNaN(parsedPage) && parsedPage > 1) {
                    setCurrentPage(parsedPage);
                }
            }

            const savedScrollY = sessionStorage.getItem("shop_scroll_y");
            if (savedScrollY && !isBreadcrumbNav) {
                const timer = setTimeout(() => {
                    window.scrollTo({
                        top: parseInt(savedScrollY, 10),
                        behavior: "auto"
                    });
                }, 80);
                return () => clearTimeout(timer);
            }
        } else {
            // Fresh navigation — clear all persisted shop state
            sessionStorage.removeItem("shop_product_type");
            sessionStorage.removeItem("shop_selected_category");
            sessionStorage.removeItem("shop_scroll_y");
            sessionStorage.removeItem("shop_current_page");
            sessionStorage.removeItem("shop_nav_product_ids");
        }
    }, [loading]);

    // Apply URL Parameters (search, productType, category)
    useEffect(() => {
        if (loading || !searchParams) return; // Wait until data is loaded and searchParams is available

        let shouldUpdate = false;

        const qSearch = searchParams.get('search');
        if (qSearch !== null) {
            setSearchQuery(qSearch.toLowerCase());
            shouldUpdate = true;
        } else {
            setSearchQuery("");
        }

        const qProductType = searchParams.get('productType');
        if (qProductType !== null) {
            const parsed = parseInt(qProductType, 10);
            if (!isNaN(parsed) && parsed !== selectedProductTypeId) {
                setSelectedProductTypeId(parsed);
                shouldUpdate = true;
            }
        }

        const qCategory = searchParams.get('category');
        if (qCategory !== null) {
            const parsed = parseInt(qCategory, 10);
            if (!isNaN(parsed)) {
                const cat = categories.find(c => c.id === parsed);
                if (cat && cat.id !== selectedCategory?.id) {
                    setSelectedCategory(cat);
                    // Also auto-select its parent product type to match UI state correctly
                    setSelectedProductTypeId(cat.productTypeId);
                    shouldUpdate = true;
                }
            }
        }

        if (shouldUpdate) {
            setCurrentPage(1);
        }
    }, [searchParams, loading, categories]);

    const handleProductTypeChange = (typeId: number | null) => {
        setSelectedProductTypeId(typeId);
        setSelectedCategory(null); // Reset category selection
        setCurrentPage(1); // Reset pagination
        if (typeof window !== "undefined") {
            sessionStorage.setItem("shop_product_type", typeId === null ? "All" : typeId.toString());
            sessionStorage.removeItem("shop_selected_category");
        }
    };

    const handleCategorySelect = (cat: Category | null) => {
        setSelectedCategory(cat);
        setCurrentPage(1); // Reset pagination
        if (typeof window !== "undefined") {
            if (cat) {
                sessionStorage.setItem("shop_selected_category", JSON.stringify(cat));
            } else {
                sessionStorage.removeItem("shop_selected_category");
            }
        }
    };

    // Filter categories to show in carousel
    const visibleCategories = categories.filter((cat) => {
        if (selectedProductTypeId === null) return true;
        return cat.productTypeId === selectedProductTypeId;
    });

    // Filter products list below
    const filteredProducts = products.filter((prod) => {
        // 1. Search Query Filter
        if (searchQuery) {
            const matchesTitle = prod.title.toLowerCase().includes(searchQuery);
            const matchesDesc = prod.desc.toLowerCase().includes(searchQuery);
            const matchesTypeName = prod.product_type_name?.toLowerCase().includes(searchQuery);

            // If it doesn't match any of the text fields, filter it out
            if (!matchesTitle && !matchesDesc && !matchesTypeName) {
                return false;
            }
        }

        // 2. Category Filter
        if (selectedCategory) {
            return prod.categoryId === selectedCategory.id;
        }

        // 3. Product Type Filter
        if (selectedProductTypeId !== null) {
            return prod.productTypeId === selectedProductTypeId;
        }

        return true;
    });

    // Grouping: Sort filteredProducts if selectedProductTypeId is null (the ALL filter)
    if (selectedProductTypeId === null) {
        filteredProducts.sort((a, b) => {
            const indexA = productTypes.findIndex(t => t.id === a.productTypeId);
            const indexB = productTypes.findIndex(t => t.id === b.productTypeId);
            const posA = indexA === -1 ? 9999 : indexA;
            const posB = indexB === -1 ? 9999 : indexB;
            return posA - posB;
        });
    }

    const totalProductsCount = filteredProducts.length;
    const totalPages = Math.max(1, Math.ceil(totalProductsCount / pageSize));
    const activePage = Math.min(currentPage, totalPages);

    const startIndex = (activePage - 1) * pageSize;
    const paginatedProducts = filteredProducts.slice(startIndex, startIndex + pageSize);

    // Always keep the nav ID list in sync so ProductViewHero can do Prev/Next
    // (uses the full filtered list, not just the current page)
    if (typeof window !== "undefined" && filteredProducts.length > 0) {
        sessionStorage.setItem("shop_nav_product_ids", JSON.stringify(filteredProducts.map(p => p.id)));
    }

    const halfSize = Math.ceil(pageSize / 2);
    const firstHalfProducts = paginatedProducts.slice(0, halfSize);
    const secondHalfProducts = paginatedProducts.slice(halfSize);

    // Compute dynamic heading
    const getHeading = () => {
        if (selectedCategory) {
            return selectedCategory.name;
        }
        if (selectedProductTypeId === null) return "All Products";
        const activeType = productTypes.find(t => t.id === selectedProductTypeId);
        return activeType ? activeType.name : "All Products";
    };

    // Page buttons with "…" gaps when there are many pages
    const pageNumbers: (number | "gap")[] = (() => {
        if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
        const set = new Set([1, totalPages, activePage - 1, activePage, activePage + 1]);
        const list = [...set].filter(p => p >= 1 && p <= totalPages).sort((a, b) => a - b);
        const out: (number | "gap")[] = [];
        list.forEach((p, i) => { if (i > 0 && p - (list[i - 1] as number) > 1) out.push("gap"); out.push(p); });
        return out;
    })();

    const goToPage = (page: number) => {
        setCurrentPage(page);
        gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    if (loading) {
        return (
            <div className='bg-[#F8F4EC] py-14 md:py-20 w-full font-sans min-h-[600px] px-4 sm:px-8 lg:px-16'>
                <div className='max-w-7xl mx-auto'>
                    <div className='h-3 w-24 bg-[#0C1A3A]/10 rounded-full animate-pulse' />
                    <div className='mt-4 h-9 w-64 bg-[#0C1A3A]/10 rounded-lg animate-pulse' />
                    <div className='mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5'>
                        {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className='aspect-square rounded-xl bg-[#0C1A3A]/[0.06] animate-pulse' />
                        ))}
                    </div>
                    <p className="sr-only">Loading shop catalog…</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className='bg-[#F8F4EC] py-12 md:py-16 w-full flex flex-col items-center justify-center overflow-hidden font-sans'>
                <div className='w-full flex flex-col'>
                    <div className='px-4 sm:px-8 lg:px-16'>
                        <div className='flex items-center gap-3'>
                            <span className='h-px w-10 bg-[#B8902F]/50' />
                            <span className='text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-[#B8902F]'>Shop</span>
                        </div>
                        <h1 className="mt-3 font-instrumentserif text-3xl sm:text-4xl lg:text-5xl text-[#0C1A3A] leading-tight">
                            {getHeading()}
                        </h1>
                    </div>
                    <Filterby
                        selectedProductTypeId={selectedProductTypeId}
                        onProductTypeIdChange={handleProductTypeChange}
                        productTypes={productTypes}
                        selectedCategory={selectedCategory}
                        onCategorySelect={handleCategorySelect}
                        visibleCategories={visibleCategories}
                    />
                    {/* Results bar: breadcrumb (click to step back) + count */}
                    <div ref={gridTopRef} className='scroll-mt-28 mt-8 mx-4 sm:mx-8 lg:mx-16 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-white border border-[#0C1A3A]/8 px-4 sm:px-5 py-3'>
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#4B4B4B] min-w-0">
                            {(selectedProductTypeId !== null || selectedCategory !== null) ? (
                                <>
                                    <span
                                        onClick={() => {
                                            if (selectedCategory !== null) {
                                                handleCategorySelect(null);
                                            } else {
                                                handleProductTypeChange(null);
                                            }
                                        }}
                                        className="hover:text-[#B8902F] cursor-pointer transition-colors underline-offset-4 hover:underline"
                                    >
                                        {selectedProductTypeId !== null ? (productTypes.find(t => t.id === selectedProductTypeId)?.name || "All") : "All"}
                                    </span>
                                    {selectedCategory && (
                                        <>
                                            <span className="select-none text-[#0C1A3A]/25">/</span>
                                            <span className="text-[#0C1A3A] font-semibold select-none truncate">
                                                {selectedCategory.name}
                                            </span>
                                        </>
                                    )}
                                </>
                            ) : (
                                <span className="text-[#0C1A3A] font-semibold">All Products</span>
                            )}
                        </div>
                        <span className="text-xs sm:text-sm text-[#4B4B4B] shrink-0">
                            Showing <span className="font-semibold text-[#0C1A3A]">{paginatedProducts.length}</span> of <span className="font-semibold text-[#0C1A3A]">{totalProductsCount}</span> products
                        </span>
                    </div>
                    {firstHalfProducts.length > 0 ? (
                        <Products list={firstHalfProducts} />
                    ) : (
                        <div className="mx-4 sm:mx-8 lg:mx-16 mt-8 rounded-xl border border-dashed border-[#0C1A3A]/15 bg-white/60 py-14 text-center">
                            <p className="font-instrumentserif text-2xl text-[#0C1A3A]">No products found</p>
                            <p className="mt-2 text-sm text-[#4B4B4B]">Try another category or view all products.</p>
                            {(selectedProductTypeId !== null || selectedCategory !== null) && (
                                <button
                                    type="button"
                                    onClick={() => handleProductTypeChange(null)}
                                    className="mt-5 inline-flex rounded-full bg-[#0C1A3A] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#B8902F] transition-colors cursor-pointer"
                                >
                                    View All Products
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Where Comfort Meets Character Banner */}
            {firstHalfProducts.length > 0 && (
                <WhereComfortMeets />
            )}

            {/* Second half of products grid */}
            {secondHalfProducts.length > 0 && (
                <div className='bg-[#F8F4EC] pt-4 pb-2 w-full flex flex-col items-center justify-center overflow-hidden font-sans'>
                    <div className='w-full flex flex-col'>
                        <Products list={secondHalfProducts} />
                    </div>
                </div>
            )}

            {/* Pagination */}
            <div className='bg-[#F8F4EC] pb-14 md:pb-20 w-full font-sans'>
                {totalPages > 1 ? (
                    <nav aria-label="Product pages" className="px-4 sm:px-8 lg:px-16 pt-10 flex flex-col items-center gap-3">
                        <div className='flex items-center gap-1.5 sm:gap-2'>
                            <button
                                type='button'
                                disabled={activePage === 1}
                                onClick={() => goToPage(Math.max(1, activePage - 1))}
                                className='w-10 h-10 rounded-full flex items-center justify-center border border-[#0C1A3A]/15 bg-white text-[#0C1A3A] transition-colors hover:bg-[#0C1A3A] hover:text-white disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-[#0C1A3A] cursor-pointer'
                                aria-label="Previous page"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            {pageNumbers.map((p, i) => p === "gap" ? (
                                <span key={`gap-${i}`} className="w-6 text-center text-[#0C1A3A]/40 select-none">…</span>
                            ) : (
                                <button
                                    key={p}
                                    type="button"
                                    onClick={() => goToPage(p)}
                                    aria-current={p === activePage ? "page" : undefined}
                                    className={`min-w-10 h-10 px-3 rounded-full text-sm font-semibold transition-colors cursor-pointer ${p === activePage ? 'bg-[#0C1A3A] text-white' : 'bg-white border border-[#0C1A3A]/15 text-[#0C1A3A] hover:border-[#B8902F] hover:text-[#B8902F]'}`}
                                >
                                    {p}
                                </button>
                            ))}
                            <button
                                type='button'
                                disabled={activePage === totalPages}
                                onClick={() => goToPage(Math.min(totalPages, activePage + 1))}
                                className='w-10 h-10 rounded-full flex items-center justify-center border border-[#0C1A3A]/15 bg-white text-[#0C1A3A] transition-colors hover:bg-[#0C1A3A] hover:text-white disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-[#0C1A3A] cursor-pointer'
                                aria-label="Next page"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                        <p className='text-xs uppercase tracking-wider text-[#4B4B4B]'>
                            Page {activePage} of {totalPages}
                        </p>
                    </nav>
                ) : null}
            </div>
        </>
    )
}

export default Shop;
