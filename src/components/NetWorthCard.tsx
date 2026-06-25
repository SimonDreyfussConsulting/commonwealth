"use client";

interface Props {
  investmentAssets: number;
  totalLiabilities: number;
  netWorth: number;
}

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function NetWorthCard({ investmentAssets, totalLiabilities, netWorth }: Props) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">Net Worth</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div>
          <p className="text-3xl font-bold text-gray-900">{fmt(netWorth)}</p>
          <p className="text-xs text-gray-400 mt-1">Total net worth</p>
        </div>
        <div>
          <p className="text-xl font-semibold text-green-700">{fmt(investmentAssets)}</p>
          <p className="text-xs text-gray-400 mt-1">Investment assets</p>
        </div>
        <div>
          <p className="text-xl font-semibold text-red-600">{fmt(totalLiabilities)}</p>
          <p className="text-xs text-gray-400 mt-1">Total liabilities</p>
        </div>
      </div>
    </div>
  );
}
