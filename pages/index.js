import { useEffect, useState } from 'react'
import ProductCard from '../components/ProductCard'
import CategoryFilter from '../components/CategoryFilter'
import { useCart } from '../context/CartContext'


export default function Home() {
  const { cart } = useCart()
  const [products, setProducts] = useState(null)
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const prodRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products?limit=1000&offset=0`)
        const prodData = await prodRes.json()
        setProducts(prodData.products)

        const catRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/categories`)
        const catData = await catRes.json()
        setCategories(catData)
      } catch (err) {
        console.error('❌ Home fetch error:', err)
        setProducts([])
        setCategories([])
      }
    }

    fetchData()
  }, [])

  const filtered = Array.isArray(products)
    ? products.filter(p => selectedCategory === 'all' || p.category_id === parseInt(selectedCategory))
    : []

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6">🛒 Browse Products</h1>
      <div className="text-right text-sm text-gray-700 mb-2">
        🛒 Cart: {cart.length} item{cart.length !== 1 ? 's' : ''}
      </div>


      <CategoryFilter categories={categories} onSelect={setSelectedCategory} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
        {Array.isArray(filtered) && filtered.length > 0 ? (
          filtered.map(product => (
            <ProductCard key={product.id} product={product} />
          ))
        ) : (
          <p className="text-gray-500 col-span-full">No products found for this category.</p>
        )}
      </div>
    </div>
  )
}