"use client";

import { useState, useEffect, useCallback } from "react";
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

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [adjustProduct, setAdjustProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
      });
      if (search) params.set("search", search);
      if (category !== "Semua Kategori") params.set("category", category);
      if (status !== "Semua Status") params.set("status", status);

      const res = await fetch(`/api/products?${params}`);
      const data = await res.json();
      setProducts(data.products || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch {
      console.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  }, [page, search, category, status]);

  // Seed database on first load
  useEffect(() => {
    if (!seeded) {
      fetch("/api/seed", { method: "POST" })
        .then(() => {
          setSeeded(true);
        })
        .catch(() => setSeeded(true));
    }
  }, [seeded]);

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
        {/* Header Section */}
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

        {/* Filter Bar */}
        <FilterBar
          category={category}
          status={status}
          onCategoryChange={(v: string) => { setCategory(v); setPage(1); }}
          onStatusChange={(v: string) => { setStatus(v); setPage(1); }}
          onReset={handleResetFilters}
        />

        {/* Product Table */}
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

      {/* Modals */}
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
