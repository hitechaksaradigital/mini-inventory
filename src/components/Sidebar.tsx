"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { icon: "dashboard", label: "Dashboard", href: "/dashboard" },
  { icon: "inventory_2", label: "Product Catalog", href: "/" },
  { icon: "swap_horiz", label: "Transactions", href: "#" },
  { icon: "handshake", label: "Partners", href: "#" },
  { icon: "settings", label: "Settings", href: "#" },
];

export default function Sidebar() {
  const pathname = usePathname();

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
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const content = (
            <>
              <span
                className="material-symbols-outlined"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                {item.icon}
              </span>
              <span className="text-sm">{item.label}</span>
            </>
          );

          if (item.href === "#") {
            return (
              <button
                key={item.label}
                className="flex items-center gap-4 rounded-lg px-4 py-2.5 transition-colors active:scale-95 duration-100 text-left text-on-surface-variant hover:bg-surface-container-high cursor-not-allowed opacity-60"
                disabled
              >
                {content}
              </button>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-4 rounded-lg px-4 py-2.5 transition-colors active:scale-95 duration-100 text-left ${
                isActive
                  ? "bg-secondary-container text-on-secondary-container font-bold"
                  : "text-on-surface-variant hover:bg-surface-container-high"
              }`}
            >
              {content}
            </Link>
          );
        })}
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