import { useEffect, useState, useRef } from 'react'
import Chart from 'chart.js/auto'

export default function Dashboard() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [orders, setOrders] = useState([])

  const stockChartRef = useRef(null)
  const categoryChartRef = useRef(null)
  const stockChartInstance = useRef(null)
  const categoryChartInstance = useRef(null)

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

    fetch(`${process.env.NEXT_PUBLIC_API_BASE}/orders`)
      .then(res => res.json())
      .then(data => {
        console.log('✅ Orders fetched:', data)
        setOrders(data)
      })
  }, [])

  useEffect(() => {
    if (products.length > 0 && stockChartRef.current) {
      const ctx = stockChartRef.current.getContext('2d')
      if (stockChartInstance.current) {
        stockChartInstance.current.destroy()
      }

      stockChartInstance.current = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: products.map(p => p.name),
          datasets: [{
            label: 'Stock',
            data: products.map(p => p.stock),
            backgroundColor: 'rgba(59, 130, 246, 0.6)'
          }]
        }
      })
    }
  }, [products])

  useEffect(() => {
    if (products.length > 0 && categories.length > 0 && categoryChartRef.current) {
      console.log('🔍 Matching categories to products...')
      const ctx = categoryChartRef.current.getContext('2d')
      if (categoryChartInstance.current) {
        categoryChartInstance.current.destroy()
      }

      const counts = categories.map(cat => {
        const matchCount = products.filter(p => p.category_id === cat.id).length
        console.log(`📦 ${cat.name}: ${matchCount} products`)
        return matchCount
      })

      categoryChartInstance.current = new Chart(ctx, {
        type: 'pie',
        data: {
          labels: categories.map(c => c.name),
          datasets: [{
            data: counts,
            backgroundColor: [
              '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'
            ]
          }]
        }
      })
    }
  }, [products, categories])

  const lowStockItems = products.filter(p => p.stock < 5)

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6">📊 Admin Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold">Total Products</h2>
          <p className="text-3xl font-bold text-blue-600">{products.length}</p>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold">Total Categories</h2>
          <p className="text-3xl font-bold text-green-600">{categories.length}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded shadow mb-6">
        <h2 className="text-lg font-semibold mb-4">Inventory Overview</h2>
        <canvas ref={stockChartRef} id="stockChart" height="300" style={{ border: '1px solid #ccc' }}></canvas>
      </div>

      <div className="bg-white p-6 rounded shadow mb-6">
        <h2 className="text-lg font-semibold mb-4">Category Distribution</h2>
        <canvas ref={categoryChartRef} id="categoryChart" height="300" style={{ border: '1px solid #ccc' }}></canvas>
      </div>

      <div className="bg-white p-6 rounded shadow mb-6">
        <h2 className="text-lg font-semibold mb-4">🔔 Low-Stock Alerts</h2>
        {lowStockItems.length === 0 ? (
          <p className="text-green-600">All products are sufficiently stocked.</p>
        ) : (
          <ul className="space-y-2">
            {lowStockItems.map(item => (
              <li key={item.id} className="flex justify-between items-center bg-red-50 border border-red-300 p-3 rounded">
                <span className="font-medium text-red-700">{item.name}</span>
                <span className="text-sm text-red-600">Stock: {item.stock}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-lg font-semibold mb-4">🧾 Recent Orders</h2>
        {orders.length === 0 ? (
          <p className="text-gray-600">No orders have been placed yet.</p>
        ) : (
          <ul className="space-y-4">
            {orders.slice(0, 5).map(order => (
              <li key={order.id} className="border border-gray-300 p-4 rounded bg-white shadow-sm">
                <div className="font-semibold text-blue-700">{order.name}</div>
                <div className="text-sm text-gray-600">📞 {order.phone}</div>
                <div className="text-sm text-gray-600">🛒 Items: {order.items?.length || 0}</div>
                <div className="text-sm text-gray-600">💰 Total: ₹{order.total}</div>
                <div className="text-xs text-gray-500">🕒 {new Date(order.timestamp).toLocaleString()}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}