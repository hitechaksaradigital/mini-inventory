"use client";

import { useState } from "react";
import type { Product } from "@/app/page";

interface DeleteConfirmModalProps {
  product: Product;
  onClose: () => void;
  onSuccess: () => void;
}

export default function DeleteConfirmModal({ product, onClose, onSuccess }: DeleteConfirmModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Gagal menghapus produk");
        return;
      }

      onSuccess();
    } catch {
      setError("Gagal menghapus produk");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="modal-overlay absolute inset-0" onClick={onClose}></div>
      <div className="bg-surface-container-lowest w-full max-w-sm rounded-xl shadow-lg relative z-10 overflow-hidden border border-outline-variant">
        <div className="p-6 border-b border-outline-variant flex justify-between items-center">
          <h3 className="text-xl font-semibold leading-7 text-error">Hapus Produk</h3>
          <button className="p-1 hover:bg-surface-container-high rounded-full" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="p-6">
          {error && (
            <div className="bg-error-container text-on-error-container px-4 py-2 rounded-lg text-sm mb-4">
              {error}
            </div>
          )}
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-error-container flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-error text-2xl">warning</span>
            </div>
            <div>
              <p className="text-sm text-on-surface">
                Apakah Anda yakin ingin menghapus produk{" "}
                <strong>{product.name}</strong>?
              </p>
              <p className="text-xs text-on-surface-variant mt-1">
                Tindakan ini tidak dapat dibatalkan.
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
            className="px-6 py-2 rounded-lg text-sm bg-error text-on-error hover:opacity-90 transition-all disabled:opacity-50"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? "Menghapus..." : "Hapus Produk"}
          </button>
        </div>
      </div>
    </div>
  );
}
