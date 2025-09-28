import { useEffect, useState } from 'react'

export default function InventoryManager() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const itemsPerPage = 10

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products`)
      .then(res => res.json())
      .then(data => {
        console.log('✅ Products fetched:', data)
        setProducts(data)
      })

    fetch(`${process.env.NEXT_PUBLIC_API_BASE}/categories`)
      .then(res => res.json())
      .then(data => {
        console.log('✅ Categories fetched:', data)
        setCategories(data)
      })
  }, [])

  const getCategoryName = (id) => {
    const cat = categories.find(c => c.id === id)
    return cat ? cat.name : 'Unknown'
  }

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || p.category_id === parseInt(selectedCategory)
    return matchesSearch && matchesCategory
  })

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const handleJumpTo = (e) => {
    const page = parseInt(e.target.value)
    if (!isNaN(page) && page >= 1 && page <= totalPages) {
      setCurrentPage(page)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6">📦 Inventory Snapshot</h1>

      <div className="flex items-center gap-4 mb-4">
        <input
          type="text"
          placeholder="Search product..."
          value={searchTerm}
          onChange={e => {
            setSearchTerm(e.target.value)
            setCurrentPage(1)
          }}
          className="border rounded px-3 py-2 w-64"
        />

        <select
          value={selectedCategory}
          onChange={e => {
            setSelectedCategory(e.target.value)
            setCurrentPage(1)
          }}
          className="border rounded px-3 py-2"
        >
          <option value="all">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto bg-white rounded shadow mb-4">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-200 text-left">
            <tr>
              <th className="px-4 py-2">Product</th>
              <th className="px-4 py-2">Stock</th>
              <th className="px-4 py-2">Price (₹)</th>
              <th className="px-4 py-2">Category</th>
            </tr>
          </thead>
          <tbody>
            {paginatedProducts.map(p => (
              <tr key={p.id} className="border-t">
                <td className="px-4 py-2 font-medium">{p.name}</td>
                <td className="px-4 py-2">{p.stock}</td>
                <td className="px-4 py-2">{p.price}</td>
                <td className="px-4 py-2">{getCategoryName(p.category_id)}</td>
              </tr>
            ))}
            {paginatedProducts.length === 0 && (
              <tr>
                <td colSpan="4" className="px-4 py-4 text-center text-gray-500">
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 bg-gray-300 rounded mr-2 disabled:opacity-50"
          >
            Prev
          </button>
          <button
            onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>

        <div>
          <span className="mr-2">Jump to page:</span>
          <input
            type="number"
            min="1"
            max={totalPages}
            value={currentPage}
            onChange={handleJumpTo}
            className="w-16 border rounded px-2 py-1"
          />
          <span className="ml-2">of {totalPages}</span>
        </div>
      </div>
    </div>
  )
}