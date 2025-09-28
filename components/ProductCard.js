import Link from 'next/link'
import { useCart } from '../context/CartContext'
import toast from 'react-hot-toast'
import Image from 'next/image'

export default function ProductCard({ product }) {
  const { dispatch } = useCart()

  const handleAdd = () => {
    console.log('🛒 Adding to cart:', product)
    dispatch({ type: 'ADD', product })

    toast.success(
      <span>
        {product.name} added to cart.{' '}
        <Link href="/cart" className="underline text-blue-600 ml-2">Go to cart</Link>
      </span>,
      { duration: 3000 }
    )
  }

  const imageUrl = product.image
    ? `${process.env.NEXT_PUBLIC_API_BASE}/uploads/${product.image}`
    : '/fallback.jpg'

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition p-4 flex flex-col">
      <Image
        href={imageUrl}
        alt={product.name}
        className="object-cover h-40 w-full rounded mb-3"
        onError={(e) => { e.target.src = '/fallback.jpg' }}
      />
      <h2 className="text-lg font-semibold text-gray-800">{product.name}</h2>
      {product.description && (
        <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
      )}
      <p className="text-blue-600 font-bold mt-2">₹{product.price}</p>
      <p className="text-xs text-gray-500">Stock: {product.stock}</p>
      <button
        onClick={handleAdd}
        className="mt-3 bg-green-600 text-white py-1 px-3 rounded hover:bg-green-700 transition"
      >
        Add to Cart
      </button>
    </div>
  )
}