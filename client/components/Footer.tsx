"use client";

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Phone, Mail, MapPin } from 'lucide-react';

const Facebook = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
);
const Instagram = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
);
const Twitter = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
);
const Youtube = (props: any) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>
);

import CorporateOrderModal from './CorporateOrderModal';
import { useWebsitePages } from '../context/websitePagesContext';

// Static policies array removed in favor of database-driven dynamic fetching

const social = [
  { id: 0, icon: Facebook, link: "https://www.facebook.com/VianLuxure" },
  { id: 1, icon: Instagram, link: "https://www.instagram.com/vijay_lakshmi_global" },
  { id: 2, icon: Twitter, link: "https://x.com/vlglobalemart" },
  { id: 3, icon: Youtube, link: "https://youtube.com" }
];

interface FooterProps {
  forceShow?: boolean;
}

function Footer({ forceShow = false }: FooterProps) {
  const [isCorporateModalOpen, setIsCorporateModalOpen] = React.useState(false);
  const { pages } = useWebsitePages();
  const [settings, setSettings] = React.useState<any>(null);
  const [policies, setPolicies] = React.useState<any[]>([]);

  React.useEffect(() => {
    const fetchFooterSettings = async () => {
      try {
        const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const API_URL = rawApiUrl.replace("localhost", "127.0.0.1");
        const res = await fetch(`${API_URL}/api/footer-settings`);
        if (res.ok) {
          const data = await res.json();
          setSettings(data);
        }
      } catch (err) {
        console.error("Failed to fetch footer settings", err);
      }
    };

    const fetchPolicies = async () => {
      try {
        const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const API_URL = rawApiUrl.replace("localhost", "127.0.0.1");
        const res = await fetch(`${API_URL}/api/policies`);
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.data) {
            setPolicies(data.data);
          }
        }
      } catch (err) {
        console.error("Failed to fetch policies in footer:", err);
      }
    };

    fetchFooterSettings();
    fetchPolicies();

    // Listen for admin updates to instantly refresh the preview
    const handleUpdate = () => {
      fetchFooterSettings();
      fetchPolicies();
    };
    window.addEventListener("footer-settings-updated", handleUpdate);
    window.addEventListener("policies-updated", handleUpdate);
    return () => {
      window.removeEventListener("footer-settings-updated", handleUpdate);
      window.removeEventListener("policies-updated", handleUpdate);
    };
  }, []);

  const siteIndex = pages
    .filter((page) => page.is_enabled === 1 && page.show_in_footer === 1)
    .map((page) => ({
      id: String(page.page_id),
      navText: page.page_name,
      navLink: page.page_route
    }));

  // Quick Links = main pages, Explore = everything else (+ FAQs, Corporate Orders). Same admin-driven links as before.
  const QUICK_ROUTES = ["/", "/shop", "/about", "/events"];
  const normalize = (route: string) => (route || "").toLowerCase().replace(/\/+$/, "") || "/";
  const quickLinks = siteIndex.filter((d) => QUICK_ROUTES.includes(normalize(d.navLink)));
  const exploreLinks = siteIndex.filter((d) => !QUICK_ROUTES.includes(normalize(d.navLink)));

  const policyRouteMap: Record<string, string> = {
    "shipping-policy": "/Conditions/shipping",
    "terms-and-conditions": "/Conditions/termsconditions",
    "cancellation-and-refunds": "/Conditions/returnexchangepolicy",
    "privacy-policy": "/Conditions/privacypolicy",
  };

  if (settings && settings.is_enabled === 0 && !forceShow) {
    return null;
  }

  const GOLD = "#D4A72C";
  const linkClass = "fl-footer-link inline-block text-[14.5px] leading-snug text-white/80 hover:text-[#D4A72C] transition-colors duration-200 text-left";
  const socialClass = "flex items-center justify-center w-10 h-10 lg:w-9 lg:h-9 xl:w-10 xl:h-10 rounded-full border border-[#D4A72C]/45 text-[#D4A72C] hover:bg-[#D4A72C] hover:text-[#061630] transition-colors duration-300";
  const colDivider = ""; // vertical gold dividers removed on request

  const Heading = ({ children }: { children: React.ReactNode }) => (
    <div className="mb-5 lg:mb-6">
      <h3 className="font-semibold text-[#D4A72C] text-[12.5px] tracking-[0.18em] xl:tracking-[0.22em] uppercase leading-none whitespace-nowrap">{children}</h3>
      <div className="w-8 h-px bg-[#D4A72C]/70 mt-3" />
    </div>
  );

  return (
    <footer className="relative w-full bg-[#061630] font-sans overflow-hidden" style={{ borderTop: `1px solid ${GOLD}40` }}>
      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-8 xl:px-14 pt-14 lg:pt-16 pb-8">

        {/* Main footer: 1 col (mobile) -> 2 cols (tablet) -> 5 cols with gold dividers (desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-[1.15fr_0.85fr_0.9fr_1fr_1.5fr] gap-x-6 lg:gap-x-0 gap-y-0">

          {/* 1. Brand */}
          <div className="col-span-2 lg:col-span-1 flex flex-col items-center lg:items-start text-center lg:text-left pb-9 lg:pb-0 lg:pr-4 xl:pr-10 border-b border-[#D4A72C]/25 lg:border-b-0">
            <Image
              src="/images/FL New Logo Final.png"
              alt="Fabric Luxure"
              height={180}
              width={180}
              className="h-20 lg:h-24 w-auto object-contain brightness-0 invert"
            />
            <p className="mt-5 text-[13px] tracking-[0.12em] uppercase text-white/75 leading-relaxed max-w-[260px]">
              {settings?.footer_description || "EXPERIENCE LUXURY LINEN LIKE NEVER BEFORE."}
            </p>
            <div className="flex items-center justify-center lg:justify-start gap-3 lg:gap-2.5 xl:gap-3 mt-6">
              {(!settings || settings.facebook_enabled === 1) && (
                <Link href={settings?.facebook_url || social[0].link} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={socialClass}>
                  <Facebook size={17} strokeWidth={1.5} />
                </Link>
              )}
              {(!settings || settings.instagram_enabled === 1) && (
                <Link href={settings?.instagram_url || social[1].link} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={socialClass}>
                  <Instagram size={17} strokeWidth={1.5} />
                </Link>
              )}
              {(!settings || settings.x_enabled === 1) && (
                <Link href={settings?.x_url || social[2].link} target="_blank" rel="noopener noreferrer" aria-label="Twitter" className={socialClass}>
                  <Twitter size={17} strokeWidth={1.5} />
                </Link>
              )}
              {(!settings || settings.youtube_enabled === 1) && (
                <Link href={settings?.youtube_url || social[3].link} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className={socialClass}>
                  <Youtube size={17} strokeWidth={1.5} />
                </Link>
              )}
            </div>
          </div>

          {/* 2. Quick Links */}
          <nav aria-label="Quick links" className={`col-span-1 pt-9 pb-9 lg:py-0 lg:px-5 xl:px-9 ${colDivider}`}>
            <Heading>Quick Links</Heading>
            <ul className="flex flex-col gap-3.5">
              {quickLinks.map((d) => (
                <li key={d.id}><Link href={d.navLink} className={linkClass}>{d.navText}</Link></li>
              ))}
            </ul>
          </nav>

          {/* 3. Explore */}
          <nav aria-label="Explore" className={`col-span-1 pt-9 pb-9 lg:py-0 lg:px-5 xl:px-9 ${colDivider}`}>
            <Heading>Explore</Heading>
            <ul className="flex flex-col gap-3.5">
              {exploreLinks.map((d) => (
                <li key={d.id}><Link href={d.navLink} className={linkClass}>{d.navText}</Link></li>
              ))}
              {!siteIndex.some((d) => d.navLink === "/faqs") && (
                <li><Link href="/faqs" className={linkClass}>FAQs</Link></li>
              )}
              <li>
                <button type="button" onClick={() => setIsCorporateModalOpen(true)} className={`${linkClass} cursor-pointer`}>
                  Corporate Orders
                </button>
              </li>
            </ul>
          </nav>

          {/* 4. Policies */}
          <nav aria-label="Policies" className={`col-span-2 md:col-span-1 pt-9 pb-9 lg:py-0 lg:px-5 xl:px-9 border-t border-[#D4A72C]/25 lg:border-t-0 ${colDivider}`}>
            <Heading>Policies</Heading>
            <ul className="flex flex-col gap-3.5">
              {policies.map((d) => (
                <li key={d.page_id}>
                  <Link href={policyRouteMap[d.page_key] || "#"} className={linkClass}>{d.hero_title}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* 5. Get in touch */}
          <div className={`col-span-2 md:col-span-1 pt-9 pb-2 lg:py-0 lg:pl-5 xl:pl-9 border-t border-[#D4A72C]/25 lg:border-t-0 ${colDivider}`}>
            <Heading>Get In Touch</Heading>
            <ul className="flex flex-col gap-5">
              {(!settings || settings.phone_enabled === 1) && (
                <li className="flex items-start gap-3.5">
                  <span className="shrink-0 w-9 h-9 rounded-full border border-[#D4A72C]/40 text-[#D4A72C] flex items-center justify-center"><Phone size={16} strokeWidth={1.6} /></span>
                  <div className="min-w-0">
                    <span className="block text-[10.5px] text-white/50 uppercase tracking-[0.2em]">Phone</span>
                    <a href={`tel:${settings?.phone_number || "+91 73050 15970"}`} className="text-[14.5px] text-white/90 hover:text-[#D4A72C] transition-colors">
                      {settings?.phone_number || "+91 73050 15970"}
                    </a>
                  </div>
                </li>
              )}
              {(!settings || settings.email_enabled === 1) && (
                <li className="flex items-start gap-3.5">
                  <span className="shrink-0 w-9 h-9 rounded-full border border-[#D4A72C]/40 text-[#D4A72C] flex items-center justify-center"><Mail size={16} strokeWidth={1.6} /></span>
                  <div className="min-w-0">
                    <span className="block text-[10.5px] text-white/50 uppercase tracking-[0.2em]">Email</span>
                    <a href={`mailto:${settings?.email || "support@fabricluxure.com"}`} className="text-[14.5px] text-white/90 hover:text-[#D4A72C] transition-colors break-all">
                      {settings?.email || "support@fabricluxure.com"}
                    </a>
                  </div>
                </li>
              )}
              {(!settings || settings.address_enabled === 1) && (
                <li className="flex items-start gap-3.5">
                  <span className="shrink-0 w-9 h-9 rounded-full border border-[#D4A72C]/40 text-[#D4A72C] flex items-center justify-center"><MapPin size={16} strokeWidth={1.6} /></span>
                  <div className="min-w-0">
                    <span className="block text-[10.5px] text-white/50 uppercase tracking-[0.2em]">Address</span>
                    <a
                      href={settings?.google_map_url || "https://maps.app.goo.gl/TDbC7gTuZhS57MxS6"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[14px] text-white/85 hover:text-[#D4A72C] transition-colors leading-relaxed"
                    >
                      {settings?.address ? (
                        <span className="whitespace-pre-line">{settings.address}</span>
                      ) : (
                        <>Fabric Luxure A Brand Owned By VIJAYLAKSHMI GLOBAL EMART (OPC) PRIVATE LIMITED<br />36/11, CHB Colony Street No-04, Velur road, Tiruchengode 637211, Namakkal Dt. Tamil Nadu.</>
                      )}
                    </a>
                  </div>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 lg:mt-14 h-px w-full bg-[#D4A72C]/50" />
        <div className="pt-6 flex items-center justify-center text-center">
          <p className="text-white/60 text-[13px] tracking-wide leading-relaxed">
            © 2026. | All Rights Reserved by <span className="text-[#D4A72C] font-semibold">Fabric Luxure</span>. Designed by Xplore Intellects
          </p>
        </div>
      </div>

      <CorporateOrderModal
        isOpen={isCorporateModalOpen}
        onClose={() => setIsCorporateModalOpen(false)}
      />
    </footer>
  );
}
export default Footer;
