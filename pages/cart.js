import { useCart } from '../context/CartContext'
import Link from 'next/link'

export default function CartPage() {
  const { cart, dispatch } = useCart()

  const handleRemove = (id) => {
    dispatch({ type: 'REMOVE', id })
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <h1 className="text-2xl font-bold mb-4">🛒 Your Cart</h1>

        {cart.length === 0 ? (
          <p className="text-gray-600">Your cart is empty. <Link href="/" className="text-blue-600 underline">Go shopping</Link></p>
        ) : (
          <div className="space-y-4">
            {cart.map(item => (
              <div key={item.id} className="bg-white p-4 rounded shadow flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-lg">{item.name}</h2>
                  <p className="text-sm text-gray-600">₹{item.price} × {item.quantity}</p>
                </div>
                <button
                  onClick={() => handleRemove(item.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
                >
                  Remove
                </button>
              </div>
            ))}

            <div className="text-right mt-6">
              <p className="text-xl font-bold">Subtotal: ₹{subtotal}</p>
              <Link href="/checkout">
                <button className="mt-3 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition">
                  Proceed to Checkout
                </button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}