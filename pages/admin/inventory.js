import { useEffect, useState } from 'react'

export default function InventoryManager() {
  const [products, setProducts] = useState(null)
  const [categories, setCategories] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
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
        console.error('❌ Inventory fetch error:', err)
        setProducts([])
        setCategories([])
      }
    }

    fetchData()
  }, [])

  const filteredProducts = Array.isArray(products)
    ? products.filter(p => {
        const matchesSearch = p.name?.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesCategory = selectedCategory === 'all' || p.category_id === parseInt(selectedCategory)
        return matchesSearch && matchesCategory
      })
    : []

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6">📦 Inventory Manager</h1>

      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by name"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="border rounded px-3 py-2 w-1/2"
        />
        <select
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
          className="border rounded px-3 py-2 w-1/2"
        >
          <option value="all">All Categories</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-200 text-left">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Stock</th>
              <th className="px-4 py-2">Price</th>
              <th className="px-4 py-2">Category</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map(p => (
              <tr key={p.id} className="border-t">
                <td className="px-4 py-2">{p.name}</td>
                <td className="px-4 py-2">{p.stock}</td>
                <td className="px-4 py-2">₹{p.price}</td>
                <td className="px-4 py-2">{categories.find(c => c.id === p.category_id)?.name || 'Unknown'}</td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan="4" className="px-4 py-4 text-center text-gray-500">
                  No matching products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}