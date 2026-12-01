import React from 'react'
import { MapPin, Phone, Mail, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

function ContactInformationSection({ activeConfig }: { activeConfig: any }) {
    if (!activeConfig) return null;

    return (
        <div className="w-full">
            <h2 className="flex items-center gap-3 text-xs sm:text-sm font-semibold uppercase tracking-[0.25em] text-[#B8902F] before:content-[''] before:h-px before:w-10 before:bg-[#B8902F]/50">
                {activeConfig.small_heading || "CONTACT INFORMATION"}
            </h2>

            <h1 className='mt-4 text-left font-instrumentserif text-4xl sm:text-5xl md:text-6xl text-[#0C1A3A] mb-12 tracking-tight leading-[1.05]'>
                {activeConfig.main_heading || `Let's Start A Conversation`}
            </h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
                {[
                    { id: 1, icon: Phone, Name: "PHONE NUMBER", Value: activeConfig.phone_number || "7305015970", hoverText: "Call Us", link: `tel:${activeConfig.phone_number || '7305015970'}` },
                    { id: 2, icon: Mail, Name: "EMAIL ID", Value: activeConfig.email || "support@fabricluxure.com", hoverText: "Send a mail", link: `mailto:${activeConfig.email || 'support@fabricluxure.com'}` },
                    { id: 3, icon: MapPin, Name: "LOCATION", Value: activeConfig.address || "36/11, CHB Colony Street No-04, Tiruchengode, Namakkal-637211 Tamil Nadu.", hoverText: "Get Directions", link: activeConfig.map_url || "https://maps.app.goo.gl/TDbC7gTuZhS57MxS6" }
                ].map((item) => {
                    // Fix Google Maps redirect logic
                    let href = item.link;
                    if (item.id === 3 && !href.startsWith('http://') && !href.startsWith('https://')) {
                        href = `https://${href}`;
                    }

                    return (
                        <Link
                            href={href}
                            key={item.id}
                            className="group relative bg-white rounded-2xl p-6 cursor-pointer border border-[#0C1A3A]/10 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_20px_40px_-20px_rgba(12,26,58,0.35)] hover:border-[#B8902F]/40 block"
                            {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <item.icon className="w-4 h-4 text-[#B8902F] stroke-[1.5]" />
                                    <span className="text-sm tracking-wider font-semibold uppercase text-[#0C1A3A]">{item.Name}</span>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-[#0C1A3A]/40 group-hover:text-[#B8902F] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 stroke-[1.5]" />
                            </div>
                            <p className="text-sm sm:text-base text-[#4B4B4B] mt-4 font-normal break-words">{item.Value}</p>
                            <div className='absolute opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none -top-3.5 group-hover:-top-4.5 left-1/2 transform -translate-x-1/2 bg-[#B37E4A] text-light rounded-full px-3 py-1 text-[10px] uppercase font-medium tracking-widest whitespace-nowrap shadow-xs'>
                                {item.hoverText}
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}

export default ContactInformationSection
