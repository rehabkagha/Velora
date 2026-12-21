
import { useEffect, useState } from "react";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setError("");

      const token = sessionStorage.getItem("veloraToken");

      if (!token) {
        throw new Error("Please login to view your orders.");
      }

      const response = await fetch(
        "http://localhost:5188/api/orders/my-orders",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load your orders.");
      }

      const data = await response.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const statusConfig = {
    pending: {
      label: "Pending",
      style: "bg-amber-50 text-amber-700 border-amber-200",
      dot: "bg-amber-500",
    },
    processing: {
      label: "Processing",
      style: "bg-blue-50 text-blue-700 border-blue-200",
      dot: "bg-blue-500",
    },
    shipped: {
      label: "Shipped",
      style: "bg-purple-50 text-purple-700 border-purple-200",
      dot: "bg-purple-500",
    },
    delivered: {
      label: "Delivered",
      style: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dot: "bg-emerald-500",
    },
    cancelled: {
      label: "Cancelled",
      style: "bg-red-50 text-red-700 border-red-200",
      dot: "bg-red-500",
    },
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatPrice = (price) =>
    `${Number(price || 0).toFixed(2)} EGP`;

  const activeOrders = orders.filter(
    (order) =>
      !["delivered", "cancelled"].includes(
        order.status?.toLowerCase()
      )
  ).length;

  const totalSpent = orders
    .filter((order) => order.status?.toLowerCase() !== "cancelled")
    .reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0
    );

  // Right column: moved closer to the center of the card
  const rightColumn =
  "w-36 sm:w-44 md:w-52 mr-0 sm:mr-2 md:mr-4 shrink-0 flex justify-center text-center";

  if (loading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center bg-[#faf9fc]">
        <div className="w-12 h-12 border-[3px] border-purple-100 border-t-[#70449a] rounded-full animate-spin" />
        <p className="mt-5 text-sm text-gray-500 font-medium">
          Loading your orders...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <section className="min-h-[65vh] bg-[#faf9fc] flex items-center justify-center px-4">
        <div className="bg-white border border-gray-100 rounded-2xl p-9 text-center max-w-md w-full shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-full bg-red-50 text-red-500 flex items-center justify-center text-2xl mb-5">
            !
          </div>

          <h2 className="text-xl font-bold text-gray-900 mb-3">
            Something went wrong
          </h2>

          <p className="text-gray-500 text-sm mb-7">{error}</p>

          <button
            onClick={() => {
              setLoading(true);
              fetchOrders();
            }}
            className="px-7 py-3 bg-[#63358f] hover:bg-[#512879] text-white rounded-xl text-sm font-semibold transition"
          >
            Try Again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#faf9fc] px-4 sm:px-6 pt-12 pb-20">
      <div className="max-w-5xl mx-auto">

        {/* Page Header */}
        <div className="text-center mb-9">
          <p className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] text-[#70449a] uppercase mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#70449a]" />
            My Account
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-[#21172c] tracking-tight">
            My Orders
          </h1>

          <div className="w-14 h-1 bg-[#70449a] rounded-full mx-auto mt-4" />
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-9">
          <div className="bg-white border border-[#eee8f4] rounded-2xl px-5 py-5 text-center shadow-sm">
            <p className="text-sm text-gray-400 mb-2">
              Total Orders
            </p>
            <p className="text-2xl font-bold text-[#291a38]">
              {orders.length}
            </p>
          </div>

          <div className="bg-white border border-[#eee8f4] rounded-2xl px-5 py-5 text-center shadow-sm">
            <p className="text-sm text-gray-400 mb-2">
              Active Orders
            </p>
            <p className="text-2xl font-bold text-[#291a38]">
              {activeOrders}
            </p>
          </div>

          <div className="bg-white border border-[#eee8f4] rounded-2xl px-5 py-5 text-center shadow-sm">
            <p className="text-sm text-gray-400 mb-2">
              Total Spent
            </p>
            <p className="text-2xl font-bold text-emerald-600">
              {formatPrice(totalSpent)}
            </p>
          </div>
        </div>

        {/* Empty State */}
        {orders.length === 0 ? (
          <div className="bg-white border border-[#eee8f4] rounded-2xl py-20 px-6 text-center shadow-sm">
            <div className="w-20 h-20 mx-auto rounded-full bg-[#f5f0fa] flex items-center justify-center text-4xl mb-6">
              📦
            </div>

            <h2 className="text-xl font-bold text-[#291a38] mb-3">
              No orders yet
            </h2>

            <p className="text-gray-500 text-sm max-w-sm mx-auto leading-7">
              Your orders will appear here once you make your first purchase.
            </p>
          </div>
        ) : (
          <div className="space-y-7">
            {orders.map((order) => {
              const status =
                statusConfig[order.status?.toLowerCase()] || {
                  label: order.status || "Unknown",
                  style: "bg-gray-50 text-gray-600 border-gray-200",
                  dot: "bg-gray-400",
                };

              return (
                <article
                  key={order.id}
                  className="bg-white border border-[#eee8f4] rounded-2xl shadow-[0_4px_22px_rgba(42,24,60,0.045)] overflow-hidden"
                >
                  {/* Order Header */}
                  <div className="px-5 sm:px-8 py-6 bg-[#fdfcff] border-b border-[#f0ebf4]">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-12 h-12 shrink-0 rounded-2xl bg-[#f1eaf7] text-[#70449a] flex items-center justify-center text-xl">
                          ▤
                        </div>

                        <div className="min-w-0">
                          <p className="text-[11px] text-gray-400 font-bold tracking-[0.15em] mb-1">
                            ORDER NUMBER
                          </p>

                          <h2 className="text-xl font-bold text-[#291a38]">
                            #{order.id}
                          </h2>

                          <p className="text-xs text-gray-500 mt-1">
                            Placed on {formatDate(order.orderDate)}
                          </p>
                        </div>
                      </div>

                      <div className={rightColumn}>
                        <span
                          className={`inline-flex items-center gap-2 border px-3 py-2 rounded-full text-xs font-bold whitespace-nowrap ${status.style}`}
                        >
                          <span className={`w-2 h-2 rounded-full ${status.dot}`} />
                          {status.label}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Order Content */}
                  <div className="py-7">
                    {/* Products Heading */}
                    <div className="flex items-center justify-between gap-2 px-5 sm:px-8 mb-4">
                      <h3 className="text-base font-bold text-[#291a38]">
                        Order Items
                      </h3>

                      <div className={rightColumn}>
                        <span className="text-xs font-medium text-gray-400 whitespace-nowrap">
                          {order.items?.length || 0} Products
                        </span>
                      </div>
                    </div>

                    {/* Products List */}
                    <div>
                      {order.items?.map((item, index) => (
                        <div
                          key={item.id || `${item.productId}-${index}`}
                          className="flex items-center justify-between gap-2 border-t border-[#f3eff6] px-5 sm:px-8 py-4"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="w-11 h-11 shrink-0 rounded-xl bg-[#f3edf8] flex items-center justify-center text-xl">
                              📦
                            </div>

                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#352044] break-words">
                                {item.productName || "Product"}
                              </p>

                              <p className="text-xs text-gray-400 mt-1">
                                Quantity: {item.quantity}
                              </p>

                              <p className="text-xs text-gray-400 mt-1">
                                Unit price: {formatPrice(item.unitPrice)}
                              </p>
                            </div>
                          </div>

                          <div className={rightColumn}>
                            <p className="text-sm font-bold text-emerald-600 whitespace-nowrap">
                              {formatPrice(
                                Number(item.quantity) *
                                Number(item.unitPrice)
                              )}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Order Total */}
                    <div className="border-t border-dashed border-[#e7dfed] mt-1 px-5 sm:px-8 py-5">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-base font-bold text-[#352044]">
                            Order Total
                          </p>

                          <p className="text-xs text-gray-400 mt-1">
                            Including all items
                          </p>
                        </div>

                        <div className={rightColumn}>
                          <p className="text-xl sm:text-2xl font-bold text-emerald-600 whitespace-nowrap">
                            {formatPrice(order.totalAmount)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Delivery Information */}
                    <div className="mx-5 sm:mx-8 mt-4 rounded-2xl bg-[#faf8fc] border border-[#f0eaf5] p-5 sm:p-6">
                      <h3 className="text-base font-bold text-[#352044] mb-5">
                        Delivery Information
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div className="flex items-start gap-4">
                          <div className="w-11 h-11 shrink-0 rounded-xl bg-white border border-[#eee8f4] flex items-center justify-center text-[#7951a5] text-lg">
                            ⌖
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs text-gray-400 mb-2">
                              Delivery Address
                            </p>

                            <p className="text-sm font-medium text-gray-700 leading-6 break-words">
                              {order.shippingAddress || "Not provided"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-4">
                          <div className="w-11 h-11 shrink-0 rounded-xl bg-white border border-[#eee8f4] flex items-center justify-center text-[#7951a5] text-lg">
                            ☎
                          </div>

                          <div>
                            <p className="text-xs text-gray-400 mb-2">
                              Phone Number
                            </p>

                            <p className="text-sm font-medium text-gray-700 leading-6">
                              {order.phoneNumber || "Not provided"}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default MyOrders;
