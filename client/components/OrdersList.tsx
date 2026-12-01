"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Tag, ShieldCheck, Eye, X } from "lucide-react";
import { Order } from "../types/order";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Colours for the dark pages (admin, order success) and the white "Your Orders" page.
const DARK = {
  skeleton: "bg-primary/50 border border-white/5",
  errorBox: "bg-primary/20 border border-light/5 text-Pinball",
  emptyBox: "bg-primary border border-light/5 shadow-sm",
  emptyText: "text-Pinball",
  card: "bg-primary border border-white/5 shadow-md hover:border-white/10",
  thumb: "bg-tertiary",
  strong: "text-light",
  muted: "text-Pinball",
  faint: "text-Pinball/70",
  label: "text-Pinball/60",
  tag: "text-[#D4AF37]",
  sep: "rgba(255,255,255,0.05)",
  cancelBox: "bg-red-950/20 border border-red-500/10",
  cancelText: "text-red-400",
  detailsBtn: "border border-white/10 hover:bg-white/5 text-light",
};
const LIGHT: typeof DARK = {
  skeleton: "bg-[#0C1A3A]/5 border border-[#0C1A3A]/10",
  errorBox: "bg-[#FAF7F2] border border-[#0C1A3A]/10 text-[#4B4B4B]",
  emptyBox: "bg-white border border-[#0C1A3A]/10 shadow-[0_2px_14px_rgba(12,26,58,0.06)]",
  emptyText: "text-[#4B4B4B]",
  card: "bg-white border border-[#0C1A3A]/10 shadow-[0_2px_14px_rgba(12,26,58,0.06)] hover:border-[#0C1A3A]/25",
  thumb: "bg-[#FAF0E4]",
  strong: "text-[#0C1A3A]",
  muted: "text-[#4B4B4B]",
  faint: "text-[#4B4B4B]/70",
  label: "text-[#4B4B4B]/70",
  tag: "text-[#B8902F]",
  sep: "rgba(12,26,58,0.14)",
  cancelBox: "bg-red-50 border border-red-200",
  cancelText: "text-red-600",
  detailsBtn: "border border-[#0C1A3A]/15 hover:bg-[#0C1A3A]/5 text-[#0C1A3A]",
};

export default function OrdersList({ light = false }: { light?: boolean } = {}) {
  const c = light ? LIGHT : DARK;
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Please sign in to view your orders.");
          setLoading(false);
          return;
        }

        const res = await fetch(`${API_URL}/api/orders/user`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (res.ok) {
          const list = Array.isArray(data) ? data : data.data || [];
          setOrders(list);
        } else {
          setError(data.message || "Failed to fetch orders.");
        }
      } catch (err) {
        console.error("❌ Error fetching orders:", err);
        setError("Network error. Failed to fetch your orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 w-full text-left">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`${c.skeleton} p-5 rounded-xl h-96 animate-pulse`}
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`text-center py-10 rounded-xl ${c.errorBox}`}>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className={`text-center py-20 rounded-xl ${c.emptyBox} max-w-2xl mx-auto flex flex-col items-center gap-6`}>
        <p className={`${c.emptyText} text-base sm:text-lg`}>Your orders list is currently empty.</p>
        <Link
          href="/shop"
          className="px-6 py-2.5 bg-bg-blue hover:bg-bg-blue/90 text-light text-xs font-semibold uppercase tracking-wider rounded-md transition-colors"
        >
          Explore Shop
        </Link>
      </div>
    );
  }

  // Map one card per order
  const orderCards = orders.map((order) => {
    const prod = order.products && order.products.length > 0 ? order.products[0] : null;
    const additionalItems = order.products ? order.products.length - 1 : 0;
    
    let sizeStr = "";
    if (prod) {
      if (prod.custom_measurement) {
        try {
          const cm = typeof prod.custom_measurement === 'string'
            ? JSON.parse(prod.custom_measurement)
            : prod.custom_measurement;
          if (cm.waist || cm.inseam || cm.hip || cm.thigh || cm.knee || cm.leg_opening) {
            sizeStr = `CUSTOM (W:${cm.waist || ""}, I:${cm.inseam || ""}, H:${cm.hip || ""}, T:${cm.thigh || ""}, K:${cm.knee || ""}, LO:${cm.leg_opening || ""})`;
          } else {
            sizeStr = `CUSTOM (C:${cm.chest || ""}, L:${cm.length || ""}, S:${cm.shoulder || ""}, Sl:${cm.sleeve || ""})`;
          }
        } catch (e) {
          sizeStr = "CUSTOM";
        }
      } else if (prod.selected_size) {
        sizeStr = prod.selected_size;
      } else if (prod.selected_length) {
        sizeStr = prod.product_name?.toLowerCase().includes('towel') ? `Standard Size: ${prod.selected_length}` : `${prod.selected_length} Meters`;
      }
    }

    return {
      order_id: order.order_id,
      order_number: order.order_number,
      order_status: order.order_status,
      grand_total: order.grand_total,
      created_at: order.created_at,
      expected_delivery: order.expected_delivery,
      product_name: prod ? prod.product_name : "Unknown Product",
      product_image: prod ? prod.product_image : "/images/shop/category.webp",
      fit_style: prod ? prod.fit_style : null,
      quantity: prod ? prod.quantity : 0,
      size_display: sizeStr,
      additional_items: additionalItems,
      key: `${order.order_number}`
    };
  });

  return (
    <div className="space-y-4 w-full text-left">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
        {orderCards.map((card) => {


          const formattedDate = card.expected_delivery 
            ? new Date(card.expected_delivery).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
              })
            : "Delivery date will be updated";

          return (
            <div
              key={card.key}
              className={`${c.card} p-5 rounded-xl flex flex-col justify-between text-left transition-all duration-300 group`}
            >
              {/* Product Info Row */}
              <div>
                <div className="flex gap-4 items-start relative w-full">
                  <div className={`relative w-16 h-16 ${c.thumb} rounded-lg shrink-0 overflow-hidden`}>
                    <Image
                      src={card.product_image?.startsWith("/uploads") ? `${API_URL}${card.product_image}` : (card.product_image || "/images/shop/category.webp")}
                      alt="product cover"
                      fill
                      sizes="15vw"
                      className="object-cover rounded-lg group-hover:scale-105 transition-transform duration-500"
                      unoptimized
                    />
                    <span className="absolute -top-1.5 -right-1.5 bg-bg-blue text-light text-[9px] w-5 h-5 rounded-md flex items-center justify-center font-bold font-mono">
                      {card.quantity}
                    </span>
                  </div>

                  <div className="grow min-w-0 flex flex-col justify-between min-h-[64px] text-left">
                    <h3 className={`font-instrumentserif text-base ${c.strong} leading-tight tracking-tight uppercase truncate`}>
                      {card.product_name} {card.additional_items > 0 && <span className={`${c.faint} lowercase text-sm font-sans tracking-normal ml-1`}>+{card.additional_items} more</span>}
                    </h3>
                    {card.fit_style && (
                      <div className={`text-[10px] ${c.muted} mt-0.5`}>
                        Fit Style: <span className={`${c.strong} font-semibold`}>{card.fit_style}</span>
                      </div>
                    )}
                    {card.size_display && (
                      <div className="flex items-center gap-1 mt-1">
                        <Tag className={`w-3 h-3 ${c.tag}`} />
                        <span className={`text-[10px] ${c.muted} truncate max-w-[150px]`}>
                          {card.size_display}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Separator */}
                <div
                  className="w-full h-px my-4"
                  style={{
                    background: `repeating-linear-gradient(to right, ${c.sep} 0 4px, transparent 4px 7px)`
                  }}
                />

                {/* Details Metrics */}
                <div className={`grid grid-cols-2 gap-4 text-xs font-mono ${c.muted} mb-4`}>
                  <div className="flex flex-col gap-0.5">
                    <span className={`text-[9px] uppercase tracking-wider ${c.label}`}>Order ID</span>
                    <span className={`font-sans ${c.strong} text-xs font-semibold`}>{card.order_number}</span>
                  </div>
                  <div className="flex flex-col items-end gap-0.5">
                    <span className={`text-[9px] uppercase tracking-wider ${c.label}`}>Expected Delivery</span>
                    <span className={`${c.strong} font-bold text-xs`}>{formattedDate}</span>
                  </div>
                </div>



                {card.order_status === "CANCELLED" && (
                  <div className={`mb-5 ${c.cancelBox} p-3 rounded-lg text-left`}>
                    <span className={`text-[10px] uppercase tracking-wider ${c.cancelText} font-bold`}>
                      Order Cancelled
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons Row */}
              <div className="flex gap-2 mt-auto">
                <Link
                  href={`/profile/orders/${card.order_number}`}
                  className={`flex-1 h-9 ${c.detailsBtn} text-[10px] font-bold tracking-widest uppercase rounded-md flex items-center justify-center gap-1.5 transition-all cursor-pointer`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Details</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
