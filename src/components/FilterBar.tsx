"use client";

interface FilterBarProps {
  category: string;
  status: string;
  onCategoryChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onReset: () => void;
}

const categories = ["Semua Kategori", "Elektronik", "Peralatan Kantor", "Komponen"];
const statuses = ["Semua Status", "Tersedia", "Stok Menipis", "Habis"];

export default function FilterBar({
  category,
  status,
  onCategoryChange,
  onStatusChange,
  onReset,
}: FilterBarProps) {
  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 mb-6 shadow-sm flex flex-wrap gap-4 items-center">
      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
          Filter Kategori
        </label>
        <select
          className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 text-sm focus:ring-1 focus:ring-primary outline-none"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
          Status Stok
        </label>
        <select
          className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-2 py-2 text-sm focus:ring-1 focus:ring-primary outline-none"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
        >
          {statuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="flex-1 min-w-[200px]">
        <label className="block text-xs font-semibold tracking-[0.05em] text-on-surface-variant mb-1 uppercase">
          Tag
        </label>
        <div className="flex gap-1">
          <span className="bg-surface-container-highest px-2 py-1 rounded text-xs cursor-pointer hover:bg-outline-variant">
            #Prioritas
          </span>
          <span className="bg-surface-container-highest px-2 py-1 rounded text-xs cursor-pointer hover:bg-outline-variant">
            #Import
          </span>
        </div>
      </div>

      <div className="flex items-end self-end h-10">
        <button
          onClick={onReset}
          className="h-10 px-6 border border-outline-variant rounded-lg text-sm text-on-surface-variant hover:bg-surface-container-low transition-colors flex items-center gap-2"
        >
          <span className="material-symbols-outlined">filter_list</span>
          Reset Filter
        </button>
      </div>
    </div>
  );
}
