import { useCart } from '../context/CartContext'
import { useState } from 'react'
import { useRouter } from 'next/router'

export default function CheckoutPage() {
  const { cart, dispatch } = useCart()
  const [form, setForm] = useState({ name: '', address: '', phone: '' })
  const router = useRouter();

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, cart })
      })

      const data = await res.json()

      if (data.success) {
        dispatch({ type: 'CLEAR' })
        alert('✅ Order placed successfully!')
        router.push('/')
      } else {
        toast.error('❌ Failed to place order')
      }
    } catch (err) {
      console.error('❌ Checkout error:', err)
      toast.error('❌ Something went wrong')
    }
  }

  {/* const handleSubmit = (e) => {
    e.preventDefault()
    console.log('Order submitted:', { ...form, cart })
    dispatch({ type: 'CLEAR' })
    alert('Order placed successfully!')
  }  */}

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-4">🧾 Checkout</h1>

        {cart.length === 0 ? (
          <p className="text-gray-600">Your cart is empty.</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded shadow">
            <div>
              <label className="block text-sm font-medium text-gray-700">Name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Address</label>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                required
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                required
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm"
              />
            </div>

            <div className="text-right">
              <p className="text-lg font-bold mb-2">Total: ₹{subtotal}</p>
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
              >
                Place Order
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}