"use client";

import Link from "next/link";

interface Category {
  id: string;
  name: string;
  total: string;
  transaction_count: string;
}

interface Props {
  categories: Category[];
}

function fmt(n: string | number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(typeof n === "string" ? parseFloat(n) : n);
}

export function CategoryBreakdown({ categories }: Props) {
  const grandTotal = categories.reduce((s, c) => s + parseFloat(c.total), 0);

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="divide-y divide-gray-100">
        {categories.slice(0, 8).map((cat) => {
          const pct = grandTotal > 0 ? (parseFloat(cat.total) / grandTotal) * 100 : 0;
          return (
            <div key={cat.id} className="px-4 py-3 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between mb-1">
                <Link
                  href={`/dashboard/categories/${cat.id}/merchants`}
                  className="text-sm font-medium text-gray-900 hover:text-blue-600"
                >
                  {cat.name}
                </Link>
                <span className="text-sm text-gray-900">{fmt(cat.total)}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                  <div
                    className="bg-blue-500 h-1.5 rounded-full"
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>
                <span className="text-xs text-gray-400 w-10 text-right">{pct.toFixed(0)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
