
import { useState, useEffect } from "react";

import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import FeaturesBar from "./components/FeaturesBar";
import ProductsSection from "./components/ProductsSection";
import CartSection from "./components/CartSection";
import ProductDetails from "./components/ProductDetails";
import WishlistSection from "./components/WishlistSection";
import AccountSection from "./components/AccountSection";
import AdminDashboard from "./components/AdminDashboard";
import MyOrders from "./components/MyOrders";
import Footer from "./components/Footer";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!sessionStorage.getItem("veloraToken")
  );

  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem("veloraUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const isAdmin = user?.role === "Admin";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCart, setShowCart] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showMyOrders, setShowMyOrders] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);

  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("veloraToken");
    sessionStorage.removeItem("veloraUser");

    setIsLoggedIn(false);
    setUser(null);

    setShowAccount(false);
    setShowCart(false);
    setShowWishlist(false);
    setShowAdmin(false);
    setShowMyOrders(false);
    setSelectedProduct(null);
    setMessage("");
  };

  // Get Products
  const getProducts = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5188/api/products"
      );

      if (!response.ok) {
        throw new Error("Failed to load products");
      }

      const data = await response.json();

      setProducts(
        data.map((product) => ({
          ...product,
          image: product.imageUrl
            ? product.imageUrl.startsWith("http")
              ? product.imageUrl
              : `http://localhost:5188${product.imageUrl}`
            : "",
        }))
      );

      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProducts();
  }, []);

  const getAdminToken = () => {
    return sessionStorage.getItem("veloraToken");
  };

  // Upload Product Image
  const handleUploadProductImage = async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        "http://localhost:5188/api/products/upload-image",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${getAdminToken()}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message || "Failed to upload image"
        );
      }

      const data = await response.json();
      return data.imageUrl;
    } catch (err) {
      console.error("Image Upload Error:", err);
      throw err;
    }
  };

  // Add Product
  const handleAddProduct = async (productData) => {
    try {
      const response = await fetch(
        "http://localhost:5188/api/products",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getAdminToken()}`,
          },
          body: JSON.stringify(productData),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to add product");
      }

      await getProducts();
      setMessage("Product added successfully!");
      return true;
    } catch (err) {
      console.error(err);
      setMessage("Unable to add product. Please try again.");
      return false;
    }
  };

  // Update Product
  const handleUpdateProduct = async (id, productData) => {
    try {
      const response = await fetch(
        `http://localhost:5188/api/products/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getAdminToken()}`,
          },
          body: JSON.stringify({
            ...productData,
            id: id,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update product");
      }

      await getProducts();
      setMessage("Product updated successfully!");
      return true;
    } catch (err) {
      console.error(err);
      setMessage("Unable to update product. Please try again.");
      return false;
    }
  };

  // Delete Product
  const handleDeleteProduct = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:5188/api/products/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${getAdminToken()}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete product");
      }

      await getProducts();
      setMessage("Product deleted successfully!");
      return true;
    } catch (err) {
      console.error(err);
      setMessage("Unable to delete product. Please try again.");
      return false;
    }
  };

  // Cart
  const [cart, setCart] = useState(() => {
    const savedCart = localStorage.getItem("velora-cart");
    return savedCart ? JSON.parse(savedCart) : [];
  });

  // Favorites
  const [favorites, setFavorites] = useState(() => {
    const savedFavorites = localStorage.getItem("velora-favorites");
    return savedFavorites ? JSON.parse(savedFavorites) : [];
  });

  // Create Order - Checkout
  const handleCheckout = async (checkoutData) => {
    try {
      const token = sessionStorage.getItem("veloraToken");

      if (!token) {
        setMessage("Please login before placing your order.");
        return false;
      }

      const orderData = {
        shippingAddress: checkoutData.shippingAddress,
        phoneNumber: checkoutData.phoneNumber,
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      };

      const response = await fetch(
        "http://localhost:5188/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(orderData),
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || "Unable to place your order."
        );
      }

      setCart([]);
      localStorage.removeItem("velora-cart");

      await getProducts();

      setMessage(
        `Your order #${data.orderId} was placed successfully!`
      );

      return true;
    } catch (err) {
      console.error("Checkout Error:", err);
      setMessage(err.message || "Unable to place your order.");
      return false;
    }
  };

  // Navigation - Home
  const handleHomeClick = () => {
    setShowAccount(false);
    setShowCart(false);
    setShowWishlist(false);
    setShowAdmin(false);
    setShowMyOrders(false);
    setSelectedProduct(null);
    setMessage("");
  };

  // Navigation - My Orders
  const handleMyOrdersClick = () => {
    if (!isLoggedIn) {
      setShowAccount(true);
      setShowCart(false);
      setShowWishlist(false);
      setShowAdmin(false);
      setShowMyOrders(false);
      setSelectedProduct(null);
      setMessage("Please login to view your orders.");
      return;
    }

    setShowMyOrders(true);
    setShowAccount(false);
    setShowCart(false);
    setShowWishlist(false);
    setShowAdmin(false);
    setSelectedProduct(null);
    setMessage("");
  };

  // Save Cart
  useEffect(() => {
    localStorage.setItem("velora-cart", JSON.stringify(cart));
  }, [cart]);

  // Save Favorites
  useEffect(() => {
    localStorage.setItem(
      "velora-favorites",
      JSON.stringify(favorites)
    );
  }, [favorites]);

  // Clear Message
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      setMessage("");
    }, 4000);

    return () => clearTimeout(timer);
  }, [message]);

  // Add to Cart
  const handleAddToCart = (product) => {
    setCart((prevCart) => {
      const existingProduct = prevCart.find(
        (item) => item.id === product.id
      );

      if (existingProduct) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...prevCart, { ...product, quantity: 1 }];
    });

    setMessage(`${product.name} added to cart successfully!`);
  };

  // Remove from Cart
  const handleRemoveFromCart = (id) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item.id !== id)
    );
  };

  // Update Quantity
  const handleUpdateQuantity = (id, quantity) => {
    if (quantity < 1) return;

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  // Toggle Favorite
  const handleToggleFavorite = (product) => {
    setFavorites((prevFavorites) => {
      const exists = prevFavorites.some(
        (item) => item.id === product.id
      );

      if (exists) {
        return prevFavorites.filter(
          (item) => item.id !== product.id
        );
      }

      return [...prevFavorites, product];
    });
  };

  // Remove Favorite
  const handleRemoveFavorite = (id) => {
    setFavorites((prevFavorites) =>
      prevFavorites.filter((item) => item.id !== id)
    );
  };

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-white">
      <Navbar
        cartCount={cartCount}
        favoritesCount={favorites.length}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        onHomeClick={handleHomeClick}
        isLoggedIn={isLoggedIn}
        isAdmin={isAdmin}
        onLogout={handleLogout}
        onMyOrdersClick={handleMyOrdersClick}

        onAdminClick={() => {
          if (!isAdmin) return;

          setShowAdmin(true);
          setShowAccount(false);
          setShowCart(false);
          setShowWishlist(false);
          setShowMyOrders(false);
          setSelectedProduct(null);
        }}

        onAccountClick={() => {
          setShowAccount(true);
          setShowCart(false);
          setShowWishlist(false);
          setShowAdmin(false);
          setShowMyOrders(false);
          setSelectedProduct(null);
        }}

        onCartClick={() => {
          setShowCart(true);
          setShowWishlist(false);
          setShowAccount(false);
          setShowAdmin(false);
          setShowMyOrders(false);
          setSelectedProduct(null);
          setMessage("");
        }}

        onWishlistClick={() => {
          setShowWishlist(true);
          setShowCart(false);
          setShowAccount(false);
          setShowAdmin(false);
          setShowMyOrders(false);
          setSelectedProduct(null);
        }}
      />

      {message && (
        <div className="fixed bottom-6 right-6 z-[100] w-[calc(100%-3rem)] max-w-sm">
          <div className="flex items-center gap-4 bg-white border border-gray-100 rounded-2xl p-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center shrink-0">
              <span className="text-green-600 text-2xl">✓</span>
            </div>

            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-gray-900">VELORA</h3>
              <p className="text-sm text-gray-500 mt-1">
                {message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMessage("")}
              className="text-gray-400 hover:text-gray-700 text-xl"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {showAdmin && isAdmin ? (
        <div className="pt-20 pb-20">
          <AdminDashboard
            products={products}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onUploadImage={handleUploadProductImage}
          />
        </div>
      ) : showMyOrders ? (
        <MyOrders />
      ) : showAccount ? (
        <AccountSection
          onLoginSuccess={() => {
            const savedUser = sessionStorage.getItem("veloraUser");

            setUser(savedUser ? JSON.parse(savedUser) : null);
            setIsLoggedIn(true);
            setShowAccount(false);
          }}
        />
      ) : showCart ? (
        <CartSection
          cart={cart}
          onRemove={handleRemoveFromCart}
          onUpdateQuantity={handleUpdateQuantity}
          onCheckout={handleCheckout}
          isLoggedIn={isLoggedIn}
          onLoginClick={() => {
            setShowAccount(true);
            setShowCart(false);
          }}
        />
      ) : showWishlist ? (
        <WishlistSection
          favorites={favorites}
          onRemoveFavorite={handleRemoveFavorite}
          onAddToCart={handleAddToCart}
          onBack={() => setShowWishlist(false)}
        />
      ) : selectedProduct ? (
        <ProductDetails
          product={selectedProduct}
          onAddToCart={handleAddToCart}
          onBack={() => setSelectedProduct(null)}
        />
      ) : (
        <>
          <HeroSection />
          <FeaturesBar />

          <div className="pt-16">
            <ProductsSection
              products={products}
              loading={loading}
              error={error}
              onAddToCart={handleAddToCart}
              searchTerm={searchTerm}
              onProductClick={setSelectedProduct}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
            />
          </div>
        </>
      )}

      {/* Footer - Home Page Only */}
      {!showCart &&
        !showWishlist &&
        !showAdmin &&
        !showAccount &&
        !showMyOrders &&
        !selectedProduct && <Footer />}

    </div>
  );
}

export default App;
