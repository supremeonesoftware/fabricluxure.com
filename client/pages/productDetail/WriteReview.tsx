"use client"
import React, { useState, useEffect, useRef, useCallback } from 'react'
import { ArrowUpRight, Star, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { toast } from 'react-hot-toast'
import SectionHeading from '../../components/home/SectionHeading'

interface Review {
    review_id: number;
    customer_name: string;
    rating: number;
    review_message: string;
    created_at: string;
    user_id: number | null;
}

const SLIDE_DURATION = 5000

function useVisibleSlides() {
    const [count, setCount] = useState(3) // Always 3 on server to match initial render
    
    useEffect(() => {
        const getCount = () => {
            if (typeof window === 'undefined') return 3
            if (window.innerWidth < 768) return 1
            if (window.innerWidth < 1024) return 2
            return 3
        }
        
        setCount(getCount())
        
        const handler = () => setCount(getCount())
        window.addEventListener('resize', handler)
        return () => window.removeEventListener('resize', handler)
    }, [])
    return count
}

function WriteReview() {
    const searchParams = useSearchParams()
    const productId = searchParams?.get('id')

    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

    // Reviews State
    const [reviews, setReviews] = useState<Review[]>([])
    const [averageRating, setAverageRating] = useState<number>(0)
    const [totalReviews, setTotalReviews] = useState<number>(0)
    const [loadingReviews, setLoadingReviews] = useState<boolean>(true)

    // Form State
    const [rating, setRating] = useState(0)
    const [hoverRating, setHoverRating] = useState(0)
    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [email, setEmail] = useState('')
    const [message, setMessage] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isFormOpen, setIsFormOpen] = useState(false) // "Write a Review" modal

    // Modal: close on Escape, stop the page scrolling behind it
    useEffect(() => {
        if (!isFormOpen) return
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsFormOpen(false) }
        const prevOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        window.addEventListener('keydown', onKey)
        return () => {
            window.removeEventListener('keydown', onKey)
            document.body.style.overflow = prevOverflow
        }
    }, [isFormOpen])

    // Carousel State
    const visibleSlides = useVisibleSlides()
    const [currentIndex, setCurrentIndex] = useState(0)
    const [progress, setProgress] = useState(0)
    const [isHovered, setIsHovered] = useState(false)
    const [direction, setDirection] = useState<'next' | 'prev' | null>(null)

    const rafRef = useRef<number | null>(null)
    const startTimeRef = useRef<number>(0)
    const pausedProgRef = useRef<number>(0)
    
    const isCarousel = reviews.length > 5;

    const fetchReviews = async () => {
        if (!productId) return;
        setLoadingReviews(true);
        try {
            const res = await fetch(`${API_URL}/api/reviews/product/${productId}`);
            const data = await res.json();
            if (data.success) {
                setReviews(data.reviews || []);
                setAverageRating(data.average_rating || 0);
                setTotalReviews(data.total_reviews || 0);
            }
        } catch (error) {
            console.error("Failed to load reviews", error);
        } finally {
            setLoadingReviews(false);
        }
    }

    useEffect(() => {
        fetchReviews();
    }, [productId])

    const cancelRaf = useCallback(() => {
        if (rafRef.current !== null) {
            cancelAnimationFrame(rafRef.current)
            rafRef.current = null
        }
    }, [])

    const goTo = useCallback((next: number, dir: 'next' | 'prev') => {
        cancelRaf()
        setProgress(0)
        pausedProgRef.current = 0
        setDirection(dir)
        setCurrentIndex(next)
    }, [cancelRaf])

    const handlePrev = () => {
        if (!isCarousel) return;
        const nextIndex = (currentIndex - 1 + reviews.length) % reviews.length
        goTo(nextIndex, 'prev')
    }

    const handleNext = () => {
        if (!isCarousel) return;
        const nextIndex = (currentIndex + 1) % reviews.length
        goTo(nextIndex, 'next')
    }

    // Auto-advance loop config
    useEffect(() => {
        if (!isCarousel) return; // No auto slide if <= 5
        if (isHovered) {
            cancelRaf()
            return
        }

        startTimeRef.current = performance.now() - (pausedProgRef.current / 100) * SLIDE_DURATION

        const loop = (now: number) => {
            const elapsed = now - startTimeRef.current
            const pct = Math.min((elapsed / SLIDE_DURATION) * 100, 100)

            setProgress(pct)
            pausedProgRef.current = pct

            if (elapsed >= SLIDE_DURATION) {
                pausedProgRef.current = 0
                setDirection('next')
                setCurrentIndex(prev => (prev + 1) % reviews.length)
                return
            }
            rafRef.current = requestAnimationFrame(loop)
        }

        rafRef.current = requestAnimationFrame(loop)
        return cancelRaf
    }, [currentIndex, isHovered, cancelRaf, isCarousel, reviews.length])

    useEffect(() => {
        if (!isHovered) {
            pausedProgRef.current = 0
            setProgress(0)
        }
    }, [currentIndex, isHovered])

    // Generate precisely what needs to be shown using wrapping mathematics
    const getVisibleIndices = () => {
        if (reviews.length === 0) return [];
        
        if (!isCarousel) {
            return Array.from({length: reviews.length}, (_, i) => i);
        }

        const indices: number[] = []
        // Center shift matching calculation
        const offset = Math.floor(visibleSlides / 2); // for 5 slides, offset is 2. For 3, offset is 1. For 1, offset is 0.
        for (let i = -offset; i < visibleSlides - offset; i++) {
            indices.push((currentIndex + i + reviews.length) % reviews.length)
        }
        return indices
    }

    const visibleIndices = getVisibleIndices()
    const slideWidthPct = isCarousel ? (100 / visibleSlides) : (100 / Math.max(reviews.length, 3));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!productId) {
            toast.error("Product ID not found.");
            return;
        }
        if (rating === 0) {
            toast.error("Please select a rating.");
            return;
        }
        if (!name.trim() || !email.trim() || !message.trim()) {
            toast.error("Please fill in all required fields.");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch(`${API_URL}/api/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    product_id: productId,
                    customer_name: name,
                    customer_email: email,
                    customer_mobile: phone,
                    rating: rating,
                    review_message: message
                })
            });
            const data = await res.json();
            
            if (data.success) {
                toast.success("Review submitted successfully!");
                // Clear form
                setRating(0);
                setName('');
                setPhone('');
                setEmail('');
                setMessage('');
                
                // Refresh reviews
                fetchReviews();
                setIsFormOpen(false);
            } else {
                toast.error(data.error || "Failed to submit review.");
            }
        } catch (error) {
            console.error("Error submitting review:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <>
            {/* CAROUSEL SECTION */}
            <section className='bg-white px-4 sm:px-8 md:px-12 lg:px-16 py-14 md:py-20 w-full flex flex-col items-center justify-center font-sans overflow-hidden'>
                <div className='max-w-7xl w-full flex flex-col items-center'>

                    <SectionHeading eyebrow="What Buyers Say" title="Customer Reviews" className='mb-10 md:mb-12' /><h2 className='sr-only'>
                        ( Customer Reviews )
                    </h2>

                    {loadingReviews ? (
                        <div className="text-[#0C1A3A]/50 animate-pulse text-center py-8 min-h-[200px] flex items-center justify-center">Loading reviews...</div>
                    ) : reviews.length === 0 ? (
                        <div className="bg-[#F8F4EC] p-8 sm:p-10 rounded-2xl text-center border border-[#0C1A3A]/10 w-full max-w-2xl my-4">
                            <h3 className="text-3xl text-[#0C1A3A] mb-2 font-instrumentserif">No Reviews Yet</h3>
                            <p className="text-[#4B4B4B] text-base">Be the first to review this product.</p>
                        </div>
                    ) : (
                        <>
                            {/* Summary Stats Overlay */}
                            <div className="mb-8 text-center flex flex-col items-center gap-2">
                                <div className="text-6xl font-instrumentserif text-[#0C1A3A] leading-none">{averageRating}</div>
                                <div className="flex">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <Star key={star} className={`w-5 h-5 ${star <= Math.round(averageRating) ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-[#0C1A3A]/15'}`} />
                                    ))}
                                </div>
                                <span className="text-[#4B4B4B] text-sm mt-1">{totalReviews} {totalReviews === 1 ? 'Review' : 'Reviews'}</span>
                            </div>

                            <div className='w-full relative min-h-[260px] sm:min-h-[320px] lg:min-h-[340px] mb-6'>
                                <div className={`w-full h-full flex ${isCarousel ? 'justify-center' : 'justify-center flex-wrap'} items-center gap-4 relative`}>
                                    {visibleIndices.map((originalIdx, positionIdx) => {
                                        const item = reviews[originalIdx]
                                        
                                        // If static (<=5), all are active. If carousel, only the center is active.
                                        const activeIndex = Math.floor(visibleSlides / 2);
                                        const isActive = isCarousel ? (positionIdx === activeIndex) : true;

                                        return (
                                            <div
                                                key={`carousel-card-${positionIdx}-${originalIdx}`}
                                                onMouseEnter={() => isActive && isCarousel && setIsHovered(true)}
                                                onMouseLeave={() => setIsHovered(false)}
                                                className='shrink-0 transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] group w-[260px] sm:w-[340px] lg:w-[380px]'
                                                style={{
                                                    animation: (isCarousel && direction) ? `slideFadeIn 600ms ease forwards` : 'none'
                                                }}
                                                aria-hidden={!isActive}
                                            >
                                                <div className={`
                                                    rounded-xl pt-5 sm:pt-8 lg:pt-10 px-0 pb-0
                                                    flex flex-col justify-between relative overflow-hidden
                                                    transition-all ease-in-out duration-500 select-none
                                                    h-[240px] sm:h-[300px] lg:h-[320px] w-full mx-auto
                                                    ${isActive
                                                        ? 'scale-100 opacity-100 z-20 group-hover:-translate-y-1 group-hover:shadow-[0_16px_36px_-16px_rgba(12,26,58,0.35)]'
                                                        : 'scale-95 opacity-50 pointer-events-none'
                                                    }
                                                `}
                                                style={isActive
                                                    ? {
                                                        background: '#F8F4EC',
                                                        border: '1px solid rgba(184,144,47,0.45)',
                                                        boxShadow: '0 10px 30px -18px rgba(12,26,58,0.35)'
                                                      }
                                                    : {
                                                        background: '#F8F4EC',
                                                        border: '1px solid rgba(12,26,58,0.08)'
                                                      }
                                                }
                                                >
                                                    <div className='px-5 sm:px-8 lg:px-10 overflow-hidden flex-1 flex flex-col justify-center'>
                                                        <div className='flex items-center gap-1 mb-4 sm:mb-6'>
                                                            {Array.from({ length: 5 }).map((_, i) => (
                                                                <Star key={i} size={16} className={i < item.rating ? 'fill-[#D4AF37] text-[#D4AF37]' : 'text-[#0C1A3A]/15'} strokeWidth={1} />
                                                            ))}
                                                        </div>
                                                        <p className={`font-instrumentserif italic text-lg sm:text-xl lg:text-2xl leading-snug transition-colors duration-200 ${isActive ? 'text-[#0C1A3A]' : 'text-[#0C1A3A]/70'} whitespace-pre-wrap line-clamp-5`}>
                                                            &ldquo;{item.review_message}&rdquo;
                                                        </p>
                                                    </div>
                                                    <div className='w-full mt-4 sm:mt-6 flex flex-col relative shrink-0'>
                                                        <div className={`w-full h-px transition-colors duration-500 ${isActive ? 'bg-[#B8902F]/30' : 'bg-[#0C1A3A]/10'}`} />
                                                        <div className='px-5 sm:px-8 lg:px-10 py-3 sm:py-4 mb-2 flex justify-between items-center gap-3'>
                                                            <span className={`text-sm sm:text-base font-semibold tracking-widest uppercase block transition-colors duration-500 ${isActive ? 'text-[#B8902F]' : 'text-[#0C1A3A]/60'}`}>
                                                                {item.customer_name}
                                                            </span>
                                                            <span className={`text-[10px] sm:text-xs tracking-wider block transition-colors duration-500 ${isActive ? 'text-[#4B4B4B]' : 'text-[#4B4B4B]/60'}`}>
                                                                {new Date(item.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                                                            </span>
                                                        </div>
                                                        {isCarousel && (
                                                            <div
                                                                className='absolute bottom-0 left-0 h-1 bg-[#D4AF37] rounded-r-xl transition-none'
                                                                style={{ width: isActive ? `${progress}%` : '0%' }}
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                            
                            {isCarousel && (
                                <div className='flex items-center gap-4 mt-2 sm:mt-4'>
                                    <button
                                        type='button'
                                        onClick={handlePrev}
                                        className='w-10 h-10 rounded-full border border-[#0C1A3A]/20 flex items-center justify-center text-[#0C1A3A] hover:text-white hover:bg-[#0C1A3A] hover:border-[#0C1A3A] transition-all active:scale-95 cursor-pointer'
                                        aria-label='Previous review'
                                    >
                                        <ChevronLeft size={16} strokeWidth={2} />
                                    </button>

                                    <div className='flex items-center gap-1.5 flex-wrap justify-center max-w-[200px] sm:max-w-none'>
                                        {reviews.map((_, i) => (
                                            <button
                                                key={i}
                                                type='button'
                                                onClick={() => goTo(i, i > currentIndex ? 'next' : 'prev')}
                                                aria-label={`Go to review ${i + 1}`}
                                                className={`rounded-full transition-all duration-300 ${i === currentIndex
                                                    ? 'w-5 h-1.5 bg-[#D4AF37]'
                                                    : 'w-1.5 h-1.5 bg-[#0C1A3A]/20 hover:bg-[#0C1A3A]/40'
                                                    }`}
                                            />
                                        ))}
                                    </div>

                                    <button
                                        type='button'
                                        onClick={handleNext}
                                        className='w-10 h-10 rounded-full border border-[#0C1A3A]/20 flex items-center justify-center text-[#0C1A3A] hover:text-white hover:bg-[#0C1A3A] hover:border-[#0C1A3A] transition-all active:scale-95 cursor-pointer'
                                        aria-label='Next review'
                                    >
                                        <ChevronRight size={16} strokeWidth={2} />
                                    </button>
                                </div>
                            )}
                        </>
                    )}

                    {/* One button opens the review form */}
                    {!loadingReviews && (
                        <button
                            type="button"
                            onClick={() => setIsFormOpen(true)}
                            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#0C1A3A] px-8 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white hover:bg-[#B8902F] transition-colors cursor-pointer"
                        >
                            <Star className="w-4 h-4" /> Write a Review
                        </button>
                    )}
                </div>

                <style jsx global>{`
                    @keyframes slideFadeIn {
                        0% { opacity: 0.3; transform: scale(0.96); }
                        100% { opacity: 1; transform: scale(1); }
                    }
                `}</style>
            </section>

            {/* WRITE REVIEW MODAL (same form, opened by the "Write a Review" button) */}
            {isFormOpen && (
            <div
                className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 font-sans"
                onClick={() => setIsFormOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-labelledby="write-review-title"
            >
                <div
                    className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        type="button"
                        onClick={() => setIsFormOpen(false)}
                        className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center text-[#0C1A3A]/60 hover:text-[#0C1A3A] hover:bg-[#0C1A3A]/5 transition-colors cursor-pointer"
                        aria-label="Close"
                    >
                        <X className="w-5 h-5" />
                    </button>
                    <div>

                        {/* Form */}
                        <div className="w-full flex flex-col p-6 sm:p-8">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#B8902F]">Share your experience</span>
                            <h2 id="write-review-title" className='mt-2 font-instrumentserif text-3xl sm:text-4xl text-[#0C1A3A] leading-tight mb-6'>
                                Write a Review
                            </h2>

                            <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full text-[#0C1A3A]">

                                {/* Interactive Star Rating Block */}
                                <div className="flex flex-wrap items-center gap-2">
                                    <label htmlFor="rating" className='text-[#0C1A3A]/70 font-semibold text-xs tracking-wide uppercase'>Your Rating :</label>
                                    <div id="rating" className="flex items-center">
                                        {[1, 2, 3, 4, 5].map((star) => {
                                            const isFilled = star <= (hoverRating || rating)
                                            return (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => setRating(star)}
                                                    onMouseEnter={() => setHoverRating(star)}
                                                    onMouseLeave={() => setHoverRating(0)}
                                                    className="text-[#0C1A3A]/70 font-medium text-xs tracking-wide transition-colors duration-200 focus:outline-none"
                                                >
                                                    <Star
                                                        className={`w-6 h-6 stroke-[1.5] cursor-pointer mr-1.5 transition-all duration-150 ${isFilled
                                                                ? 'fill-[#D4AF37] text-[#D4AF37] scale-110'
                                                                : 'text-[#0C1A3A]/25'
                                                            }`}
                                                    />
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>

                                {/* Two items shared columns aligned on tablet/desktop views */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="name" className='text-[#0C1A3A]/70 font-semibold text-xs tracking-wide uppercase'>Name *</label>
                                        <input 
                                            type="text" 
                                            placeholder="Enter your name" 
                                            id="name" 
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required
                                            className="w-full bg-white text-sm text-[#0C1A3A] rounded-lg px-4 py-3 border border-[#0C1A3A]/15 outline-none focus:border-[#B8902F] transition-all placeholder:text-[#0C1A3A]/40" 
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="phone" className='text-[#0C1A3A]/70 font-semibold text-xs tracking-wide uppercase'>Phone Number</label>
                                        <input 
                                            type="tel" 
                                            placeholder="Enter your phone number" 
                                            id="phone" 
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            className="w-full bg-white text-sm text-[#0C1A3A] rounded-lg px-4 py-3 border border-[#0C1A3A]/15 outline-none focus:border-[#B8902F] transition-all placeholder:text-[#0C1A3A]/40" 
                                        />
                                    </div>
                                </div>

                                {/* Wide block form options inputs */}
                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="email" className='text-[#0C1A3A]/70 font-semibold text-xs tracking-wide uppercase'>Email *</label>
                                    <input 
                                        type="email" 
                                        placeholder="Enter your email id" 
                                        id="email" 
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full bg-white text-sm text-[#0C1A3A] rounded-lg px-4 py-3 border border-[#0C1A3A]/15 outline-none focus:border-[#B8902F] transition-all placeholder:text-[#0C1A3A]/40" 
                                    />
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label htmlFor="message" className='text-[#0C1A3A]/70 font-semibold text-xs tracking-wide uppercase'>Message *</label>
                                    <textarea 
                                        placeholder="Type your message here..." 
                                        id="message" 
                                        rows={4} 
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        required
                                        className="w-full bg-white text-sm text-[#0C1A3A] rounded-lg px-4 py-3 border border-[#0C1A3A]/15 outline-none focus:border-[#B8902F] resize-none transition-all placeholder:text-[#0C1A3A]/40"
                                    ></textarea>
                                </div>

                                {/* Global Form Submission Interactive Frame Element */}
                                <button 
                                    type="submit" 
                                    disabled={isSubmitting}
                                    className="w-full mt-2 bg-[#0C1A3A] hover:bg-[#B8902F] text-white text-xs font-semibold tracking-widest uppercase py-3.5 px-6 rounded-full flex items-center justify-center gap-2 transition-colors duration-200 active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? 'Sending...' : 'Send'} <ArrowUpRight className="w-4 h-4 stroke-2" />
                                </button>
                            </form>
                        </div>

                    </div>
                </div>
            </div>
            )}
        </>
    )
}

export default WriteReview
