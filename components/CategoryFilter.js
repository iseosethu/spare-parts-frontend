export default function CategoryFilter({ categories, onSelect }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onSelect(null)}
        className="px-4 py-1 bg-blue-600 text-white rounded-full text-sm hover:bg-blue-700 transition"
      >
        All
      </button>
      {categories.map(cat => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className="px-4 py-1 bg-gray-200 text-gray-800 rounded-full text-sm hover:bg-gray-300 transition"
        >
          {cat.name}
        </button>
      ))}
    </div>
  )
}