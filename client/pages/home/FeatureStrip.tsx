import React from 'react'
import { Crown, Shirt, ShieldCheck, Truck } from 'lucide-react'

const FEATURES = [
    { icon: Crown, title: "Premium Quality", text: "Finest fabrics, carefully chosen" },
    { icon: Shirt, title: "Modern Styles", text: "Classic cuts for every occasion" },
    { icon: ShieldCheck, title: "Secure Payments", text: "Safe and trusted checkout" },
    { icon: Truck, title: "Fast Delivery", text: "Shipped quickly to your door" },
];

function FeatureStrip() {
    return (
        <section className='w-full bg-white px-4 sm:px-8 lg:px-16 py-8 md:py-10 border-y border-[#0C1A3A]/5'>
            <div className='max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-y-6'>
                {FEATURES.map(({ icon: Icon, title, text }, i) => (
                    <div
                        key={title}
                        className={`flex flex-col sm:flex-row items-center gap-3 px-2 sm:px-6 text-center sm:text-left ${i > 0 ? 'lg:border-l lg:border-[#0C1A3A]/10' : ''} ${i % 2 === 1 ? 'border-l border-[#0C1A3A]/10 lg:border-l' : ''}`}
                    >
                        <div className='w-11 h-11 shrink-0 rounded-full bg-[#F8F4EC] flex items-center justify-center text-[#B8902F]'>
                            <Icon className='w-5 h-5' strokeWidth={1.5} />
                        </div>
                        <div>
                            <p className='text-sm font-semibold text-[#0C1A3A]'>{title}</p>
                            <p className='text-xs text-[#4B4B4B] mt-0.5 hidden sm:block'>{text}</p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default FeatureStrip
