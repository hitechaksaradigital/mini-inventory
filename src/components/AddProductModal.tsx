"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

interface AddProductModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const categories = ["Elektronik", "Peralatan Kantor", "Komponen"];

export default function AddProductModal({ onClose, onSuccess }: AddProductModalProps) {
  const [name, setName] = useState("");
  const [variant, setVariant] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState(0);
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
      const { error: insertError } = await supabase.from("products").insert({
        name,
        variant: variant || null,
        sku,
        category,
        stock: stock || 0,
        image_url: null,
      });

      if (insertError) {
        if (insertError.message?.includes("duplicate") || insertError.message?.includes("unique")) {
          setError("SKU sudah ada");
        } else {
          setError(insertError.message || "Gagal menambahkan produk");
        }
        return;
      }

      onSuccess();
    } catch {
      setError("Gagal menambahkan produk");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="modal-overlay absolute inset-0" onClick={onClose}></div>
      <div className="bg-surface-container-lowest w-full max-w-2xl rounded-xl shadow-lg relative z-10 overflow-hidden border border-outline-variant">
        <div className="p-6 border-b border-outline-variant flex justify-between items-center">
          <h3 className="text-xl font-semibold leading-7">Tambah Produk Baru</h3>
          <button className="p-1 hover:bg-surface-container-high rounded-full" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="p-6 grid grid-cols-2 gap-6">
          {error && (
            <div className="col-span-2 bg-error-container text-on-error-container px-4 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}
          <div className="col-span-2">
            <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
              Nama Produk
            </label>
            <input
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 outline-none focus:ring-2 focus:ring-primary text-sm"
              placeholder="Masukkan nama barang..."
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
              SKU / Kode Barang
            </label>
            <input
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 outline-none focus:ring-2 focus:ring-primary text-sm"
              placeholder="Contoh: EL-001"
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
              <option value="">Pilih Kategori</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
              Varian
            </label>
            <input
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 outline-none focus:ring-2 focus:ring-primary text-sm"
              placeholder="Contoh: Black RGB"
              type="text"
              value={variant}
              onChange={(e) => setVariant(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
              Stok Awal
            </label>
            <input
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 outline-none focus:ring-2 focus:ring-primary text-sm"
              placeholder="0"
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(parseInt(e.target.value) || 0)}
            />
          </div>
          <div className="col-span-2">
            <div className="border-2 border-dashed border-outline-variant rounded-xl p-8 flex flex-col items-center justify-center hover:bg-surface-container-low transition-colors cursor-pointer">
              <span className="material-symbols-outlined text-[48px] text-on-surface-variant mb-2">
                upload_file
              </span>
              <p className="text-sm text-on-surface font-bold">Unggah Foto Produk</p>
              <p className="text-on-surface-variant text-xs text-center">
                Seret file ke sini atau klik untuk memilih file.
                <br />
                Maksimal 5MB, format JPG/PNG.
              </p>
            </div>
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
            {loading ? "Menyimpan..." : "Daftarkan Produk"}
          </button>
        </div>
      </div>
    </div>
  );
}
