"use client"
import React from 'react'
import Link from 'next/link'
import OrdersList from '../../components/OrdersList'

function YourOrders() {
  return (
    <section className='bg-white min-h-screen px-6 sm:px-12 lg:px-16 pt-24 pb-16 md:pt-28 md:pb-20 w-full flex justify-center overflow-hidden border-t border-tertiary/10'>
      <div className='w-full max-w-7xl mx-auto'>

        {/* Navigation Breadcrumb Tracker */}
        <div className="text-xs uppercase text-grey-text/70 font-mono tracking-wider mb-10 text-left">
          <Link href="/" className="hover:text-tertiary transition-colors">Home</Link>
          <span> &gt; </span>
          <Link href="/profile" className="hover:text-tertiary transition-colors">Profile</Link>
          <span> &gt; Your Orders</span>
        </div>

        {/* Typography Centered Header */}
        <div className='text-center mb-12'>
          <h1 className="font-instrumentserif text-3xl sm:text-4xl lg:text-5xl font-medium text-tertiary leading-[1.1] uppercase transform scale-y-130 tracking-tighter origin-center">
            Your Orders
          </h1>
        </div>

        {/* Reusable Orders component */}
        <OrdersList light />

      </div>
    </section>
  )
}

export default YourOrders
