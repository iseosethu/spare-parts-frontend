import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'

export default function UrgencyMatrix() {
  const [demand, setDemand] = useState([])
  const [stock, setStock] = useState([])
  const [merged, setMerged] = useState([])

  useEffect(() => {
    const fetchData = async () => {
      const [dRes, sRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_BASE}/orders/category-demand`),
        fetch(`${process.env.NEXT_PUBLIC_API_BASE}/products/category-stock`)
      ])
      const demandData = await dRes.json()
      const stockData = await sRes.json()
      setDemand(Array.isArray(demandData) ? demandData : [])
      setStock(Array.isArray(stockData) ? stockData : [])
    }

    fetchData()
  }, [])

  useEffect(() => {
    const matrix = demand.map(d => {
      const s = stock.find(s => s.category === d.category)
      const total_ordered = Number(d.total_ordered)
      const total_stock = s ? Number(s.stock ?? s.total_stock) : 0
      const ratio = total_ordered / (total_stock || 1)
      let status = '🟢 Stable'
      if (ratio > 0.8) status = '🔴 Urgent'
      else if (ratio > 0.4) status = '🟠 Watchlist'

      if (status === '🔴 Urgent') {
        toast.error(`${d.category} is critically low on stock!`)
      }

      const suggested_reorder = Math.ceil(total_ordered * 1.5)

      return {
        category: d.category,
        total_ordered,
        total_stock,
        status,
        suggested_reorder
      }
    })

    setMerged(matrix)
    console.log('🔍 Merged matrix:', matrix)
  }, [demand, stock])

  const exportCSV = () => {
    const header = ['Category', 'Ordered', 'Stock', 'Status', 'Suggested Reorder']
    const rows = merged.map(row => [
      row.category,
      row.total_ordered,
      row.total_stock,
      row.status,
      row.suggested_reorder
    ])
    const csvContent = [header, ...rows]
      .map(r => r.join(','))
      .join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'urgency-matrix.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="bg-white p-4 rounded shadow mb-6">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-semibold">🚦 Category Urgency Matrix</h2>
        <button
          onClick={exportCSV}
          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
        >
          Export CSV
        </button>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-2">Category</th>
            <th className="text-left py-2">Ordered</th>
            <th className="text-left py-2">Stock</th>
            <th className="text-left py-2">Status</th>
            <th className="text-left py-2">Suggested Reorder</th>
          </tr>
        </thead>
        <tbody>
          {merged.map((row, i) => (
            <tr key={i} className="border-b">
              <td className="py-2">{row.category}</td>
              <td className="py-2">{row.total_ordered}</td>
              <td className="py-2">{row.total_stock}</td>
              <td className="py-2 font-bold">{row.status}</td>
              <td className="py-2">{row.suggested_reorder}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}