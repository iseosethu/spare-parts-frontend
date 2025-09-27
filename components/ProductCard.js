import { useCart } from '../context/CartContext'

export default function ProductCard({ product }) {
  const { dispatch } = useCart()

  const handleAdd = () => {
    dispatch({ type: 'ADD', product })
  }

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition p-4 flex flex-col">
      <img src={product.image_url || '/fallback.jpg'} alt={product.name} className="object-cover h-40 w-full rounded" />
      <h2 className="mt-3 text-lg font-semibold text-gray-800">{product.name}</h2>
      <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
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