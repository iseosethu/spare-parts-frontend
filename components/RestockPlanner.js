import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

export default function RestockPlanner() {
    const [items, setItems] = useState([])

    useEffect(() => {
        const fetchLowStock = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products/low-stock`)
                const data = await res.json()
                setItems(Array.isArray(data) ? data : [])
                if (data.length > 0) {
                    data.forEach(item => {
                        if (item.quantity <= 3) {
                            toast.warn(`${item.name} — only ${item.quantity} left`, {
                                position: 'bottom-left',
                                autoClose: 5000
                            })
                        }
                    })
                }
            } catch (err) {
                console.error('❌ Failed to fetch low-stock products:', err)
            }
        }

        fetchLowStock()
    }, [])


    if (items.length === 0) return null

    return (
        <div className="bg-white p-4 rounded shadow mb-6">
            <h2 className="text-lg font-semibold mb-2">📦 Restock Planner</h2>
            <button
                onClick={() => {
                    const headers = ['Product', 'Category', 'Stock']
                    const rows = items.map(item => [item.name, item.category || 'Uncategorized', item.quantity])
                    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
                    const url = URL.createObjectURL(blob)
                    const link = document.createElement('a')
                    link.href = url
                    link.setAttribute('download', 'restock-list.csv')
                    document.body.appendChild(link)
                    link.click()
                    document.body.removeChild(link)
                }}
                className="mb-4 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
            >
                📤 Export Restock List
            </button>
            <table className="w-full text-sm">
                <thead>
                    <tr className="text-left border-b">
                        <th className="py-2">Product</th>
                        <th className="py-2">Category</th>
                        <th className="py-2">Stock</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map(item => (
                        <tr key={item.id} className="border-b">
                            <td className="py-2">{item.name}</td>
                            <td className="py-2">{item.category || 'Uncategorized'}</td>
                            <td className="py-2 text-red-600 font-bold">{item.stock}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}