export default function ProductCard({ product }) {
  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300 p-4 flex flex-col">
      <div className="w-full h-40 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
        <img
          src={product.image_url || '/fallback.jpg'}
          alt={product.name}
          className="object-cover h-full w-full"
          onError={(e) => (e.target.src = '/fallback.jpg')}
        />
      </div>
      <h2 className="mt-3 text-lg font-semibold text-gray-800">{product.name}</h2>
      <p className="text-sm text-gray-600 line-clamp-2">{product.description}</p>
      <div className="mt-auto pt-3">
        <p className="text-blue-600 font-bold text-base">₹{product.price}</p>
        <p className="text-xs text-gray-500">Stock: {product.stock}</p>
      </div>
    </div>
  )
}