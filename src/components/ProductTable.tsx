"use client";

import type { Product } from "@/app/page";

interface ProductTableProps {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
  loading: boolean;
  onPageChange: (page: number) => void;
  onAdjust: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

function getStockStatus(stock: number) {
  if (stock === 0) return { color: "bg-red-600", textColor: "text-red-600", label: "Habis" };
  if (stock <= 20) return { color: "bg-amber-500", textColor: "text-amber-700", label: "Menipis" };
  return { color: "bg-emerald-500", textColor: "", label: "Tersedia" };
}

function ProductImage({ imageUrl, name }: { imageUrl: string | null; name: string }) {
  if (imageUrl) {
    return (
      <img
        className="w-full h-full object-cover"
        src={imageUrl}
        alt={name}
      />
    );
  }
  return (
    <div className="w-full h-full flex items-center justify-center bg-surface-container-high text-on-surface-variant">
      <span className="material-symbols-outlined text-xl">inventory_2</span>
    </div>
  );
}

export default function ProductTable({
  products,
  total,
  page,
  totalPages,
  loading,
  onPageChange,
  onAdjust,
  onEdit,
  onDelete,
}: ProductTableProps) {
  const startItem = (page - 1) * 10 + 1;
  const endItem = Math.min(page * 10, total);

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-sm overflow-hidden">
      <table className="w-full text-left border-collapse zebra-table">
        <thead>
          <tr className="bg-surface-container-low border-b border-outline-variant">
            <th className="px-4 py-4 text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase">
              Produk
            </th>
            <th className="px-4 py-4 text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase">
              SKU
            </th>
            <th className="px-4 py-4 text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase">
              Kategori
            </th>
            <th className="px-4 py-4 text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase">
              Stok Saat Ini
            </th>
            <th className="px-4 py-4 text-xs font-semibold tracking-[0.05em] text-on-surface-variant uppercase text-right">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {loading ? (
            <tr>
              <td colSpan={5} className="px-4 py-12 text-center text-on-surface-variant">
                <div className="flex flex-col items-center gap-2">
                  <span className="material-symbols-outlined animate-spin text-3xl">progress_activity</span>
                  <span>Memuat data...</span>
                </div>
              </td>
            </tr>
          ) : products.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-12 text-center text-on-surface-variant">
                <div className="flex flex-col items-center gap-2">
                  <span className="material-symbols-outlined text-4xl">inventory</span>
                  <span className="text-base font-medium">Tidak ada produk ditemukan</span>
                  <span className="text-xs">Coba ubah filter atau tambah produk baru</span>
                </div>
              </td>
            </tr>
          ) : (
            products.map((product) => {
              const stockStatus = getStockStatus(product.stock);
              return (
                <tr
                  key={product.id}
                  className="border-b border-outline-variant hover:bg-surface-container transition-colors"
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded bg-surface-container-high overflow-hidden border border-outline-variant flex-shrink-0">
                        <ProductImage imageUrl={product.imageUrl} name={product.name} />
                      </div>
                      <div>
                        <p className="font-bold text-on-surface">{product.name}</p>
                        {product.variant && (
                          <span className="text-on-surface-variant text-xs">
                            Varian: {product.variant}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 font-medium tabular-nums">{product.sku}</td>
                  <td className="px-4 py-4">
                    <span className="bg-secondary-container text-on-secondary-container px-2 py-1 rounded-full text-xs">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1">
                      <span className={`status-dot ${stockStatus.color}`}></span>
                      <span className={`font-bold ${stockStatus.textColor}`}>{product.stock}</span>
                      <span className="text-on-surface-variant text-xs">Unit</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        className="text-primary hover:bg-surface-container-highest p-1.5 rounded transition-colors"
                        onClick={() => onAdjust(product)}
                        title="Adjust Stock"
                      >
                        <span className="material-symbols-outlined">unfold_more</span>
                      </button>
                      <button
                        className="text-on-surface-variant hover:text-primary transition-colors p-1.5"
                        onClick={() => onEdit(product)}
                        title="Edit"
                      >
                        <span className="material-symbols-outlined">edit</span>
                      </button>
                      <button
                        className="text-error hover:bg-error-container p-1.5 rounded transition-colors"
                        onClick={() => onDelete(product)}
                        title="Delete"
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="p-4 flex justify-between items-center bg-surface-container-low border-t border-outline-variant">
        <span className="text-xs text-on-surface-variant">
          {total > 0 ? `Menampilkan ${startItem}-${endItem} dari ${total} produk` : "Tidak ada produk"}
        </span>
        <div className="flex gap-1">
          <button
            className="px-2 py-1 border border-outline-variant rounded hover:bg-surface-container-highest disabled:opacity-50 text-sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            let pageNum: number;
            if (totalPages <= 5) {
              pageNum = i + 1;
            } else if (page <= 3) {
              pageNum = i + 1;
            } else if (page >= totalPages - 2) {
              pageNum = totalPages - 4 + i;
            } else {
              pageNum = page - 2 + i;
            }
            return (
              <button
                key={pageNum}
                className={`px-2 py-1 rounded text-sm ${
                  pageNum === page
                    ? "bg-primary text-on-primary"
                    : "border border-outline-variant hover:bg-surface-container-highest"
                }`}
                onClick={() => onPageChange(pageNum)}
              >
                {pageNum}
              </button>
            );
          })}
          <button
            className="px-2 py-1 border border-outline-variant rounded hover:bg-surface-container-highest disabled:opacity-50 text-sm"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
