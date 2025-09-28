import Image from 'next/image'
import { useEffect, useState } from 'react'

export default function ProductManager() {
    const [products, setProducts] = useState(null)
    const [categories, setCategories] = useState([])
    const [form, setForm] = useState({ name: '', stock: '', price: '', category_id: '' })
    const [imageFile, setImageFile] = useState(null)
    const [editingId, setEditingId] = useState(null)
    const [toast, setToast] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [page, setPage] = useState(1)
    const [total, setTotal] = useState(0)

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products?limit=10&offset=${(page - 1) * 10}`)
                const data = await res.json()
                console.log('📦 Received products:', data.products)
                console.log('📦 Total count:', data.total)
                setProducts(data.products)
                setTotal(data.total)

            } catch (err) {
                console.error('❌ Product fetch failed:', err)
                setProducts([])
            }
        }

        fetchProducts()

        fetch(`${process.env.NEXT_PUBLIC_API_BASE}/categories`)
            .then(res => res.json())
            .then(setCategories)
    }, [page])

    useEffect(() => {
        setPage(1)
    }, [searchTerm, selectedCategory])

    const showToast = (msg) => {
        setToast(msg)
        setTimeout(() => setToast(null), 3000)
    }

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        let image_url = ''

        if (imageFile) {
            const formData = new FormData()
            formData.append('image', imageFile)

            const uploadRes = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products/upload`, {
                method: 'POST',
                body: formData
            })

            const uploadData = await uploadRes.json()
            if (uploadData.success) image_url = uploadData.filename
        }

        const method = editingId ? 'PUT' : 'POST'
        const url = `${process.env.NEXT_PUBLIC_API_BASE}/products${editingId ? `/${editingId}` : ''}`

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...form, image_url })
        })

        const data = await res.json()
        if (data.success) {
            showToast(editingId ? '✅ Product updated' : '✅ Product created')
            setForm({ name: '', stock: '', price: '', category_id: '' })
            setImageFile(null)
            setEditingId(null)
            const refreshed = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products?limit=10&offset=${(page - 1) * 10}`).then(r => r.json())
            setProducts(refreshed.products)
            setTotal(refreshed.total)
        } else {
            showToast('❌ Error: ' + (data.error || 'Unknown'))
        }
    }

    const handleEdit = (p) => {
        setForm({
            name: p.name,
            stock: p.stock,
            price: p.price,
            category_id: p.category_id
        })
        setEditingId(p.id)
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this product?')) return
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products/${id}`, { method: 'DELETE' })
        const data = await res.json()
        if (data.success) {
            showToast('🗑️ Product deleted')
            const refreshed = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products?limit=10&offset=${(page - 1) * 10}`).then(r => r.json())
            setProducts(refreshed.products)
            setTotal(refreshed.total)
        } else {
            showToast('❌ Delete failed')
        }
    }

    const filteredProducts = Array.isArray(products) ? products.filter(p => {
        const matchesName = p.name.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesCategory = selectedCategory === 'all' || p.category_id === parseInt(selectedCategory)
        return matchesName && matchesCategory
    }) : []

    console.log('🔍 Filtered products:', filteredProducts)

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <h1 className="text-2xl font-bold mb-6">🛠️ Product Management</h1>

            {toast && <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded">{toast}</div>}

            <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 space-y-4">
                <input name="name" value={form.name} onChange={handleChange} placeholder="Product name" className="w-full border rounded px-3 py-2" required />
                <input name="stock" value={form.stock} onChange={handleChange} placeholder="Stock" type="number" className="w-full border rounded px-3 py-2" required />
                <input name="price" value={form.price} onChange={handleChange} placeholder="Price (₹)" type="number" className="w-full border rounded px-3 py-2" required />
                <select name="category_id" value={form.category_id} onChange={handleChange} className="w-full border rounded px-3 py-2" required>
                    <option value="">Select category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} className="w-full border rounded px-3 py-2" />
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">{editingId ? 'Update Product' : 'Create Product'}</button>
            </form>

            <div className="flex gap-4 mb-4">
                <input type="text" placeholder="Search by name" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="border rounded px-3 py-2 w-1/2" />
                <select value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)} className="border rounded px-3 py-2 w-1/2">
                    <option value="all">All Categories</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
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
                            <th className="px-4 py-2">Image</th>
                            <th className="px-4 py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map(p => (
                            <tr key={p.id} className="border-t">
                                <td className="px-4 py-2">{p.name}</td>
                                <td className="px-4 py-2">{p.stock}</td>
                                <td className="px-4 py-2">₹{p.price}</td>
                                <td className="px-4 py-2">{categories.find(c => c.id === p.category_id)?.name || 'Unknown'}</td>
                                <td className="px-4 py-2">
                                    {p.image_url ? (
                                        <img src={`${process.env.NEXT_PUBLIC_API_BASE}/uploads/${p.image_url}`} alt="Product" className="h-12 w-12 object-cover rounded" />
                                    ) : (
                                        <span className="text-gray-400">No image</span>
                                    )}
                                </td>
                                <td className="px-4 py-2 space-x-2">
                                    <button onClick={() => handleEdit(p)} className="text-blue-600">Edit</button>
                                    <button onClick={() => handleDelete(p.id)} className="text-red-600">Delete</button>
                                </td>
                            </tr>
                        ))}
                        {filteredProducts.length === 0 && (
                            <tr>
                                <td colSpan="6" className="px-4 py-4 text-center text-gray-500">
                                    No products match your search.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-between items-center mt-4">
                <button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                >
                    ← Previous
                </button>
                <span>Page {page}</span>
                <button
                    disabled={page * 10 >= total}
                    onClick={() => setPage(page + 1)}
                    className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                >
                    Next →
                </button>
            </div>
        </div>
    )
}