
import { useState } from "react";

function ProductsSection({
  products = [],
  loading,
  error,
  onAddToCart,
  searchTerm,
  onProductClick,
  favorites = [],
  onToggleFavorite,
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortOrder, setSortOrder] = useState("lowToHigh");
  const [isSortOpen, setIsSortOpen] = useState(false);

  const categories = [
    "All",
    "Electronics",
    "Fashion",
    "Accessories",
  ];

  const filteredProducts = products.filter((product) => {
    const search = (searchTerm || "").toLowerCase().trim();

    const matchesSearch =
      (product.name || "").toLowerCase().includes(search) ||
      (product.category || "").toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === "lowToHigh") return a.price - b.price;
    if (sortOrder === "highToLow") return b.price - a.price;
    return 0;
  });

  const sortOptions = [
    { value: "lowToHigh", label: "Price: Low to High" },
    { value: "highToLow", label: "Price: High to Low" },
  ];

  return (
    <section
      id="products"
      className="w-full max-w-[1700px] mx-auto px-6 lg:px-10 pt-0 pb-16"
    >
      <div className="h-10 sm:h-12" />

      {/* Heading */}
      <div className="text-center mb-12">
        <span className="text-xs font-bold tracking-[4px] uppercase text-purple-600">
          Velora Collection
        </span>

        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight mt-3">
          Featured Products
        </h2>

        <p className="text-sm text-gray-500 mt-4">
          Explore our collection and find your favorites.
        </p>
      </div>

      {/* Categories */}
      <div className="flex justify-center mb-12">
        <div className="flex flex-wrap justify-center gap-3">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`
                min-w-[125px] h-[48px] px-6 rounded-full
                border text-sm font-semibold
                transition-all duration-300
                ${
                  selectedCategory === category
                    ? "bg-[#70449a] text-white border-[#70449a] shadow-lg shadow-purple-200"
                    : "bg-white text-gray-600 border-gray-200 hover:border-[#70449a] hover:text-[#70449a]"
                }
              `}
            >
              {category === "All" ? "All Products" : category}
            </button>
          ))}
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4 mb-8">
        <p className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-bold text-gray-900">
            {sortedProducts.length}
          </span>{" "}
          products
        </p>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsSortOpen((prev) => !prev)}
            aria-label="Sort products"
            aria-expanded={isSortOpen}
            className={`
              w-11 h-11 flex items-center justify-center
              rounded-full bg-white text-gray-700
              border border-gray-200 shadow-sm
              transition-all duration-300
              hover:border-[#70449a] hover:text-[#70449a]
              hover:shadow-md
              ${isSortOpen ? "ring-4 ring-purple-100" : ""}
            `}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 7h16" />
              <path d="M7 12h10" />
              <path d="M10 17h4" />
            </svg>
          </button>

          {isSortOpen && (
            <>
              <button
                type="button"
                aria-label="Close sort menu"
                onClick={() => setIsSortOpen(false)}
                className="fixed inset-0 z-30 cursor-default"
              />

              <div className="absolute right-0 top-full mt-3 w-[235px] bg-white border border-gray-100 rounded-2xl shadow-xl p-2 z-40">
                {sortOptions.map((option) => {
                  const isSelected = sortOrder === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setSortOrder(option.value);
                        setIsSortOpen(false);
                      }}
                      className={`
                        w-full flex items-center justify-between
                        px-4 py-3 rounded-xl text-sm text-left
                        transition-all duration-200
                        ${
                          isSelected
                            ? "bg-purple-50 text-[#70449a] font-bold"
                            : "text-gray-600 hover:bg-gray-50"
                        }
                      `}
                    >
                      {option.label}
                      {isSelected && <span>✓</span>}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Products */}
      {loading ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">
            Loading products...
          </p>
        </div>
      ) : error ? (
        <div className="text-center py-20">
          <h3 className="text-xl font-semibold text-red-600">
            Something went wrong
          </h3>
          <p className="text-gray-500 mt-2">{error}</p>
        </div>
      ) : sortedProducts.length === 0 ? (
        <div className="text-center py-20 border border-gray-100 rounded-2xl">
          <h3 className="text-xl font-semibold text-gray-800">
            No Products Found
          </h3>
          <p className="text-gray-500 mt-2">
            Try another search or category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-7 lg:gap-6">
          {sortedProducts.map((product) => {
            const isFavorite = favorites.some(
              (item) => item.id === product.id
            );

            const isOutOfStock =
              Number(product.stockQuantity) <= 0 ||
              product.isAvailable === false;

            return (
              <div
                key={product.id}
                className="
                  group bg-white rounded-2xl
                  border border-gray-200 overflow-hidden
                  transition-all duration-300
                  hover:-translate-y-2
                  hover:shadow-[0_18px_40px_rgba(112,68,154,0.12)]
                  hover:border-purple-200
                "
              >
                {/* Product Image */}
                <div className="relative overflow-hidden bg-gray-50">
                  <img
                    src={product.image}
                    alt={product.name}
                    onClick={() => onProductClick(product)}
                    className="
                      w-full h-64 object-cover cursor-pointer
                      transition-transform duration-700
                      group-hover:scale-105
                    "
                  />

                  {/* Out of Stock Badge */}
                  {isOutOfStock && (
                    <div className="absolute top-4 left-4">
                      <span className="
                        bg-white/95 backdrop-blur-sm
                        text-red-600 border border-red-100
                        text-[11px] font-bold tracking-wide
                        px-3 py-2 rounded-full shadow-sm
                      ">
                        OUT OF STOCK
                      </span>
                    </div>
                  )}

                  {/* Favorite */}
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(product)}
                    aria-label={
                      isFavorite
                        ? "Remove from favorites"
                        : "Add to favorites"
                    }
                    className="
                      absolute top-4 right-4
                      w-10 h-10 bg-white/95 backdrop-blur-sm
                      rounded-full shadow-md
                      flex items-center justify-center
                      transition-all duration-300
                      hover:scale-110
                    "
                  >
                    <span
                      className={`text-2xl leading-none ${
                        isFavorite
                          ? "text-red-500"
                          : "text-gray-500"
                      }`}
                    >
                      {isFavorite ? "♥" : "♡"}
                    </span>
                  </button>
                </div>

                {/* Product Details */}
                <div className="p-5">
                  <p className="text-[11px] font-bold tracking-[1.5px] uppercase text-[#8b6aab] mb-2">
                    {product.category}
                  </p>

                  <h3
                    onClick={() => onProductClick(product)}
                    className="
                      text-base font-bold text-gray-900
                      cursor-pointer hover:text-[#70449a]
                      transition-colors
                    "
                  >
                    {product.name}
                  </h3>

                  {/* Price */}
                  <div className="mt-5">
                    <span className="text-xl font-extrabold text-green-600">
                      ${Number(product.price).toFixed(2)}
                    </span>
                  </div>

                  {/* Availability */}
                  <div className="mt-3 mb-5">
                    {isOutOfStock ? (
                      <div className="flex items-center gap-2 text-red-500 text-xs font-semibold">
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                        Out of Stock
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-green-600 text-xs font-semibold">
                        <span className="w-2 h-2 rounded-full bg-green-500" />
                        In Stock
                      </div>
                    )}
                  </div>

                  {/* Add to Cart */}
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => onAddToCart(product)}
                    className={`
                      w-full h-12
                      flex items-center justify-center gap-2
                      rounded-xl text-sm font-bold tracking-wide
                      transition-all duration-300
                      ${
                        isOutOfStock
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
                          : "bg-[#70449a] text-white hover:bg-[#5c367f] hover:shadow-lg hover:shadow-purple-200 hover:-translate-y-0.5 active:scale-[0.98]"
                      }
                    `}
                  >
                    {isOutOfStock ? (
                      "Out of Stock"
                    ) : (
                      <>
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="9" cy="21" r="1" />
                          <circle cx="20" cy="21" r="1" />
                          <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
                        </svg>
                        Add to Cart
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div aria-hidden="true" className="h-[100px]" />
    </section>
  );
}

export default ProductsSection;
