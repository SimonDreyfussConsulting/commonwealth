"use client";

interface Holding {
  symbol: string;
  current_value: string;
  quantity: string;
  cost_basis: string;
  account_name: string;
}

interface Props {
  holdings: Holding[];
}

function fmt(n: string | number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(typeof n === "string" ? parseFloat(n) : n);
}

export function HoldingsSummary({ holdings }: Props) {
  const total = holdings.reduce((s, h) => s + parseFloat(h.current_value), 0);

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-100 bg-gray-50 flex justify-between text-xs font-medium text-gray-500">
        <span>Total</span>
        <span>{fmt(total)}</span>
      </div>
      <div className="divide-y divide-gray-100">
        {holdings.map((h, i) => {
          const gain = parseFloat(h.current_value) - parseFloat(h.cost_basis);
          const gainPct = parseFloat(h.cost_basis) > 0 ? (gain / parseFloat(h.cost_basis)) * 100 : 0;
          return (
            <div key={i} className="px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-gray-900">{h.symbol}</p>
                <p className="text-xs text-gray-400">{h.account_name}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{fmt(h.current_value)}</p>
                <p className={`text-xs ${gain >= 0 ? "text-green-600" : "text-red-500"}`}>
                  {gain >= 0 ? "+" : ""}{gainPct.toFixed(1)}%
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
