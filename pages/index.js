import { useEffect, useState } from 'react'
import Header from '../components/Header'
import CategoryFilter from '../components/CategoryFilter'
import ProductCard from '../components/ProductCard'

export default function Home() {
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_BASE}/categories`)
      .then(res => res.json())
      .then(setCategories)

    fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products`)
      .then(res => res.json())
      .then(setProducts)
  }, [])

  const filtered = selectedCategory
    ? products.filter(p => p.category_id === selectedCategory)
    : products

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <main className="max-w-6xl mx-auto px-4 py-6">
        <CategoryFilter categories={categories} onSelect={setSelectedCategory} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {filtered.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </main>
    </div>
  )
}