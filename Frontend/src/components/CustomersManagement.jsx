
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5188/api/orders";

const statuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 border-amber-100",
  processing: "bg-blue-50 text-blue-700 border-blue-100",
  shipped: "bg-violet-50 text-violet-700 border-violet-100",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-100",
  cancelled: "bg-rose-50 text-rose-700 border-rose-100",
};

function formatPrice(value) {
  return `${Number(value || 0).toFixed(2)} EGP`;
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedStatuses, setSelectedStatuses] = useState({});

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("veloraToken");

      if (!token) {
        throw new Error("Please login as an administrator.");
      }

      const response = await fetch(`${API_URL}/admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error("Unable to load orders.");
      }

      const data = await response.json();
      const list = Array.isArray(data) ? data : data.orders || [];

      setOrders(list);

      const initialStatuses = {};
      list.forEach((order) => {
        initialStatuses[order.id] = order.status || "Pending";
      });

      setSelectedStatuses(initialStatuses);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = (orderId, status) => {
    setSelectedStatuses((prev) => ({
      ...prev,
      [orderId]: status,
    }));
  };

  const updateOrderStatus = async (orderId) => {
    try {
      setUpdatingId(orderId);
      setError("");

      const token = sessionStorage.getItem("veloraToken");
      const newStatus = selectedStatuses[orderId];

      const response = await fetch(`${API_URL}/${orderId}/status`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to update order status.");
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );
    } catch (err) {
      setError(err.message || "Unable to update order.");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusStyle = (status) =>
    statusStyles[status?.toLowerCase()] ||
    "bg-gray-50 text-gray-600 border-gray-100";

  const pendingOrders = orders.filter(
    (order) => order.status?.toLowerCase() === "pending"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status?.toLowerCase() === "delivered"
  ).length;

  const stats = [
    {
      label: "Total Orders",
      value: orders.length,
      icon: "▤",
      description: "All received orders",
      iconBg: "bg-[#f1eafa]",
      iconColor: "text-[#70449a]",
      accent: "bg-[#70449a]",
    },
    {
      label: "Pending Orders",
      value: pendingOrders,
      icon: "◷",
      description: "Waiting for processing",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      accent: "bg-amber-500",
    },
    {
      label: "Delivered Orders",
      value: deliveredOrders,
      icon: "✓",
      description: "Successfully delivered",
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      accent: "bg-emerald-500",
    },
  ];

  return (
    <section className="w-full max-w-[1500px] mx-auto px-5 sm:px-8 lg:px-12 py-12">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 mb-12">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#9873b4] mb-3">
            VELORA / ADMIN
          </p>

          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-[#30204f]">
            Orders Management
          </h2>

          <p className="text-sm text-gray-500 mt-3">
            Manage and track your customer orders.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-xl bg-white border border-[#e9e1f0] text-[#70449a] text-sm font-bold shadow-sm hover:bg-[#f8f4fb] hover:border-[#d8c7e8] transition disabled:opacity-50"
        >
          <span className="text-xl">↻</span>
          {loading ? "Refreshing..." : "Refresh Orders"}
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-7 mb-14">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="relative overflow-hidden bg-white rounded-3xl border border-[#eee8f3] p-7 sm:p-8 shadow-[0_8px_30px_rgba(48,32,79,0.045)] hover:shadow-[0_12px_35px_rgba(48,32,79,0.09)] hover:-translate-y-1 transition-all duration-300"
          >
            <div className={`absolute top-0 left-0 w-full h-[3px] ${stat.accent}`} />

            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="text-sm font-semibold text-gray-500">
                  {stat.label}
                </p>

                <h3 className="text-4xl font-bold text-[#30204f] mt-5">
                  {stat.value}
                </h3>

                <p className="text-xs text-gray-400 mt-3">
                  {stat.description}
                </p>
              </div>

              <div className={`w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center text-2xl ${stat.iconBg} ${stat.iconColor}`}>
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 px-6 py-5 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-[#eee9f3] py-24 flex flex-col items-center shadow-sm">
          <div className="w-10 h-10 border-4 border-purple-100 border-t-[#70449a] rounded-full animate-spin" />
          <p className="text-sm text-gray-500 mt-5">
            Loading orders...
          </p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#eee9f3] py-24 text-center shadow-sm">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#f1eafa] text-[#70449a] flex items-center justify-center text-3xl mb-5">
            ▤
          </div>

          <h3 className="text-xl font-bold text-[#30204f]">
            No orders yet
          </h3>

          <p className="text-sm text-gray-500 mt-3">
            New customer orders will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-12">

          {orders.map((order) => {
            const currentStatus =
              selectedStatuses[order.id] || order.status || "Pending";

            const customerName =
              order.user?.fullName ||
              order.userName ||
              order.customerName ||
              "Customer";

            const customerEmail =
              order.user?.email ||
              order.userEmail ||
              order.email ||
              "—";

            const items = order.items || [];

            return (
              <article
                key={order.id}
                className="bg-white rounded-3xl border border-[#eae4f0] overflow-hidden shadow-[0_8px_30px_rgba(48,32,79,0.045)]"
              >

                {/* Order Header */}
                <div className="px-7 sm:px-9 lg:px-10 py-8 border-b border-[#f0ebf4] bg-gradient-to-r from-white to-[#fcfaff]">
                  <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-7">

                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-[#f1eafa] text-[#70449a] flex items-center justify-center text-xl font-bold">
                        #
                      </div>

                      <div>
                        <h3 className="text-xl font-bold text-[#30204f]">
                          Order #{order.id}
                        </h3>

                        <p className="text-sm text-gray-400 mt-2">
                          Placed on {formatDate(order.orderDate)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className={`px-5 py-3 rounded-xl border text-xs font-bold ${getStatusStyle(order.status)}`}>
                        {order.status || "Unknown"}
                      </span>

                      <select
                        value={currentStatus}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                        className="min-w-[150px] px-4 py-3.5 rounded-xl border border-[#e8e2ed] bg-white text-sm text-gray-700 outline-none focus:border-[#9873b4] focus:ring-4 focus:ring-purple-50"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id)}
                        disabled={
                          updatingId === order.id ||
                          currentStatus === order.status
                        }
                        className="px-6 py-3.5 rounded-xl bg-[#70449a] text-white text-sm font-bold hover:bg-[#59347d] shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition"
                      >
                        {updatingId === order.id ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Order Body */}
                <div className="p-7 sm:p-9 lg:p-10">

                  {/* Customer Information */}
                  <div className="mb-12">
                    <div className="flex items-center gap-3 mb-7">
                      <div className="w-9 h-9 rounded-xl bg-[#f1eafa] text-[#70449a] flex items-center justify-center">
                        ♙
                      </div>

                      <h4 className="text-base font-bold text-[#30204f]">
                        Customer Details
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                      <div className="rounded-2xl bg-[#faf9fc] border border-[#eeeaf2] p-6 min-h-[110px]">
                        <p className="text-xs font-semibold text-gray-400 mb-4">
                          CUSTOMER NAME
                        </p>

                        <p className="text-sm font-bold text-[#30204f] break-words">
                          {customerName}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#faf9fc] border border-[#eeeaf2] p-6 min-h-[110px]">
                        <p className="text-xs font-semibold text-gray-400 mb-4">
                          EMAIL ADDRESS
                        </p>

                        <p className="text-sm font-semibold text-gray-700 break-all">
                          {customerEmail}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#faf9fc] border border-[#eeeaf2] p-6 min-h-[110px]">
                        <p className="text-xs font-semibold text-gray-400 mb-4">
                          PHONE NUMBER
                        </p>

                        <p className="text-sm font-semibold text-gray-700 break-words">
                          {order.phoneNumber || "—"}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-[#faf9fc] border border-[#eeeaf2] p-6 min-h-[110px]">
                        <p className="text-xs font-semibold text-gray-400 mb-4">
                          SHIPPING ADDRESS
                        </p>

                        <p className="text-sm font-semibold text-gray-700 break-words">
                          {order.shippingAddress || "—"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-[#f1eafa] text-[#70449a] flex items-center justify-center">
                          ▤
                        </div>

                        <h4 className="text-base font-bold text-[#30204f]">
                          Order Items
                        </h4>
                      </div>

                      <span className="text-xs font-bold text-[#70449a] bg-[#f3edf8] px-4 py-2.5 rounded-xl">
                        {items.length} Products
                      </span>
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-[#eee9f3]">
                      <table className="w-full min-w-[620px] text-left">
                        <thead>
                          <tr className="bg-[#f8f6fa]">
                            <th className="px-7 py-5 text-xs font-bold uppercase tracking-wider text-gray-500">
                              Product
                            </th>

                            <th className="px-7 py-5 text-center text-xs font-bold uppercase tracking-wider text-gray-500">
                              Quantity
                            </th>

                            <th className="px-7 py-5 text-right text-xs font-bold uppercase tracking-wider text-gray-500">
                              Unit Price
                            </th>

                            <th className="px-7 py-5 text-right text-xs font-bold uppercase tracking-wider text-gray-500">
                              Subtotal
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-[#f0edf2]">
                          {items.map((item, index) => (
                            <tr
                              key={item.id || `${item.productId}-${index}`}
                              className="hover:bg-[#fcfbfd] transition"
                            >
                              <td className="px-7 py-6">
                                <span className="text-sm font-bold text-[#30204f]">
                                  {item.productName || "Product"}
                                </span>
                              </td>

                              <td className="px-7 py-6 text-center">
                                <span className="inline-flex min-w-10 justify-center rounded-lg bg-[#f7f4fa] px-3 py-2 text-sm font-semibold text-[#70449a]">
                                  {item.quantity}
                                </span>
                              </td>

                              <td className="px-7 py-6 text-right text-sm text-gray-600 whitespace-nowrap">
                                {formatPrice(item.unitPrice)}
                              </td>

                              <td className="px-7 py-6 text-right text-sm font-bold text-[#70449a] whitespace-nowrap">
                                {formatPrice(
                                  Number(item.quantity) *
                                  Number(item.unitPrice)
                                )}
                              </td>
                            </tr>
                          ))}

                          {items.length === 0 && (
                            <tr>
                              <td
                                colSpan="4"
                                className="px-7 py-10 text-center text-sm text-gray-500"
                              >
                                No items available.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Total Amount */}
                  <div className="mt-9 pt-8 border-t border-[#eee9f3] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-gray-500">
                        Order Total
                      </p>

                      <p className="text-xs text-gray-400 mt-2">
                        Total amount for this order
                      </p>
                    </div>

                    <span className="text-2xl sm:text-3xl font-bold text-[#70449a] whitespace-nowrap">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>

                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default AdminOrders;
