import { useEffect, useState } from 'react'
import { Bar, Pie } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

export default function Dashboard() {
  const [products, setProducts] = useState(null)
  const [categories, setCategories] = useState(null)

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
        console.error('❌ Dashboard fetch error:', err)
        setProducts([])
        setCategories([])
      }
    }

    fetchData()
  }, [])

  const lowStockItems = Array.isArray(products)
    ? products.filter(p => p.stock < 5)
    : []

  const categoryCounts = Array.isArray(categories) && Array.isArray(products)
    ? categories.map(cat => ({
        name: cat.name,
        count: products.filter(p => p.category_id === cat.id).length
      }))
    : []

  const stockDistribution = Array.isArray(products)
    ? products.map(p => ({
        name: p.name,
        stock: p.stock
      }))
    : []

  const barData = {
    labels: categoryCounts.map(c => c.name),
    datasets: [
      {
        label: 'Products per Category',
        data: categoryCounts.map(c => c.count),
        backgroundColor: '#3b82f6'
      }
    ]
  }

  const pieData = {
    labels: stockDistribution.map(p => p.name),
    datasets: [
      {
        label: 'Stock',
        data: stockDistribution.map(p => p.stock),
        backgroundColor: stockDistribution.map((_, i) =>
          `hsl(${(i * 40) % 360}, 70%, 60%)`
        )
      }
    ]
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-2xl font-bold mb-6">📊 Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Products per Category</h2>
          <Bar data={barData} />
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Stock Distribution</h2>
          <Pie data={pieData} />
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h2 className="text-lg font-semibold mb-2">Low Stock Alerts</h2>
        {lowStockItems.length > 0 ? (
          <ul className="list-disc pl-5">
            {lowStockItems.map(item => (
              <li key={item.id}>
                {item.name} — only {item.stock} left
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">✅ All products sufficiently stocked</p>
        )}
      </div>
    </div>
  )
}