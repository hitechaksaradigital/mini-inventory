"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/app/page";

interface AdjustStockModalProps {
  product: Product;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AdjustStockModal({ product, onClose, onSuccess }: AdjustStockModalProps) {
  const [type, setType] = useState<"in" | "out">("in");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    const qty = parseInt(quantity);
    if (!qty || qty <= 0) {
      setError("Jumlah harus lebih dari 0");
      return;
    }

    if (type === "out" && qty > product.stock) {
      setError("Stok tidak mencukupi");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Create adjustment record
      const { error: adjustmentError } = await supabase.from("stock_adjustments").insert({
        product_id: product.id,
        type,
        quantity: qty,
        note: note || null,
      });

      if (adjustmentError) throw adjustmentError;

      // Update stock
      const newStock = type === "in" ? product.stock + qty : product.stock - qty;
      const { error: updateError } = await supabase
        .from("products")
        .update({ stock: newStock })
        .eq("id", product.id);

      if (updateError) throw updateError;

      onSuccess();
    } catch (err) {
      setError((err as Error)?.message || "Gagal menyesuaikan stok");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="modal-overlay absolute inset-0" onClick={onClose}></div>
      <div className="bg-surface-container-lowest w-full max-w-md rounded-xl shadow-lg relative z-10 overflow-hidden border border-outline-variant">
        <div className="p-6 border-b border-outline-variant flex justify-between items-center">
          <h3 className="text-xl font-semibold leading-7">Penyesuaian Stok</h3>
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
            <p className="text-base font-bold">{product.name}</p>
            <p className="text-xs text-on-surface-variant">Stok saat ini: {product.stock} Unit</p>
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
                Tipe
              </label>
              <select
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 focus:ring-2 focus:ring-primary outline-none text-sm"
                value={type}
                onChange={(e) => setType(e.target.value as "in" | "out")}
              >
                <option value="in">Stok Masuk (+)</option>
                <option value="out">Stok Keluar (-)</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
                Jumlah
              </label>
              <input
                className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 focus:ring-2 focus:ring-primary outline-none text-sm"
                placeholder="0"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
              Keterangan / Ref #
            </label>
            <textarea
              className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 focus:ring-2 focus:ring-primary outline-none text-sm h-24 resize-none"
              placeholder="Alasan penyesuaian..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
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