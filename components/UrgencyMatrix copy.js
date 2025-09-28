import { useEffect, useState } from 'react'

export default function UrgencyMatrix() {
  const [demand, setDemand] = useState([])
  const [stock, setStock] = useState([])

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

  console.log('🔍 Demand response:', demand)
  console.log('🔍 Stock response:', stock)

  const merged = demand.map(d => {
    const s = stock.find(s => s.category === d.category)
    const total_ordered = Number(d.total_ordered) // ✅ from demand
    const total_stock = s ? Number(s.stock ?? s.total_stock) : 0 // ✅ from stock
    const ratio = total_ordered / (total_stock || 1)
    let status = '🟢 Stable'
    if (ratio > 0.8) status = '🔴 Urgent'
    else if (ratio > 0.4) status = '🟠 Watchlist'
    return { category: d.category, total_ordered, total_stock, status }
  })

  console.log('🔍 Merged matrix:', merged)

  return (
    <div className="bg-white p-4 rounded shadow mb-6">
      <h2 className="text-lg font-semibold mb-2">🚦 Category Urgency Matrix</h2>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left py-2">Category</th>
            <th className="text-left py-2">Ordered</th>
            <th className="text-left py-2">Stock</th>
            <th className="text-left py-2">Status</th>
          </tr>
        </thead>
        <tbody>
          {merged.map((row, i) => (
            <tr key={i} className="border-b">
              <td className="py-2">{row.category}</td>
              <td className="py-2">{row.total_ordered}</td>
              <td className="py-2">{row.total_stock}</td>
              <td className="py-2 font-bold">{row.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}