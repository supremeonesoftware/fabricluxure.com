import type { Metadata } from "next";
import Link from "next/link";
import FAQ from "../../../pages/home/FAQ";

export const metadata: Metadata = {
  title: "FAQs | Fabric Luxure",
  description: "Answers to common questions about Fabric Luxure fabrics, sizing, orders, payments and delivery.",
};

export default function FAQsPage() {
  return (
    <main className="w-full">
      <section className="bg-[#EAF0F8] px-4 sm:px-8 lg:px-16 pt-28 pb-12 md:pt-32 md:pb-16">
        <div className="max-w-7xl mx-auto">
          <nav className="text-xs uppercase tracking-wider text-[#0C1A3A]/50">
            <Link href="/" className="hover:text-[#0C1A3A] transition-colors">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-[#B8902F]">FAQs</span>
          </nav>
          <h1 className="mt-6 font-instrumentserif text-4xl sm:text-5xl lg:text-6xl text-[#0C1A3A] leading-tight">
            How can we help you?
          </h1>
          <p className="mt-3 max-w-xl text-sm sm:text-base text-[#4B4B4B] leading-relaxed">
            Everything you need to know about our fabrics, custom stitching, orders, payments and delivery.
          </p>
        </div>
      </section>

      {/* No limit = every FAQ added in admin */}
      <FAQ />
    </main>
  );
}
