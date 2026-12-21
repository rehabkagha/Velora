
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5188/api/orders";

function formatPrice(value) {
  return `${Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} EGP`;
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
  const [printingId, setPrintingId] = useState(null);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("veloraToken");

      if (!token) {
        throw new Error("Please login as an administrator.");
      }

      const response = await fetch(`${API_URL}/admin`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to load orders.");
      }

      const data = await response.json();
      const list = Array.isArray(data) ? data : data.orders || [];

      const uniqueOrders = Array.from(
        new Map(list.map((order) => [order.id, order])).values()
      );

      setOrders(uniqueOrders);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (printingId === null) return;

    const handleAfterPrint = () => {
      setPrintingId(null);
      window.removeEventListener("afterprint", handleAfterPrint);
    };

    window.addEventListener("afterprint", handleAfterPrint);
    window.print();

    return () => {
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [printingId]);

  const handlePrint = (orderId) => {
    setPrintingId(orderId);
  };

  const pendingOrders = orders.filter(
    (order) => order.status?.toLowerCase() === "pending"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status?.toLowerCase() === "delivered"
  ).length;

  const totalSales = orders
    .filter((order) => order.status?.toLowerCase() !== "cancelled")
    .reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0
    );

  const stats = [
    {
      label: "Total Orders",
      value: orders.length,
      icon: "▤",
    },
    {
      label: "Pending Orders",
      value: pendingOrders,
      icon: "◷",
    },
    {
      label: "Delivered Orders",
      value: deliveredOrders,
      icon: "✓",
    },
    {
      label: "Total Sales",
      value: formatPrice(totalSales),
      icon: "₤",
    },
  ];

  return (
    <section className="mx-auto w-full min-w-0 px-4 pb-10 pt-6 sm:px-6 lg:px-8">

      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 10mm;
          }

          body * {
            visibility: hidden !important;
          }

          .print-target,
          .print-target * {
            visibility: visible !important;
          }

          .print-target {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 20px !important;
            border: 1px solid #ccc !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background: white !important;
            color: black !important;
          }

          .no-print {
            display: none !important;
          }

          .invoice-print-content {
            background: white !important;
          }

          .invoice-print-content * {
            color: black !important;
          }
        }
      `}</style>

      {/* Page Header */}
      <div className="no-print relative mb-10 px-2 text-center">

        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.24em] text-gray-500">
          VELORA / ADMIN
        </p>

        <h2 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Orders Management
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Manage, review and print customer invoices.
        </p>

        <button
          type="button"
          onClick={fetchOrders}
          disabled={loading}
          className="mx-auto mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 text-sm font-semibold text-gray-800 shadow-sm transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 sm:absolute sm:right-2 sm:top-2 sm:mt-0"
        >
          <span className="text-lg">↻</span>
          {loading ? "Refreshing..." : "Refresh Orders"}
        </button>
      </div>

      {/* Statistics */}
      <div className="no-print mx-auto mb-0 grid w-full max-w-[1000px] grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex min-h-[110px] flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-4 py-5 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <span className="text-lg text-gray-500">
              {stat.icon}
            </span>

            <p className="mt-2 text-xs font-semibold text-gray-500">
              {stat.label}
            </p>

            <p className="mt-1 text-2xl font-extrabold text-gray-900">
              {stat.value}
            </p>
          </div>
        ))}

      </div>

      {/* Error */}
      {error && (
        <div className="no-print mx-auto mt-8 max-w-[1050px] rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-800">
          {error}
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="no-print mx-auto mt-12 flex max-w-[1050px] flex-col items-center rounded-xl border border-gray-200 bg-white py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-black" />

          <p className="mt-3 text-sm text-gray-500">
            Loading orders...
          </p>
        </div>
      ) : orders.length === 0 ? (
        <div className="no-print mx-auto mt-12 max-w-[1050px] rounded-xl border border-gray-200 bg-white py-16 text-center">
          <p className="text-3xl text-gray-400">▤</p>

          <h3 className="mt-3 font-bold text-gray-900">
            No orders yet
          </h3>
        </div>
      ) : (
        <>
          {/* Invoice Cards */}
          <div className="mx-auto mt-14 grid w-full max-w-[1500px] grid-cols-1 items-start gap-7 px-3 pb-10 sm:grid-cols-2 xl:grid-cols-4">

            {orders.map((order) => {
              const customerName =
                order.user?.fullName ||
                order.userName ||
                order.customerName ||
                "Customer";

              const items = order.items || [];
              const isPrinting = printingId === order.id;

              return (
                <article
                  key={order.id}
                  className={`invoice-card min-w-0 overflow-hidden rounded-xl border border-gray-300 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md ${
                    isPrinting ? "print-target" : ""
                  }`}
                >

                  {/* Invoice Header */}
                  <div className="invoice-print-content px-5 pb-4 pt-5">

                    <div className="text-center">
                      <h3 className="text-xl font-extrabold tracking-[0.08em] text-black">
                        VELORA.
                      </h3>

                      <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-gray-600">
                        Online Store
                      </p>

                      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-gray-800">
                        Customer Invoice
                      </p>
                    </div>

                    <div className="my-4 border-t border-dashed border-gray-400" />

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-gray-600">
                          Invoice No.
                        </span>

                        <span className="font-bold text-gray-900">
                          #INV-{order.id}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-gray-600">
                          Date
                        </span>

                        <span className="font-semibold text-gray-900">
                          {formatDate(order.orderDate)}
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* Customer Information */}
                  <div className="invoice-print-content border-t border-dashed border-gray-300 px-5 py-4">

                    <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-gray-900">
                      Customer Details
                    </h4>

                    <div className="space-y-3 text-xs">

                      <div>
                        <p className="mb-1 text-[10px] text-gray-500">
                          Customer Name
                        </p>

                        <p className="break-words font-semibold text-gray-900">
                          {customerName}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-[10px] text-gray-500">
                          Shipping Address
                        </p>

                        <p className="break-words leading-relaxed text-gray-800">
                          {order.shippingAddress || "—"}
                        </p>
                      </div>

                      <div>
                        <p className="mb-1 text-[10px] text-gray-500">
                          Phone Number
                        </p>

                        <p className="break-words font-semibold text-gray-900">
                          {order.phoneNumber || "—"}
                        </p>
                      </div>

                    </div>
                  </div>

                  {/* Products */}
                  <div className="invoice-print-content border-t border-dashed border-gray-300 px-5 py-4">

                    <div className="mb-4 flex items-center justify-between gap-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-900">
                        Order Items
                      </h4>

                      <span className="text-[10px] text-gray-500">
                        {items.length} Items
                      </span>
                    </div>

                    <div className="space-y-4">

                      {items.map((item, index) => {
                        const lineTotal =
                          Number(item.quantity || 0) *
                          Number(item.unitPrice || 0);

                        return (
                          <div
                            key={item.id || `${item.productId}-${index}`}
                            className="border-b border-dashed border-gray-200 pb-3 last:border-0 last:pb-0"
                          >
                            <p className="break-words text-xs font-bold leading-relaxed text-gray-900">
                              {item.productName || "Product"}
                            </p>

                            <div className="mt-2 flex items-start justify-between gap-2">
                              <span className="min-w-0 text-[10px] leading-relaxed text-gray-500">
                                {item.quantity} × {formatPrice(item.unitPrice)}
                              </span>

                              <span className="shrink-0 text-[11px] font-bold text-gray-900">
                                {formatPrice(lineTotal)}
                              </span>
                            </div>
                          </div>
                        );
                      })}

                      {items.length === 0 && (
                        <p className="py-3 text-center text-xs text-gray-500">
                          No products available.
                        </p>
                      )}

                    </div>
                  </div>

                  {/* Total */}
                  <div className="invoice-print-content border-t border-dashed border-gray-400 bg-gray-50 px-5 py-5">

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wide text-gray-700">
                        Total Amount
                      </span>

                      <span className="text-base font-extrabold text-gray-950">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </div>

                  </div>

                  {/* Thank You */}
                  <div className="invoice-print-content border-t border-dashed border-gray-300 px-5 py-5 text-center">

                    <p className="text-sm font-extrabold text-gray-900">
                      Thank You!
                    </p>

                    <p className="mt-2 text-[10px] text-gray-600">
                      We appreciate your order.
                    </p>

                    <p className="mt-2 text-[10px] font-bold tracking-wide text-gray-800">
                      Visit VELORA Again
                    </p>

                  </div>

                  {/* Print Button */}
                  <div className="no-print border-t border-gray-200 bg-gray-50 px-5 py-4">

                    <button
                      type="button"
                      onClick={() => handlePrint(order.id)}
                      className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-gray-900 px-3 text-xs font-bold text-white transition hover:bg-black"
                    >
                      <span>⎙</span>
                      Print Invoice
                    </button>

                  </div>

                </article>
              );
            })}

          </div>
        </>
      )}

    </section>
  );
}

export default AdminOrders;
