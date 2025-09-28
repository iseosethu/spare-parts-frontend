import { useEffect, useState } from 'react'

export default function CategoryManager() {
    const [categories, setCategories] = useState([])
    const [name, setName] = useState('')
    const [editingId, setEditingId] = useState(null)
    const [toast, setToast] = useState(null)

    useEffect(() => {
        fetchCategories()
    }, [])


    const fetchCategories = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/categories`)
            const data = await res.json()
            setCategories(data)
        } catch (err) {
            console.error('❌ Failed to fetch categories:', err)
            setCategories([])
        }
    }

    const showToast = (msg) => {
        setToast(msg)
        setTimeout(() => setToast(null), 3000)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const method = editingId ? 'PUT' : 'POST'
        const url = `${process.env.NEXT_PUBLIC_API_BASE}/categories${editingId ? `/${editingId}` : ''}`

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        })

        const data = await res.json()
        if (data.success) {
            showToast(editingId ? '✅ Category updated' : '✅ Category created')
            setName('')
            setEditingId(null)
            fetchCategories()
        } else {
            showToast('❌ Error: ' + (data.error || 'Unknown'))
        }
    }

    const handleEdit = (cat) => {
        setName(cat.name)
        setEditingId(cat.id)
    }

    const handleDelete = async (id) => {
        if (!confirm('Delete this category?')) return
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/categories/${id}`, { method: 'DELETE' })
        const data = await res.json()
        if (data.success) {
            showToast('🗑️ Category deleted')
            fetchCategories()
        } else {
            showToast('❌ Delete failed')
        }
    }

    return (
        <div className="min-h-screen bg-gray-100 p-6">
            <h1 className="text-2xl font-bold mb-6">📁 Category Management</h1>

            {toast && <div className="mb-4 bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded">{toast}</div>}

            <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 space-y-4">
                <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Category name"
                    className="w-full border rounded px-3 py-2"
                    required
                />
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
                    {editingId ? 'Update Category' : 'Create Category'}
                </button>
            </form>

            <div className="overflow-x-auto bg-white rounded shadow">
                <table className="min-w-full table-auto">
                    <thead className="bg-gray-200 text-left">
                        <tr>
                            <th className="px-4 py-2">Name</th>
                            <th className="px-4 py-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.map(cat => (
                            <tr key={cat.id} className="border-t">
                                <td className="px-4 py-2">{cat.name}</td>
                                <td className="px-4 py-2 space-x-2">
                                    <button onClick={() => handleEdit(cat)} className="text-blue-600">Edit</button>
                                    <button onClick={() => handleDelete(cat.id)} className="text-red-600">Delete</button>
                                </td>
                            </tr>
                        ))}
                        {categories.length === 0 && (
                            <tr>
                                <td colSpan="2" className="px-4 py-4 text-center text-gray-500">
                                    No categories found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}