import { useEffect, useState } from 'react'
import { Bar } from 'react-chartjs-2'

export default function CategoryDemandChart() {
  const [data, setData] = useState([])

  useEffect(() => {
    const fetchDemand = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/orders/category-demand`)
        const json = await res.json()
        console.log('🔍 Category demand response:', json)
        const demandData = Array.isArray(json) ? json : json.rows || []
        setData(demandData)
      } catch (err) {
        console.error('❌ Failed to fetch category demand:', err)
        setData([])
      }
    }

    fetchDemand()
  }, [])

  if (data.length === 0) return null

  const chartData = {
    labels: data.map(d => d.category),
    datasets: [
      {
        label: 'Units Ordered',
        data: data.map(d => Number(d.total_ordered)),
        backgroundColor: '#f97316'
      }
    ]
  }

  return (
    <div className="bg-white p-4 rounded shadow mb-6">
      <h2 className="text-lg font-semibold mb-2">📈 Category Demand Forecast</h2>
      <Bar
        data={chartData}
        options={{
          responsive: true,
          plugins: {
            legend: { display: false }
          }
        }}
      />
    </div>
  )
}