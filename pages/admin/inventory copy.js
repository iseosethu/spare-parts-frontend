import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

export default function InventoryManager() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [editing, setEditing] = useState({})

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products`)
      .then(res => res.json())
      .then(data => {
        console.log('✅ Products fetched:', data)
        setProducts(data)

        const initialEditing = {}
        data.forEach(p => {
          initialEditing[p.id] = {
            stock: p.stock,
            price: p.price,
            category_id: p.category_id
          }
        })
        setEditing(initialEditing)
      })

    fetch(`${process.env.NEXT_PUBLIC_API_BASE}/categories`)
      .then(res => res.json())
      .then(data => {
        console.log('✅ Categories fetched:', data)
        setCategories(data)
      })
  }, [])

  const handleChange = (id, field, value) => {
    setEditing(prev => ({
      ...prev,
      [id]: {
        stock: prev[id]?.stock ?? products.find(p => p.id === id)?.stock,
        price: prev[id]?.price ?? products.find(p => p.id === id)?.price,
        category_id: prev[id]?.category_id ?? products.find(p => p.id === id)?.category_id,
        [field]: value
      }
    }))
  }

  const handleSave = async (id) => {
    const updated = editing[id]
    if (!updated || updated.stock == null || updated.price == null || updated.category_id == null) {
      toast.error('Please fill all fields before saving.')
      return
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      })

      const result = await res.json()
      console.log('✅ Product updated:', result)

      if (result.error) {
        console.error('❌ Backend error:', result.error)
        toast.error(`Update failed: ${result.error}`)
        return
      }

      setProducts(prev =>
        prev.map(p => (p.id === id ? { ...p, ...updated } : p))
      )
      setEditing(prev => {
        const copy = { ...prev }
        delete copy[id]
        return copy
      })

      toast.success('Product updated successfully!')
    } catch (err) {
      console.error('❌ Update failed:', err)
      toast.error('Network error or invalid response')
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6">🛠️ Inventory Manager</h1>

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full table-auto">
          <thead className="bg-gray-200 text-left">
            <tr>
              <th className="px-4 py-2">Product</th>
              <th className="px-4 py-2">Stock</th>
              <th className="px-4 py-2">Price (₹)</th>
              <th className="px-4 py-2">Category</th>
              <th className="px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} className="border-t">
                <td className="px-4 py-2 font-medium">{p.name}</td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    value={editing[p.id]?.stock}
                    onChange={e => handleChange(p.id, 'stock', parseInt(e.target.value))}
                    className="w-20 border rounded px-2 py-1"
                  />
                </td>
                <td className="px-4 py-2">
                  <input
                    type="number"
                    value={editing[p.id]?.price}
                    onChange={e => handleChange(p.id, 'price', e.target.value)}
                    className="w-24 border rounded px-2 py-1"
                  />
                </td>
                <td className="px-4 py-2">
                  <select
                    value={editing[p.id]?.category_id}
                    onChange={e => handleChange(p.id, 'category_id', parseInt(e.target.value))}
                    className="border rounded px-2 py-1"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => handleSave(p.id)}
                    className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 transition"
                  >
                    Save
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}