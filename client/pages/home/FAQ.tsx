"use client"
import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Minus, ArrowRight } from 'lucide-react'
import SectionHeading from '../../components/home/SectionHeading'

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface FAQItem {
    faq_id: number;
    question: string;
    answer: string;
}

interface FAQProps {
    previewConfig?: any;
    /** How many questions to show. Leave empty to show all (full FAQ page). */
    limit?: number;
}

function FAQ({ previewConfig, limit }: FAQProps = {}) {
    const [cmsConfig, setCmsConfig] = useState<any>({
        section_name: "FREQUENTLY ASKED QUESTIONS",
        is_enabled: 1
    });

    const [faqData, setFaqData] = useState<FAQItem[]>([]);
    const [openId, setOpenId] = useState<number | null>(null);

    useEffect(() => {
        const fetchCMSConfig = async () => {
            if (previewConfig) return;
            try {
                const res = await fetch(`${API_URL}/api/home-page/faq`);
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        setCmsConfig(data.data);
                    }
                }
            } catch (error) {
                console.error("Error fetching FAQ CMS config:", error);
            }
        };

        fetchCMSConfig();
    }, [previewConfig]);

    useEffect(() => {
        const fetchFaqs = async () => {
            try {
                const res = await fetch(`${API_URL}/api/faqs`);
                const data = await res.json();
                if (res.ok && data.success) {
                    setFaqData(data.data);
                    if (data.data.length > 0) {
                        setOpenId(data.data[0].faq_id);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch FAQs:", err);
            }
        };
        fetchFaqs();
    }, []);

    const toggleFaq = (id: number) => {
        setOpenId(openId === id ? null : id)
    }

    const activeConfig = previewConfig || cmsConfig;
    const isFullPage = limit === undefined;

    // The home page section can be switched off from admin; the full FAQ page always shows.
    if (!isFullPage && activeConfig.is_enabled === 0 && !previewConfig) {
        return null;
    }

    const visibleFaqs = isFullPage ? faqData : faqData.slice(0, limit);
    const hasMore = !isFullPage && faqData.length > visibleFaqs.length;

    return (
        <section className='bg-white px-4 sm:px-8 lg:px-16 py-14 md:py-20 w-full'>
            <div className='max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-10 lg:gap-16 items-start'>
                <div className='lg:sticky lg:top-28 text-center lg:text-left flex flex-col items-center lg:items-start'>
                    <SectionHeading eyebrow="Need Help?" title={activeConfig.section_name} align="responsive" />
                    <p className='mt-5 text-[#4B4B4B] text-sm sm:text-base leading-relaxed max-w-sm'>
                        Quick answers about our fabrics, sizing, orders and delivery. Can&apos;t find what you need? We&apos;re happy to help.
                    </p>
                    <div className='mt-7 flex flex-wrap justify-center lg:justify-start gap-3'>
                        {!isFullPage && (
                            <Link
                                href="/faqs"
                                className='inline-flex items-center gap-2 rounded-full bg-[#0C1A3A] px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-white hover:bg-[#1A2E5A] transition-colors'
                            >
                                {hasMore ? `View All ${faqData.length} FAQs` : 'View All FAQs'} <ArrowRight size={16} />
                            </Link>
                        )}
                        <Link
                            href="/contact"
                            className='inline-flex items-center gap-2 rounded-full border border-[#0C1A3A]/20 px-6 py-3 text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#0C1A3A] hover:border-[#B8902F] hover:text-[#B8902F] transition-colors'
                        >
                            Contact Us
                        </Link>
                    </div>
                </div>

                <div className='flex flex-col gap-3'>
                    {visibleFaqs.map((faq, i) => {
                        const isOpen = openId === faq.faq_id
                        return (
                            <div
                                key={faq.faq_id}
                                className={`rounded-xl border transition-colors duration-300 ${isOpen ? 'bg-[#F8F4EC] border-[#B8902F]/30' : 'bg-white border-[#0C1A3A]/10 hover:border-[#0C1A3A]/25'}`}
                            >
                                <button
                                    type="button"
                                    onClick={() => toggleFaq(faq.faq_id)}
                                    className='w-full flex items-center gap-4 p-4 sm:p-5 text-left cursor-pointer'
                                    aria-expanded={isOpen}
                                >
                                    <span className='font-instrumentserif text-xl text-[#B8902F] w-7 shrink-0'>
                                        {String(i + 1).padStart(2, '0')}
                                    </span>
                                    <span className='flex-1 text-sm sm:text-base font-semibold text-[#0C1A3A]'>
                                        {faq.question}
                                    </span>
                                    <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center transition-colors ${isOpen ? 'bg-[#0C1A3A] text-white' : 'bg-[#F8F4EC] text-[#0C1A3A]'}`}>
                                        {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                                    </span>
                                </button>
                                <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                                    <div className='overflow-hidden'>
                                        <p className='px-4 sm:px-5 pb-5 pl-[60px] sm:pl-[64px] text-sm sm:text-base text-[#4B4B4B] leading-relaxed whitespace-pre-line'>
                                            {faq.answer}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}

export default FAQ
