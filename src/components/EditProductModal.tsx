"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/app/page";

interface EditProductModalProps {
  product: Product;
  onClose: () => void;
  onSuccess: () => void;
}

const categories = ["Elektronik", "Peralatan Kantor", "Komponen"];

export default function EditProductModal({ product, onClose, onSuccess }: EditProductModalProps) {
  const [name, setName] = useState(product.name);
  const [variant, setVariant] = useState(product.variant || "");
  const [sku, setSku] = useState(product.sku);
  const [category, setCategory] = useState(product.category);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!name || !sku || !category) {
      setError("Nama, SKU, dan Kategori wajib diisi");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const { error: updateError } = await supabase
        .from("products")
        .update({
          name,
          variant: variant || null,
          sku,
          category,
        })
        .eq("id", product.id);

      if (updateError) {
        if (updateError.message?.includes("duplicate") || updateError.message?.includes("unique")) {
          setError("SKU sudah ada");
        } else {
          setError(updateError.message || "Gagal memperbarui produk");
        }
        return;
      }

      onSuccess();
    } catch (err) {
      setError((err as Error)?.message || "Gagal memperbarui produk");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="modal-overlay absolute inset-0" onClick={onClose}></div>
      <div className="bg-surface-container-lowest w-full max-w-lg rounded-xl shadow-lg relative z-10 overflow-hidden border border-outline-variant">
        <div className="p-6 border-b border-outline-variant flex justify-between items-center">
          <h3 className="text-xl font-semibold leading-7">Edit Produk</h3>
          <button className="p-1 hover:bg-surface-container-high rounded-full" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="p-6 space-y-4">
          {error && (
            <div className="bg-error-container text-on-error-container px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
              Nama Produk
            </label>
            <input
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 outline-none focus:ring-2 focus:ring-primary text-sm"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
                SKU / Kode Barang
              </label>
              <input
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 outline-none focus:ring-2 focus:ring-primary text-sm"
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
                Kategori
              </label>
              <select
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 outline-none focus:ring-2 focus:ring-primary text-sm"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
              Varian
            </label>
            <input
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 outline-none focus:ring-2 focus:ring-primary text-sm"
              type="text"
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
            />
          </div>
        </div>
        <div className="p-6 bg-surface-container-low flex justify-end gap-4 border-t border-outline-variant">
          <button
            className="px-6 py-2 rounded-lg text-sm border border-outline-variant hover:bg-surface-container-highest transition-colors"
            onClick={onClose}
          >
            Batal
          </button>
          <button
            className="px-6 py-2 rounded-lg text-sm bg-primary text-on-primary hover:opacity-90 transition-all disabled:opacity-50"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </div>
    </div>
  );
}
