
function ProductDetails({ product, onAddToCart, onBack }) {
  if (!product) return null;

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <button
        onClick={onBack}
        className="mb-8 text-purple-700 font-semibold hover:underline"
      >
        ← Back to Products
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="bg-gray-50 rounded-2xl overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-[450px] object-cover"
          />
        </div>

        <div>
          <p className="text-purple-700 font-semibold mb-3">
            {product.category}
          </p>

          <h1 className="text-4xl font-bold text-gray-900 mb-5">
            {product.name}
          </h1>

          <p className="text-3xl font-bold text-purple-700 mb-6">
            ${product.price}
          </p>

          <p className="text-gray-600 leading-8 mb-8">
            Discover quality and style with this carefully selected product.
            Designed to give you a great shopping experience.
          </p>

          <button
            onClick={() => onAddToCart(product)}
            className="bg-purple-700 text-white px-8 py-3 rounded-xl hover:bg-purple-800 transition"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
