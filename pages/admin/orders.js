import { useEffect, useState } from 'react'
import { Bar, Pie } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  BarElement,
  ArcElement,
  CategoryScale,
  LinearScale,
  Title,
  Tooltip,
  Legend
} from 'chart.js'
import RestockPlanner from '@/components/RestockPlanner'
import CategoryDemandChart from '../../components/CategoryDemandChart'
import UrgencyMatrix from '@/components/UrgencyMatrix'

ChartJS.register(BarElement, ArcElement, CategoryScale, LinearScale, Title, Tooltip, Legend)

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [search, setSearch] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/orders`)
        const data = await res.json()
        setOrders(data)
      } catch (err) {
        console.error('❌ Failed to fetch orders:', err)
      }
    }

    fetchOrders()
  }, [])

  const filteredOrders = orders.filter(order => {
    const nameMatch = order.customer_name.toLowerCase().includes(search.toLowerCase())
    const orderDate = new Date(order.created_at).toISOString().split('T')[0]
    const dateMatch =
      (!startDate || orderDate >= startDate) &&
      (!endDate || orderDate <= endDate)
    return nameMatch && dateMatch
  })

  const handleExport = () => {
    const headers = ['Order ID', 'Customer Name', 'Phone', 'Address', 'Total', 'Created At']
    const rows = filteredOrders.map(order => [
      order.id,
      order.customer_name,
      order.phone,
      order.address,
      order.total,
      new Date(order.created_at).toLocaleString()
    ])

    const csvContent = [headers, ...rows]
      .map(row => row.map(val => `"${val}"`).join(','))
      .join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'orders.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const getChartData = () => {
    const grouped = {}

    filteredOrders.forEach(order => {
      const date = new Date(order.created_at).toLocaleDateString()
      grouped[date] = (grouped[date] || 0) + 1
    })

    return {
      labels: Object.keys(grouped),
      datasets: [
        {
          label: 'Orders',
          data: Object.values(grouped),
          backgroundColor: '#3b82f6'
        }
      ]
    }
  }

  const getCategoryData = () => {
    const categoryCount = {}

    filteredOrders.forEach(order => {
      order.items.forEach(item => {
        const category = item.category || 'Uncategorized'
        categoryCount[category] = (categoryCount[category] || 0) + item.quantity
      })
    })

    return {
      labels: Object.keys(categoryCount),
      datasets: [
        {
          data: Object.values(categoryCount),
          backgroundColor: [
            '#3b82f6',
            '#10b981',
            '#f59e0b',
            '#ef4444',
            '#8b5cf6',
            '#ec4899'
          ]
        }
      ]
    }
  }

  const totalRevenue = filteredOrders.reduce((sum, order) => sum + parseFloat(order.total), 0)

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-4">📦 Admin: Orders</h1>

      <input
        type="text"
        placeholder="Search by customer name..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 px-3 py-2 border rounded w-full max-w-md"
      />

      <div className="mb-4 flex flex-wrap gap-4 items-center">
        <div>
          <label className="text-sm mr-2">Start Date:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-2 py-1 border rounded"
          />
        </div>
        <div>
          <label className="text-sm mr-2">End Date:</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-2 py-1 border rounded"
          />
        </div>
        <button
          onClick={() => {
            const today = new Date().toISOString().split('T')[0]
            setStartDate(today)
            setEndDate(today)
          }}
          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Today
        </button>
        <button
          onClick={() => {
            const now = new Date()
            const start = new Date(now.setDate(now.getDate() - 6)).toISOString().split('T')[0]
            const end = new Date().toISOString().split('T')[0]
            setStartDate(start)
            setEndDate(end)
          }}
          className="px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700"
        >
          Last 7 Days
        </button>
      </div>

      {(startDate || endDate) && (
        <p className="text-sm text-gray-600 mb-2">
          Showing orders from <strong>{startDate || 'beginning'}</strong> to <strong>{endDate || 'now'}</strong>
        </p>
      )}

      <button
        onClick={handleExport}
        className="mb-6 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
      >
        📤 Export Orders to CSV
      </button>

      {filteredOrders.length > 0 && (
        <>
          <RestockPlanner />
          <CategoryDemandChart />
          <UrgencyMatrix />

          <div className="bg-white p-4 rounded shadow mb-6">
            <h2 className="text-lg font-semibold mb-2">📊 Orders Per Day</h2>
            <Bar
              data={getChartData()}
              options={{
                responsive: true,
                plugins: {
                  legend: { display: false }
                }
              }}
            />
          </div>

          <div className="bg-white p-4 rounded shadow mb-6">
            <h2 className="text-lg font-semibold mb-2">🧩 Category Breakdown</h2>
            <Pie
              data={getCategoryData()}
              options={{
                responsive: true,
                plugins: {
                  legend: { position: 'bottom' }
                }
              }}
            />
          </div>

          <div className="bg-white p-4 rounded shadow mb-6">
            <h2 className="text-lg font-semibold">💰 Total Revenue</h2>
            <p className="text-2xl font-bold text-green-700">₹{totalRevenue.toFixed(2)}</p>
          </div>
        </>
      )}

      {filteredOrders.length === 0 ? (
        <p className="text-gray-600">No matching orders found.</p>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map(order => (
            <div key={order.id} className="bg-white p-4 rounded shadow">
              <h2 className="font-semibold text-lg">Order #{order.id}</h2>
              <p className="text-sm text-gray-600">Customer: {order.customer_name}</p>
              <p className="text-sm text-gray-600">Phone: {order.phone}</p>
              <p className="text-sm text-gray-600">Address: {order.address}</p>
              <p className="text-sm text-gray-600">Total: ₹{order.total}</p>
              <p className="text-xs text-gray-500">Placed on: {new Date(order.created_at).toLocaleString()}</p>

              <div className="mt-2">
                <label className="text-sm font-medium text-gray-700 mr-2">Status:</label>
                <select
                  value={order.status}
                  onChange={async (e) => {
                    const newStatus = e.target.value
                    try {
                      await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/orders/${order.id}/status`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ status: newStatus })
                      })
                      setOrders(prev =>
                        prev.map(o => (o.id === order.id ? { ...o, status: newStatus } : o))
                      )
                    } catch (err) {
                      console.error('❌ Failed to update status:', err)
                    }
                  }}
                  className="px-2 py-1 border rounded"
                >
                  <option value="pending">Pending</option>
                  <option value="packed">Packed</option>
                                    <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                </select>
              </div>

              <details className="mt-2">
                <summary className="cursor-pointer text-blue-600 underline">View Items</summary>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-700">
                  {order.items.map((item, idx) => (
                    <li key={idx}>
                      {item.name} × {item.quantity} — ₹{item.price}
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}