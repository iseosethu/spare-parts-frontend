import Link from 'next/link'

export default function Header() {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-900">🔧 Spare Parts Store</h1>
        <Link href="/cart" className="text-sm text-blue-600 hover:underline">
          View Cart
        </Link>
      </div>
    </header>
  )
}