
import { useState } from "react";

function Navbar({
  cartCount,
  favoritesCount,
  searchTerm,
  onSearchChange,
  onHomeClick,
  onAccountClick,
  onCartClick,
  onWishlistClick,
  onMyOrdersClick,
  isLoggedIn,
  isAdmin,
  onAdminClick,
  onLogout,
}) {
  const [activeItem, setActiveItem] = useState("home");

  const handleNavigation = (item, callback) => {
    setActiveItem(item);
    callback?.();
  };

  const iconClass = (item) =>
    `w-11 h-11 flex items-center justify-center rounded-xl
    transition-all duration-200 hover:bg-purple-50
    ${
      activeItem === item
        ? "text-purple-700 bg-purple-50"
        : "text-gray-500 hover:text-purple-700"
    }`;

  return (
    <nav className="w-full bg-white sticky top-0 z-50 border-b border-gray-100 shadow-[0_3px_15px_rgba(0,0,0,0.04)]">

      <div className="w-full max-w-none mx-auto px-7 sm:px-10 lg:px-14 xl:px-16">

        <div className="w-full min-h-[82px] grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4">

          {/* Logo */}
          <button
            type="button"
            onClick={() => handleNavigation("home", onHomeClick)}
            aria-label="Velora Home"
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#5B35A5] to-[#29144F] flex items-center justify-center shadow-md shadow-purple-200 group-hover:shadow-purple-300 transition-all duration-300">
              <svg width="27" height="27" viewBox="0 0 32 32" fill="none">
                <path
                  d="M5 7L13.5 25L19 14"
                  stroke="white"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M17 7L23 25L28 15"
                  stroke="#D8C5FF"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <span className="text-[25px] font-extrabold tracking-[1.5px] text-[#30204F]">
              VELORA<span className="text-[#8B63D9]">.</span>
            </span>
          </button>

          {/* Desktop Search */}
          <div className="hidden md:block w-full max-w-[390px] justify-self-center">
            <div className="relative group">
              <svg
                className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-purple-600 transition pointer-events-none"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>

              <input
                id="product-search"
                name="product-search"
                type="text"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search for products..."
                style={{ paddingLeft: "55px" }}
                className="w-full h-[46px] pr-5 rounded-full bg-[#F7F6FA] border border-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:bg-white focus:border-purple-300 focus:ring-4 focus:ring-purple-100 transition-all duration-300"
              />
            </div>
          </div>

          {/* Navigation Icons */}
          <div className="flex items-center justify-self-end justify-end gap-2 shrink-0">

            {/* Home */}
            <button
              type="button"
              onClick={() => handleNavigation("home", onHomeClick)}
              aria-label="Home"
              title="Home"
              className={iconClass("home")}
            >
              <svg width="23" height="23" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="m3 10 9-7 9 7" />
                <path d="M5 9v12h14V9" />
                <path d="M9 21v-7h6v7" />
              </svg>
            </button>

            {/* Account */}
            <button
              type="button"
              onClick={() => handleNavigation("account", onAccountClick)}
              aria-label="Account"
              title="Account"
              className={iconClass("account")}
            >
              <svg width="23" height="23" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
              </svg>
            </button>

            {/* My Orders - Customers Only */}
            {isLoggedIn && !isAdmin && (
              <button
                type="button"
                onClick={() =>
                  handleNavigation("orders", onMyOrdersClick)
                }
                aria-label="My Orders"
                title="My Orders"
                className={iconClass("orders")}
              >
                <svg
                  width="23"
                  height="23"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
                  <path d="M3.3 7.7 12 12l8.7-4.3" />
                  <path d="M12 12v9" />
                  <path d="M7.5 5.2 16.5 9.7" />
                </svg>
              </button>
            )}

            {/* Wishlist */}
            <button
              type="button"
              onClick={() => handleNavigation("wishlist", onWishlistClick)}
              aria-label="Wishlist"
              title="Wishlist"
              className={`relative w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-200 hover:bg-red-50 ${
                favoritesCount > 0
                  ? "text-red-500"
                  : "text-gray-500 hover:text-red-500"
              }`}
            >
              <svg width="23" height="23" viewBox="0 0 24 24"
                fill={favoritesCount > 0 ? "currentColor" : "none"}
                stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
              </svg>

              {favoritesCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white" />
              )}
            </button>

            {/* Cart */}
            <button
              type="button"
              onClick={() => handleNavigation("cart", onCartClick)}
              aria-label="Shopping cart"
              title="Shopping Cart"
              className={`${iconClass("cart")} relative`}
            >
              <svg width="23" height="23" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
              </svg>

              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 bg-purple-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Admin */}
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNavigation("admin", onAdminClick)}
                aria-label="Admin"
                title="Admin Dashboard"
                className={iconClass("admin")}
              >
                <svg
                  width="23"
                  height="23"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="8" height="8" rx="1.5" />
                  <rect x="13" y="3" width="8" height="5" rx="1.5" />
                  <rect x="13" y="10" width="8" height="11" rx="1.5" />
                  <rect x="3" y="13" width="8" height="8" rx="1.5" />
                </svg>
              </button>
            )}

            {/* Logout */}
            <div className="w-11 h-11 flex items-center justify-center shrink-0">
              {isLoggedIn && (
                <button
                  type="button"
                  onClick={onLogout}
                  aria-label="Logout"
                  title="Logout"
                  className="w-11 h-11 flex items-center justify-center rounded-xl text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200"
                >
                  <svg
                    width="23"
                    height="23"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <path d="M16 17l5-5-5-5" />
                    <path d="M21 12H9" />
                  </svg>
                </button>
              )}
            </div>

          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden pb-3">
          <div className="relative">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>

            <input
              id="mobile-product-search"
              name="mobile-product-search"
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search for products..."
              style={{ paddingLeft: "50px" }}
              className="w-full h-11 bg-[#F7F6FA] border border-gray-100 rounded-full pr-5 text-sm outline-none focus:bg-white focus:border-purple-300 focus:ring-2 focus:ring-purple-100 transition"
            />
          </div>
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
