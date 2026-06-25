import Link from "next/link";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4">
        <Link href="/dashboard" className="text-xl font-semibold text-gray-900 hover:text-blue-600 transition-colors">
          Commonwealth
        </Link>
        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">filler mode</span>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
