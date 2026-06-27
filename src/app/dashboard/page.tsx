"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";

interface Product {
  id: number;
  name: string;
  variant: string | null;
  sku: string;
  category: string;
  stock: number;
  image_url: string | null;
}

interface Activity {
  id: number;
  product_name: string;
  type: string;
  quantity: number;
  note: string | null;
  created_at: string;
}

interface TopItem {
  name: string;
  total: number;
}

function getStockStatus(stock: number) {
  if (stock === 0) return { label: "Habis", color: "bg-red-100 text-red-800", dot: "bg-red-500" };
  if (stock <= 20) return { label: "Kritis", color: "bg-amber-100 text-amber-800", dot: "bg-amber-500" };
  return { label: "Tersedia", color: "bg-emerald-100 text-emerald-800", dot: "bg-emerald-500" };
}

function timeAgo(dateStr: string) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return "Baru saja";
  if (diffMin < 60) return `${diffMin} menit yang lalu`;
  if (diffHr < 24) return `${diffHr} jam yang lalu`;
  if (diffDay < 30) return `${diffDay} hari yang lalu`;
  return date.toLocaleDateString("id-ID");
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    total: 0,
    lowStock: 0,
    outOfStock: 0,
    totalUnits: 0,
  });
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [topItems, setTopItems] = useState<TopItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [totalRes, lowRes, outRes, unitsRes, lowProductsRes, activityRes, topRes] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("products").select("*", { count: "exact", head: true }).gt("stock", 0).lte("stock", 20),
        supabase.from("products").select("*", { count: "exact", head: true }).eq("stock", 0),
        supabase.from("products").select("stock"),
        supabase.from("products").select("*").lte("stock", 20).order("stock", { ascending: true }).limit(5),
        supabase
          .from("stock_adjustments")
          .select("id, type, quantity, note, created_at, products(name)")
          .order("created_at", { ascending: false })
          .limit(5),
        supabase
          .from("stock_adjustments")
          .select("quantity, products(name)")
          .eq("type", "out")
          .order("created_at", { ascending: false })
          .limit(50),
      ]);

      const totalUnits = (unitsRes.data || []).reduce((sum: number, p: { stock: number }) => sum + (p.stock || 0), 0);

      setStats({
        total: totalRes.count || 0,
        lowStock: lowRes.count || 0,
        outOfStock: outRes.count || 0,
        totalUnits,
      });

      setLowStockProducts((lowProductsRes.data || []) as Product[]);

      const mappedActivities: Activity[] = (activityRes.data || []).map((a: Record<string, unknown>) => {
        const products = a.products as { name: string } | null;
        return {
          id: a.id as number,
          product_name: products?.name || "Unknown",
          type: a.type as string,
          quantity: a.quantity as number,
          note: (a.note as string) || null,
          created_at: a.created_at as string,
        };
      });
      setActivities(mappedActivities);

      const itemMap = new Map<string, number>();
      (topRes.data || []).forEach((item: Record<string, unknown>) => {
        const products = item.products as { name: string } | null;
        const name = products?.name || "Unknown";
        const qty = item.quantity as number;
        itemMap.set(name, (itemMap.get(name) || 0) + qty);
      });
      const sorted = Array.from(itemMap.entries())
        .map(([name, total]) => ({ name, total }))
        .sort((a, b) => b.total - a.total)
        .slice(0, 5);
      setTopItems(sorted);
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const maxTotal = topItems.length > 0 ? Math.max(...topItems.map((i) => i.total)) : 1;

  return (
    <div className="min-h-screen">
      <Sidebar />
      <TopBar search="" onSearchChange={() => {}} />

      <main className="ml-64 mt-16 p-8 bg-background min-h-[calc(100vh-4rem)]">
        <div className="mb-6">
          <nav className="flex items-center gap-1 text-on-surface-variant mb-1">
            <span className="text-xs font-semibold tracking-[0.05em]">Inventaris</span>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="text-xs font-semibold tracking-[0.05em] text-primary">Dashboard</span>
          </nav>
          <h2 className="text-4xl font-bold tracking-tight text-on-surface leading-[44px]">Dashboard</h2>
        </div>

        {/* Summary Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          {/* Total Products */}
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase">Total Produk</span>
              <div className="p-2 bg-surface-container rounded-lg">
                <span className="material-symbols-outlined text-primary">inventory</span>
              </div>
            </div>
            <div>
              <p className="text-4xl font-bold leading-none mb-1">{loading ? "..." : stats.total.toLocaleString("id-ID")}</p>
              <div className="flex items-center gap-1 text-emerald-600">
                <span className="material-symbols-outlined text-sm">trending_up</span>
                <span className="text-xs font-bold">Total item terdaftar</span>
              </div>
            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="bg-error-container p-6 rounded-xl border border-error/20 flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-semibold tracking-[0.05em] text-on-error-container uppercase">Peringatan Stok Rendah</span>
              <div className="p-2 bg-on-error-container/10 rounded-lg">
                <span className="material-symbols-outlined text-on-error-container">warning</span>
              </div>
            </div>
            <div>
              <p className="text-4xl font-bold text-on-error-container leading-none mb-1">{loading ? "..." : stats.lowStock}</p>
              <p className="text-xs text-on-error-container/80">Segera lakukan restock</p>
            </div>
          </div>

          {/* Out of Stock */}
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase">Kehabisan Stok</span>
              <div className="p-2 bg-surface-container rounded-lg">
                <span className="material-symbols-outlined text-error">block</span>
              </div>
            </div>
            <div>
              <p className="text-4xl font-bold leading-none mb-1">{loading ? "..." : stats.outOfStock}</p>
              <p className="text-xs text-error font-bold">Tindakan mendesak</p>
            </div>
          </div>

          {/* Total Units */}
          <div className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant flex flex-col justify-between">
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase">Total Unit Stok</span>
              <div className="p-2 bg-surface-container rounded-lg">
                <span className="material-symbols-outlined text-primary">payments</span>
              </div>
            </div>
            <div>
              <p className="text-4xl font-bold leading-none mb-1">{loading ? "..." : stats.totalUnits.toLocaleString("id-ID")}</p>
              <div className="flex items-center gap-1 text-on-surface-variant">
                <span className="text-xs font-bold">Total unit tersedia</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Low Stock Table */}
          <section className="col-span-12 xl:col-span-8 bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden">
            <div className="p-6 border-b border-outline-variant flex justify-between items-center">
              <h3 className="text-xl font-semibold">Peringatan Stok Rendah</h3>
              <Link href="/" className="text-sm font-bold text-primary hover:underline">
                Lihat Semua
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-surface-container-low">
                    <th className="px-6 py-4 text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase">Produk</th>
                    <th className="px-6 py-4 text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase">SKU</th>
                    <th className="px-6 py-4 text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase text-center">Tersedia</th>
                    <th className="px-6 py-4 text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-on-surface-variant">
                        <span className="material-symbols-outlined animate-spin">progress_activity</span>
                      </td>
                    </tr>
                  ) : lowStockProducts.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-on-surface-variant">
                        <span className="material-symbols-outlined text-4xl">check_circle</span>
                        <p className="mt-2 text-sm">Semua stok aman</p>
                      </td>
                    </tr>
                  ) : (
                    lowStockProducts.map((product) => {
                      const status = getStockStatus(product.stock);
                      return (
                        <tr key={product.id} className="hover:bg-surface-container transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-surface-container-high rounded flex items-center justify-center overflow-hidden">
                                {product.image_url ? (
                                  <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="material-symbols-outlined text-on-surface-variant">box</span>
                                )}
                              </div>
                              <span className="text-sm font-bold">{product.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 font-medium tabular-nums text-sm">{product.sku}</td>
                          <td className="px-6 py-4 text-center font-bold">{product.stock}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-bold rounded-full ${status.color}`}>
                              <span className={`w-1.5 h-1.5 ${status.dot} rounded-full`}></span>
                              {status.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Right Column */}
          <aside className="col-span-12 xl:col-span-4 space-y-6">
            {/* Recent Activity */}
            <section className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant">
              <h3 className="text-xl font-semibold mb-6">Aktivitas Terbaru</h3>
              <div className="space-y-4 relative before:absolute before:left-[11px] before:top-4 before:bottom-4 before:w-[2px] before:bg-surface-container">
                {loading ? (
                  <div className="text-center py-4">
                    <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  </div>
                ) : activities.length === 0 ? (
                  <p className="text-sm text-on-surface-variant">Belum ada aktivitas</p>
                ) : (
                  activities.map((activity) => (
                    <div key={activity.id} className="relative flex gap-4 pl-8">
                      <div className={`absolute left-0 top-1 w-6 h-6 bg-surface-container-lowest border-2 rounded-full z-10 ${activity.type === "in" ? "border-emerald-500" : "border-error"}`}></div>
                      <div>
                        <p className="text-sm font-bold">
                          {activity.type === "in" ? "Stok Masuk" : "Stok Keluar"}
                        </p>
                        <p className="text-xs text-on-surface-variant">{activity.product_name}</p>
                        <div className="mt-1 p-1.5 bg-surface-container-low rounded border border-outline-variant inline-block">
                          <span className="text-xs text-on-surface-variant">
                            {activity.type === "in" ? "+" : "-"}{activity.quantity} unit
                          </span>
                        </div>
                        <p className="text-xs text-on-surface-variant mt-1">{timeAgo(activity.created_at)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Top Selling */}
            <section className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold">Barang Paling Banyak Keluar</h3>
                <span className="material-symbols-outlined text-on-surface-variant">bar_chart</span>
              </div>
              <div className="space-y-4">
                {loading ? (
                  <div className="text-center py-4">
                    <span className="material-symbols-outlined animate-spin">progress_activity</span>
                  </div>
                ) : topItems.length === 0 ? (
                  <p className="text-sm text-on-surface-variant">Belum ada data</p>
                ) : (
                  topItems.map((item, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-bold">{item.name}</span>
                        <span className="text-on-surface-variant">{item.total} Keluar</span>
                      </div>
                      <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary"
                          style={{ width: `${(item.total / maxTotal) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </aside>
        </div>

        {/* Footer */}
        <footer className="mt-8 flex flex-wrap gap-6 justify-between items-center border-t border-outline-variant pt-4 text-xs text-on-surface-variant">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              Sistem Operasional
            </span>
          </div>
        </footer>
      </main>
    </div>
  );
}