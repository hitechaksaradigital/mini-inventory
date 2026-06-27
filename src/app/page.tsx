"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import FilterBar from "@/components/FilterBar";
import ProductTable from "@/components/ProductTable";
import AddProductModal from "@/components/AddProductModal";
import AdjustStockModal from "@/components/AdjustStockModal";
import EditProductModal from "@/components/EditProductModal";
import DeleteConfirmModal from "@/components/DeleteConfirmModal";

export interface Product {
  id: number;
  name: string;
  variant: string | null;
  sku: string;
  category: string;
  stock: number;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua Kategori");
  const [status, setStatus] = useState("Semua Status");
  const [loading, setLoading] = useState(true);
  const [seeded, setSeeded] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const limit = 10;
      const offset = (page - 1) * limit;

      let query = supabase.from("products").select("*", { count: "exact" }).order("created_at", { ascending: false }).range(offset, offset + limit - 1);

      if (search) {
        query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`);
      }

      if (category && category !== "Semua Kategori") {
        query = query.eq("category", category);
      }

      if (status && status !== "Semua Status") {
        if (status === "Tersedia") {
          query = query.gt("stock", 20);
        } else if (status === "Stok Menipis") {
          query = query.gt("stock", 0).lte("stock", 20);
        } else if (status === "Habis") {
          query = query.eq("stock", 0);
        }
      }

      const { data, count, error } = await query;

      if (error) throw error;

      const mappedProducts: Product[] = (data || []).map((p: Record<string, unknown>) => ({
        id: p.id as number,
        name: p.name as string,
        variant: (p.variant as string) || null,
        sku: p.sku as string,
        category: p.category as string,
        stock: p.stock as number,
        imageUrl: (p.image_url as string) || null,
        createdAt: p.created_at as string,
        updatedAt: p.updated_at as string,
      }));

      setProducts(mappedProducts);
      setTotal(count || 0);
      setTotalPages(Math.max(1, Math.ceil((count || 0) / limit)));
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  }, [page, search, category, status]);

  const seedDatabase = useCallback(async () => {
    if (seeded) return;
    
    try {
      const { count } = await supabase.from("products").select("*", { count: "exact", head: true });
      
      if (!count || count === 0) {
        const seedProducts = [
          { name: "Keyboard Mechanical Pro X", variant: "Black RGB", sku: "KB-PROX-001", category: "Elektronik", stock: 142, image_url: "https://images.pexels.com/photos/18311093/pexels-photo-18311093.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100" },
          { name: "Mouse Wireless M3", variant: "Space Grey", sku: "MS-WRLS-003", category: "Elektronik", stock: 12, image_url: "https://images.pexels.com/photos/2657669/pexels-photo-2657669.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100" },
          { name: "Pulpen Gel 0.5 Black", variant: "Pack of 12", sku: "OF-PGL-112", category: "Peralatan Kantor", stock: 0, image_url: "https://images.pexels.com/photos/13583360/pexels-photo-13583360.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=100&w=100" },
        ];
        await supabase.from("products").insert(seedProducts);
      }
    } catch (error) {
      console.error("Seed error:", error);
    } finally {
      setSeeded(true);
    }
  }, [seeded]);

  useEffect(() => {
    seedDatabase();
  }, [seedDatabase]);

  useEffect(() => {
    if (seeded) {
      fetchProducts();
    }
  }, [seeded, fetchProducts]);

  const handleResetFilters = () => {
    setSearch("");
    setCategory("Semua Kategori");
    setStatus("Semua Status");
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <div className="min-h-screen">
      <Sidebar />
      <TopBar search={search} onSearchChange={handleSearchChange} />

      <main className="ml-64 mt-16 p-8 min-h-[calc(100vh-4rem)]">
        <div className="flex justify-between items-end mb-6">
          <div>
            <nav className="flex items-center gap-1 text-on-surface-variant mb-1">
              <span className="text-xs font-semibold tracking-[0.05em]">Inventaris</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="text-xs font-semibold tracking-[0.05em] text-primary">Katalog Produk</span>
            </nav>
            <h2 className="text-4xl font-bold tracking-tight text-on-surface leading-[44px]">Katalog Produk</h2>
          </div>
          <button
            className="bg-primary text-on-primary px-6 py-2 rounded-lg text-sm font-normal flex items-center gap-2 hover:opacity-90 transition-all active:scale-95 shadow-sm"
            onClick={() => setShowAddModal(true)}
          >
            <span className="material-symbols-outlined">add</span>
            Tambah Barang Baru
          </button>
        </div>

        <FilterBar
          category={category}
          status={status}
          onCategoryChange={(v: string) => { setCategory(v); setPage(1); }}
          onStatusChange={(v: string) => { setStatus(v); setPage(1); }}
          onReset={handleResetFilters}
        />

        <ProductTable
          products={products}
          total={total}
          page={page}
          totalPages={totalPages}
          loading={loading}
          onPageChange={setPage}
          onAdjust={setAdjustProduct}
          onEdit={setEditProduct}
          onDelete={setDeleteProduct}
        />
      </main>

      {showAddModal && (
        <AddProductModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => { setShowAddModal(false); fetchProducts(); }}
        />
      )}

      {adjustProduct && (
        <AdjustStockModal
          product={adjustProduct}
          onClose={() => setAdjustProduct(null)}
          onSuccess={() => { setAdjustProduct(null); fetchProducts(); }}
        />
      )}

      {editProduct && (
        <EditProductModal
          product={editProduct}
          onClose={() => setEditProduct(null)}
          onSuccess={() => { setEditProduct(null); fetchProducts(); }}
        />
      )}

      {deleteProduct && (
        <DeleteConfirmModal
          product={deleteProduct}
          onClose={() => setDeleteProduct(null)}
          onSuccess={() => { setDeleteProduct(null); fetchProducts(); }}
        />
      )}
    </div>
  );
}