
function WishlistSection({
  favorites,
  onRemoveFavorite,
  onAddToCart,
  onBack,
}) {
  return (
    <section className="w-full min-h-[calc(100vh-80px)] bg-[#fafafa] px-5 sm:px-8 py-10 flex items-center justify-center">
      <div className="w-full max-w-6xl mx-auto">

        {favorites.length === 0 ? (
          <div className="w-full flex items-center justify-center">
            <div className="w-full max-w-2xl min-h-[500px] mx-auto bg-white border border-[#eee8f8] rounded-3xl px-6 sm:px-12 py-16 sm:py-20 shadow-[0_10px_40px_rgba(53,20,119,0.07)] flex flex-col items-center justify-center text-center">

              {/* Wishlist Icon */}
              <div className="w-24 h-24 shrink-0 mx-auto mb-14 rounded-full bg-[#f5f0ff] border border-[#eee5ff] flex items-center justify-center">
                <span className="text-[52px] leading-none text-[#a78bdb]">
                  ♡
                </span>
              </div>

              {/* Title */}
              <h3 className="w-full text-center text-2xl sm:text-3xl font-bold text-gray-900 mb-8">
                Your Wishlist is Empty
              </h3>

              {/* Description */}
              <p className="w-full max-w-md mx-auto text-center text-gray-500 text-sm sm:text-base leading-8">
                Looks like you haven't added anything to your wishlist yet.
                Discover our collection and save your favorite products here.
              </p>

              {/* Explore Button */}
              <button
                type="button"
                onClick={onBack}
                className="mt-16 min-w-[230px] px-9 py-4 inline-flex items-center justify-center bg-[#351477] text-white rounded-xl text-sm sm:text-base font-semibold shadow-lg shadow-purple-900/15 hover:bg-[#4a2097] hover:shadow-xl hover:-translate-y-1 active:translate-y-0 transition-all duration-300"
              >
                Explore Products
              </button>

            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

            {favorites.map((product) => (
              <div
                key={product.id}
                className="group bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
              >

                {/* Product Image */}
                <div className="relative bg-gray-50 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  <button
                    type="button"
                    onClick={() => onRemoveFavorite(product.id)}
                    title="Remove from Wishlist"
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="absolute top-4 right-4 w-10 h-10 flex items-center justify-center rounded-full bg-white shadow-md text-red-500 text-xl hover:bg-red-500 hover:text-white transition-all duration-300"
                  >
                    ♥
                  </button>
                </div>

                {/* Product Information */}
                <div className="p-5">

                  <p className="text-xs font-semibold tracking-wide text-purple-700 uppercase mb-2">
                    {product.category}
                  </p>

                  <h3 className="text-lg font-bold text-gray-900 line-clamp-2 min-h-[56px]">
                    {product.name}
                  </h3>

                  {/* Product Price */}
                  <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
                    <span className="text-xl font-bold text-green-600">
                      ${Number(product.price).toFixed(2)}
                    </span>

                    <span className="text-xs text-gray-400">
                      Saved Item
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-3 mt-5">

                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      className="w-full bg-[#5B35A5] text-white py-3 rounded-xl text-sm font-semibold hover:bg-[#452681] transition-all duration-300"
                    >
                      Add to Cart
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveFavorite(product.id)}
                      className="w-full border border-gray-200 text-gray-600 py-3 rounded-xl text-sm font-medium hover:border-red-300 hover:bg-red-50 hover:text-red-500 transition-all duration-300"
                    >
                      Remove from Wishlist
                    </button>

                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}

export default WishlistSection;
