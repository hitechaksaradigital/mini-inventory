"use client";

import { useState } from "react";

const navItems = [
  { icon: "dashboard", label: "Dashboard", active: false },
  { icon: "inventory_2", label: "Product Catalog", active: true },
  { icon: "swap_horiz", label: "Transactions", active: false },
  { icon: "handshake", label: "Partners", active: false },
  { icon: "settings", label: "Settings", active: false },
];

export default function Sidebar() {
  const [activeItem, setActiveItem] = useState("Product Catalog");

  return (
    <aside className="fixed left-0 top-0 h-screen flex flex-col p-4 bg-surface-container-lowest border-r border-outline-variant shadow-sm w-64 z-50">
      <div className="mb-8 px-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary text-lg">eco</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-primary leading-8">Sistem Stok</h1>
        </div>
        <p className="text-xs text-on-surface-variant mt-1 pl-10">Warehouse Alpha</p>
      </div>

      <nav className="flex-1 flex flex-col gap-1">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => setActiveItem(item.label)}
            className={`flex items-center gap-4 rounded-lg px-4 py-2.5 transition-colors active:scale-95 duration-100 text-left ${
              activeItem === item.label
                ? "bg-secondary-container text-on-secondary-container font-bold"
                : "text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <span className="text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-1 pt-4 border-t border-outline-variant">
        <button className="flex items-center gap-4 text-on-surface-variant hover:bg-surface-container-high rounded-lg px-4 py-2 transition-colors active:scale-95 duration-100 text-left">
          <span className="material-symbols-outlined">help</span>
          <span className="text-sm">Help Center</span>
        </button>
        <div className="flex items-center gap-4 px-4 py-2 mt-2">
          <div className="w-8 h-8 rounded-full bg-secondary-container flex items-center justify-center overflow-hidden">
            <img
              className="w-full h-full object-cover"
              src="https://images.pexels.com/photos/36628880/pexels-photo-36628880.jpeg?auto=compress&cs=tinysrgb&dpr=1&fit=crop&h=50&w=50"
              alt="Manager Alpha"
            />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-[0.05em] text-on-surface font-bold">Manager Alpha</p>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-wider">Admin</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
