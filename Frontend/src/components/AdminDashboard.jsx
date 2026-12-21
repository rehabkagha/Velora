
import { useState, useMemo, useEffect } from "react";
import AdminOrders from "./AdminOrders";

function AdminDashboard({
  products = [],
  orders = [],
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUploadImage,
}) {
  const [activePage, setActivePage] = useState("dashboard");
  const [performanceRange, setPerformanceRange] = useState("7D");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [salesOrders, setSalesOrders] = useState(orders);
  const [salesLoading, setSalesLoading] = useState(true);
  const [salesError, setSalesError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadSalesOrders = async () => {
      try {
        setSalesLoading(true);
        setSalesError("");

        const token = sessionStorage.getItem("veloraToken");

        if (!token) {
          throw new Error("Admin login is required.");
        }

        const response = await fetch(
          "http://localhost:5188/api/orders/admin",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (!response.ok) {
          throw new Error(
            `Unable to load orders. Status: ${response.status}`
          );
        }

        const data = await response.json();

        const ordersList = Array.isArray(data)
          ? data
          : Array.isArray(data.orders)
          ? data.orders
          : [];

        if (isMounted) {
          setSalesOrders(ordersList);
        }
      } catch (error) {
        console.error("Sales data error:", error);

        if (isMounted) {
          setSalesError(error.message);
          setSalesOrders(Array.isArray(orders) ? orders : []);
        }
      } finally {
        if (isMounted) {
          setSalesLoading(false);
        }
      }
    };

    loadSalesOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalProducts = products.length;

  const totalStock = useMemo(
    () =>
      products.reduce(
        (total, product) =>
          total + (Number(product.stockQuantity) || 0),
        0
      ),
    [products]
  );

  const performanceSeries = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let labels = [];
    let buckets = [];

    if (performanceRange === "7D") {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);

        const nextDate = new Date(date);
        nextDate.setDate(date.getDate() + 1);

        labels.push(
          date.toLocaleDateString("en", {
            weekday: "short",
          })
        );

        buckets.push({
          start: date.getTime(),
          end: nextDate.getTime(),
          value: 0,
        });
      }
    } else if (performanceRange === "30D") {
      for (let i = 5; i >= 0; i--) {
        const start = new Date(today);
        start.setDate(today.getDate() - (i + 1) * 5 + 1);

        const end = new Date(today);
        end.setDate(today.getDate() - i * 5 + 1);

        labels.push(`${i * 5 + 1}-${i * 5 + 5}`);

        buckets.push({
          start: start.getTime(),
          end: end.getTime(),
          value: 0,
        });
      }
    } else {
      for (let i = 2; i >= 0; i--) {
        const start = new Date(
          today.getFullYear(),
          today.getMonth() - i,
          1
        );

        const end = new Date(
          today.getFullYear(),
          today.getMonth() - i + 1,
          1
        );

        labels.push(
          start.toLocaleDateString("en", {
            month: "short",
          })
        );

        buckets.push({
          start: start.getTime(),
          end: end.getTime(),
          value: 0,
        });
      }
    }

    salesOrders.forEach((order) => {
      const status = String(order.status || "").toLowerCase();

      if (status === "cancelled") return;

      const orderDate = new Date(order.orderDate);

      if (Number.isNaN(orderDate.getTime())) return;

      const amount = Number(order.totalAmount);

      if (!Number.isFinite(amount)) return;

      const timestamp = orderDate.getTime();

      buckets.forEach((bucket) => {
        if (
          timestamp >= bucket.start &&
          timestamp < bucket.end
        ) {
          bucket.value += amount;
        }
      });
    });

    const values = buckets.map((bucket) => bucket.value);
    const maxValue = Math.max(...values, 0);

    const yTop =
      maxValue > 0
        ? Math.ceil(maxValue / 1000) * 1000
        : 1000;

    const xStart = 20;
    const xEnd = 680;

    const stepX =
      labels.length > 1
        ? (xEnd - xStart) / (labels.length - 1)
        : 0;

    const points = values.map((value, index) => {
      const x = Math.round(xStart + index * stepX);
      const ratio = yTop > 0 ? value / yTop : 0;
      const y = Math.round(176 - ratio * 144);

      return {
        x,
        y,
        value,
        label: labels[index],
      };
    });

    return {
      labels,
      points,
      maxTick: `${Math.round(yTop).toLocaleString()}`,
      midTick: `${Math.round(yTop * 0.66).toLocaleString()}`,
      lowTick: `${Math.round(yTop * 0.33).toLocaleString()}`,
      totalRevenue: values.reduce((sum, value) => sum + value, 0),
    };
  }, [salesOrders, performanceRange]);

  const cardWavePaths = useMemo(() => {
    const prodWave = Math.min(35, 10 + totalProducts * 3);
    const stockWave = Math.min(40, 12 + (totalStock % 30));

    return {
      productPath: `M0 100C45 ${75 - prodWave} 105 ${
        90 - prodWave * 0.5
      } 180 ${30 - prodWave * 0.3}V100H0Z`,
      stockPath: `M0 100C55 ${78 - stockWave} 115 ${
        86 - stockWave * 0.5
      } 180 ${24 - stockWave * 0.3}V100H0Z`,
    };
  }, [totalProducts, totalStock]);

  const emptyForm = {
    name: "",
    description: "",
    price: "",
    stockQuantity: "",
    imageUrl: "",
    category: "",
    isAvailable: true,
  };

  const [formData, setFormData] = useState(emptyForm);

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#7651A6] focus:ring-4 focus:ring-purple-50";

  const renderMenuIcon = (id, active) => {
    const colorClass = active
      ? "text-white"
      : "text-[#6D3F9E]";

    switch (id) {
      case "dashboard":
        return (
          <svg className={`h-5 w-5 ${colorClass}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
        );

      case "invoices":
        return (
          <svg className={`h-5 w-5 ${colorClass}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="8" y1="13" x2="16" y2="13" />
            <line x1="8" y1="17" x2="14" y2="17" />
          </svg>
        );

      case "products":
        return (
          <svg className={`h-5 w-5 ${colorClass}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            <path d="m3.3 7 8.7 5 8.7-5" />
            <path d="M12 22V12" />
          </svg>
        );

      default:
        return null;
    }
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard" },
    { id: "invoices", label: "Invoices" },
    { id: "products", label: "Products" },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleOpenAddForm = () => {
    setEditingProduct(null);
    setFormData(emptyForm);
    setSelectedImage(null);
    setPreviewUrl("");
    setFormError("");
    setShowForm(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);

    setFormData({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      stockQuantity: product.stockQuantity ?? "",
      imageUrl: product.imageUrl || product.image || "",
      category: product.category || "",
      isAvailable: product.isAvailable ?? true,
    });

    setSelectedImage(null);
    setPreviewUrl(product.imageUrl || product.image || "");
    setFormError("");
    setShowForm(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    
if (!file.type.startsWith("image/")) {
  setFormError("Please select a valid image file.");
  e.target.value = "";
  return;
}
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image size must not exceed 5 MB.");
      e.target.value = "";
      return;
    }

    if (previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setFormError("");
  };

  const handleCloseForm = () => {
    if (previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setShowForm(false);
    setEditingProduct(null);
    setFormData(emptyForm);
    setSelectedImage(null);
    setPreviewUrl("");
    setFormError("");
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);

    if (previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(
      editingProduct
        ? editingProduct.imageUrl || editingProduct.image || ""
        : ""
    );

    const fileInput = document.getElementById("productImage");
    if (fileInput) fileInput.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (
      !formData.name.trim() ||
      !formData.category.trim() ||
      !formData.description.trim()
    ) {
      setFormError("Please fill in all required fields.");
      return;
    }

    if (
      formData.price === "" ||
      formData.stockQuantity === "" ||
      Number(formData.price) < 0 ||
      Number(formData.stockQuantity) < 0
    ) {
      setFormError("Please enter valid price and stock values.");
      return;
    }

    try {
      setSaving(true);

      let imageUrl = formData.imageUrl;

      if (selectedImage) {
        if (!onUploadImage) {
          throw new Error("Image upload function is not available.");
        }

        imageUrl = await onUploadImage(selectedImage);
      }

      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        stockQuantity: Number(formData.stockQuantity),
        imageUrl,
        category: formData.category.trim(),
        isAvailable: formData.isAvailable,
      };

      const success = editingProduct
        ? await onUpdateProduct(editingProduct.id, productData)
        : await onAddProduct(productData);

      if (success) {
        handleCloseForm();
      } else {
        setFormError("Operation failed. Please try again.");
      }
    } catch (error) {
      console.error(error);
      setFormError(error.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    await onDeleteProduct(id);
  };

  const linePath = performanceSeries.points
    .map((pt, index) => `${index === 0 ? "M" : "L"}${pt.x} ${pt.y}`)
    .join(" ");

  const lastX =
    performanceSeries.points[performanceSeries.points.length - 1]?.x ?? 680;

  const firstX = performanceSeries.points[0]?.x ?? 20;

  const areaPath = `${linePath} L${lastX} 186 L${firstX} 186 Z`;

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-[#F7F5FC] text-[#1A1338]">
      <aside
        className="fixed right-4 top-24 bottom-4 z-[100] flex w-[256px] flex-col overflow-hidden rounded-[24px] border border-[#ECE5F3] bg-gradient-to-b from-[#FAF8FC] via-[#F7F3FB] to-[#EFE8F6] shadow-[0_12px_35px_rgba(67,32,120,0.10)]"
        style={{ right: "16px", top: "96px", bottom: "16px", width: "256px" }}
      >
        <svg className="pointer-events-none absolute right-0 top-0 h-28 w-full" viewBox="0 0 260 110" fill="none" preserveAspectRatio="none">
          <path d="M40 0C95 35 170 25 260 72V0H40Z" fill="#8D58C4" fillOpacity="0.22" />
          <path d="M110 0C155 32 205 18 260 54V0H110Z" fill="url(#topWaveGrad)" />
          <defs>
            <linearGradient id="topWaveGrad" x1="110" y1="0" x2="260" y2="54" gradientUnits="userSpaceOnUse">
              <stop stopColor="#8E54CC" />
              <stop offset="1" stopColor="#4F1D85" />
            </linearGradient>
          </defs>
        </svg>

        <div className="relative z-10 flex items-center" style={{ paddingTop: "62px", paddingBottom: "28px", paddingLeft: "22px", paddingRight: "22px", gap: "12px" }}>
          <svg className="h-11 w-11 shrink-0" viewBox="0 0 48 48" fill="none">
            <defs>
              <linearGradient id="vLogoLeft" x1="6" y1="8" x2="24" y2="42" gradientUnits="userSpaceOnUse">
                <stop stopColor="#A674DB" />
                <stop offset="1" stopColor="#5D2D94" />
              </linearGradient>
              <linearGradient id="vLogoRight" x1="20" y1="42" x2="42" y2="8" gradientUnits="userSpaceOnUse">
                <stop stopColor="#4A1B82" />
                <stop offset="1" stopColor="#6F3DA8" />
              </linearGradient>
            </defs>
            <path d="M7 9H17L26 36L21 41C18.5 34 11 16 7 9Z" fill="url(#vLogoLeft)" />
            <path d="M21 41L31.5 9H41.5L27 41H21Z" fill="url(#vLogoRight)" />
          </svg>

          <div className="leading-none">
            <p className="text-[22px] font-black tracking-[0.02em] text-[#2F1854]" style={{ margin: 0, lineHeight: 1.1 }}>VELORA.</p>
            <p className="text-[9.5px] font-bold tracking-[0.06em] text-[#3F2A60]" style={{ marginTop: "5px", marginBottom: 0, lineHeight: 1.2 }}>ADMIN WORKSPACE</p>
          </div>
        </div>

        <nav className="relative z-10 flex flex-col" style={{ gap: "9px", paddingLeft: "14px", paddingRight: "14px" }}>
          {menuItems.map((item) => {
            const active = activePage === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActivePage(item.id);
                  setShowForm(false);
                }}
                className={`group flex w-full items-center rounded-full text-left text-[15px] font-semibold transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-[#6631A1] to-[#3B1269] text-white shadow-[0_8px_20px_rgba(79,29,133,0.32)]"
                    : "text-[#352052] hover:bg-[#EFE7F7]/80"
                }`}
                style={{ padding: "11px 18px", gap: "12px" }}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                  {renderMenuIcon(item.id, active)}
                </span>
                <span className="flex-1">{item.label}</span>
                {active && <span className="h-2 w-2 rounded-full bg-white" />}
              </button>
            );
          })}
        </nav>

        <div className="relative z-10 h-px bg-[#DFD4EB]" style={{ marginTop: "22px", marginBottom: "20px", marginLeft: "24px", marginRight: "24px" }} />

        <div className="relative z-10" style={{ paddingLeft: "22px", paddingRight: "22px" }}>
          <div className="flex items-start" style={{ gap: "11px" }}>
            <div className="shrink-0 text-[#4B1E82]" style={{ marginTop: "2px" }}>
              <svg className="h-7 w-7" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 6h-2a4 4 0 0 0-8 0H6a2 2 0 0 0-2 2v11a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8a2 2 0 0 0-2-2Zm-6-2a2 2 0 0 1 2 2h-4a2 2 0 0 1 2-2Zm0 9a3.5 3.5 0 0 1-3.5-3.5 1 1 0 0 1 2 0 1.5 1.5 0 0 0 3 0 1 1 0 0 1 2 0A3.5 3.5 0 0 1 12 13Z" />
              </svg>
            </div>
            <div>
              <p className="text-[15px] font-bold leading-tight text-[#341A5B]" style={{ margin: 0 }}>VELORA Store</p>
              <p className="text-[11.5px] font-medium text-[#6A4C93]" style={{ marginTop: "4px", marginBottom: 0 }}>Administration Panel</p>
            </div>
          </div>

          <div className="inline-flex items-center rounded-full bg-[#DCEFE2]" style={{ marginTop: "18px", padding: "6px 14px", gap: "8px" }}>
            <span className="h-2.5 w-2.5 rounded-full bg-[#24B54E]" />
            <span className="text-[12px] font-semibold text-[#23392A]">Store Operational</span>
          </div>
        </div>

        <div className="flex-1" />

        <svg className="pointer-events-none h-28 w-full shrink-0" viewBox="0 0 260 120" fill="none" preserveAspectRatio="none">
          <path d="M0 90C55 58 135 52 260 0V120H0V90Z" fill="#9C6FD1" fillOpacity="0.26" />
          <path d="M0 120C60 72 150 65 260 28V120H0Z" fill="#7B45B5" fillOpacity="0.38" />
          <path d="M45 120C105 88 180 70 260 48V120H45Z" fill="url(#bottomWaveGrad)" />
          <defs>
            <linearGradient id="bottomWaveGrad" x1="45" y1="120" x2="260" y2="48" gradientUnits="userSpaceOnUse">
              <stop stopColor="#844AC2" />
              <stop offset="1" stopColor="#52208C" />
            </linearGradient>
          </defs>
        </svg>
      </aside>

      <div
        className="min-h-[calc(100vh-5rem)] min-w-0 px-6 py-10 lg:px-12"
        style={{ marginRight: "296px", width: "calc(100% - 296px)", boxSizing: "border-box" }}
      >
        {activePage === "dashboard" && (
          <div className="relative overflow-hidden rounded-[30px] border border-[#EDE6F7] bg-gradient-to-br from-[#FCFAFF] via-[#F7F3FD] to-[#F2EBFB] px-6 py-7 shadow-[0_14px_40px_rgba(79,29,133,0.06)] sm:px-9 sm:py-8">
            <svg className="pointer-events-none absolute right-0 top-0 h-56 w-[440px]" viewBox="0 0 460 220" fill="none" preserveAspectRatio="none">
              <path d="M120 0C190 60 270 15 350 90C400 135 430 140 460 120V0H120Z" fill="#C4A1EC" fillOpacity="0.28" />
              <path d="M210 0C275 75 340 45 460 165V0H210Z" fill="#A874E3" fillOpacity="0.45" />
              <path d="M320 0C360 55 410 40 460 110V0H320Z" fill="#8043C6" fillOpacity="0.65" />
            </svg>

            <header className="relative z-10 flex flex-col items-center text-center" style={{ marginBottom: "24px" }}>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#5B3595]">VELORA / ADMIN / DASHBOARD</p>
              <h1 className="text-4xl font-extrabold tracking-tight text-[#140C2E] sm:text-[42px]" style={{ marginTop: "6px", marginBottom: 0 }}>Dashboard</h1>
              <p className="w-full text-center text-sm leading-relaxed text-[#574D6E]" style={{ marginTop: "8px", marginBottom: 0 }}>
                Welcome back. Here&apos;s what&apos;s happening with your store.
              </p>
            </header>

            <section className="relative z-10 grid grid-cols-1 md:grid-cols-3" style={{ gap: "18px", marginBottom: "26px" }}>
              <div className="relative overflow-hidden rounded-[24px] border border-[#F1EBF8] bg-white px-7 py-9 shadow-[0_8px_28px_rgba(79,29,133,0.05)] transition hover:-translate-y-0.5 hover:shadow-md">
                <svg className="pointer-events-none absolute bottom-0 right-0 h-24 w-44" viewBox="0 0 180 100" fill="none" preserveAspectRatio="none">
                  <path d={cardWavePaths.productPath} fill="#D5B8F5" fillOpacity="0.32" />
                </svg>
                <div className="relative z-10 flex items-center gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7A3EB8] to-[#562296] text-white shadow-md shadow-purple-200">
                    <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1.73 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                      <path d="m3.3 7 8.7 5 8.7-5" />
                      <path d="M12 22V12" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1D1538]">Total Products</p>
                    <p className="mt-2.5 text-3xl font-extrabold text-[#140C2E]">{totalProducts}</p>
                    <p className="mt-2 text-xs font-semibold text-[#17A34A]">{totalProducts > 0 ? "Live catalog" : "0 items"}</p>
                    <p className="mt-2 text-[11px] text-[#7B728F]">Products in your catalogue</p>
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[24px] border border-[#F1EBF8] bg-white px-7 py-9 shadow-[0_8px_28px_rgba(79,29,133,0.05)] transition hover:-translate-y-0.5 hover:shadow-md">
                <svg className="pointer-events-none absolute bottom-0 right-0 h-24 w-44" viewBox="0 0 180 100" fill="none" preserveAspectRatio="none">
                  <path d={cardWavePaths.stockPath} fill="#BBD6FF" fillOpacity="0.35" />
                </svg>
                <div className="relative z-10 flex items-center gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5A8EF2] to-[#3B68D6] text-white shadow-md shadow-blue-200">
                    <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1.73 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                      <line x1="12" y1="22.08" x2="12" y2="12" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1D1538]">Total Stock</p>
                    <p className="mt-2.5 text-3xl font-extrabold text-[#140C2E]">{totalStock.toLocaleString()}</p>
                    <p className="mt-2 text-xs font-semibold text-[#17A34A]">{totalStock > 0 ? "In inventory" : "Empty stock"}</p>
                    <p className="mt-2 text-[11px] text-[#7B728F]">Available inventory units</p>
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-[24px] border border-[#F1EBF8] bg-white px-7 py-9 shadow-[0_8px_28px_rgba(79,29,133,0.05)] transition hover:-translate-y-0.5 hover:shadow-md">
                <svg className="pointer-events-none absolute bottom-0 right-0 h-24 w-44" viewBox="0 0 180 100" fill="none" preserveAspectRatio="none">
                  <path d="M0 100C60 65 110 80 180 20V100H0Z" fill="#B5EED0" fillOpacity="0.35" />
                </svg>
                <div className="relative z-10 flex items-center gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#27C26B] to-[#179E53] text-white shadow-md shadow-emerald-200">
                    <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1D1538]">Store Status</p>
                    <p className="mt-2.5 text-3xl font-extrabold text-[#140C2E]">Active</p>
                    <p className="mt-3.5 text-[11px] text-[#7B728F]">Your store is operational</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="relative z-10 rounded-[26px] border border-[#F1EBF8] bg-white px-6 py-6 shadow-[0_8px_28px_rgba(79,29,133,0.05)] sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4EEFB] text-[#6631A1]">
                    <div className="flex items-end gap-0.5">
                      <span className="h-2.5 w-1 rounded-full bg-[#6631A1]" />
                      <span className="h-[18px] w-1 rounded-full bg-[#6631A1]" />
                      <span className="h-3 w-1 rounded-full bg-[#6631A1]" />
                    </div>
                  </div>

                  <div>
                    <h2 className="text-lg font-extrabold text-[#140C2E]">Store Performance</h2>
                    <p className="mt-1 text-xs text-[#6E6482]">Real sales revenue based on your recorded orders.</p>
                    <p className="mt-2 flex flex-wrap items-baseline gap-2">
                      <span className="text-sm font-semibold text-[#6E6482]">Total Sales:</span>
                      <span className="text-2xl font-extrabold tracking-tight text-emerald-600 sm:text-3xl">
                        {performanceSeries.totalRevenue.toLocaleString("en-EG", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })} EGP
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 rounded-full bg-[#F3EEF9] p-1">
                  {["7D", "30D", "90D"].map((range) => (
                    <button
                      key={range}
                      type="button"
                      onClick={() => setPerformanceRange(range)}
                      className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                        performanceRange === range
                          ? "bg-gradient-to-r from-[#6631A1] to-[#4A1B82] text-white shadow-sm"
                          : "text-[#5C5170] hover:text-[#2F1854]"
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              {salesLoading && <p className="mt-5 text-center text-xs text-gray-400">Loading real sales data...</p>}

              {!salesLoading && salesError && (
                <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-center text-xs text-red-600">
                  Could not load sales data: {salesError}
                </p>
              )}

              {!salesLoading && !salesError && salesOrders.length === 0 && (
                <p className="mt-5 text-center text-xs text-gray-400">No orders have been recorded yet.</p>
              )}

              <div className="flex items-end gap-5" style={{ marginTop: "18px" }}>
                <div className="flex h-[186px] flex-col justify-between pb-1 text-right text-xs font-medium text-[#7B728F]">
                  <span>{performanceSeries.maxTick}</span>
                  <span>{performanceSeries.midTick}</span>
                  <span>{performanceSeries.lowTick}</span>
                  <span>0</span>
                </div>

                <div className="min-w-0 flex-1">
                  <svg className="h-[186px] w-full overflow-visible" viewBox="0 0 700 192" fill="none" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="perfAreaGrad" x1="0" y1="24" x2="0" y2="186" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#8B52CE" stopOpacity="0.26" />
                        <stop offset="1" stopColor="#8B52CE" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="30" x2="700" y2="30" stroke="#F0EBF6" strokeWidth="1" />
                    <line x1="0" y1="82" x2="700" y2="82" stroke="#F0EBF6" strokeWidth="1" />
                    <line x1="0" y1="134" x2="700" y2="134" stroke="#F0EBF6" strokeWidth="1" />
                    <line x1="0" y1="186" x2="700" y2="186" stroke="#EAE2F3" strokeWidth="1" />
                    <path d={areaPath} fill="url(#perfAreaGrad)" />
                    <path d={linePath} stroke="#6C2BB8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    {performanceSeries.points.map((pt) => (
                      <g key={pt.label}>
                        <circle cx={pt.x} cy={pt.y} r="5" fill="#6631A1" stroke="#FFFFFF" strokeWidth="2" />
                        <title>
                          {`${pt.label}: ${pt.value.toLocaleString("en-EG", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })} EGP`}
                        </title>
                      </g>
                    ))}
                  </svg>

                  <div className="flex justify-between px-2 text-xs font-medium text-[#7B728F]" style={{ marginTop: "20px" }}>
                    {performanceSeries.labels.map((label) => (
                      <span key={label}>{label}</span>
                    ))}
                  </div>
                </div>
              </div>

              <p className="mt-5 text-center text-[11px] text-gray-400">
                Revenue is calculated from actual orders, excluding cancelled orders.
              </p>
            </section>
          </div>
        )}

        {activePage === "invoices" && (
          <section className="mx-3 mt-10 mb-10 min-w-0 overflow-hidden rounded-3xl border border-[#EAE3F5] bg-[#FCFBFD] p-6 shadow-[0_12px_36px_rgba(47,24,84,0.05)] sm:mx-5 sm:mt-12 sm:p-8 lg:mx-8">
            <AdminOrders orders={orders} />
          </section>
        )}

        {activePage === "products" && (
          <section className="overflow-hidden rounded-2xl border border-[#EEEAF2] bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 px-6 py-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#9678B5]">STORE INVENTORY</p>
                <h2 className="mt-2 text-xl font-bold">Product Catalogue</h2>
                <p className="mt-1 text-sm text-gray-500">Manage your store products.</p>
              </div>

              <button
                type="button"
                onClick={handleOpenAddForm}
                className="inline-flex min-h-[46px] min-w-[190px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6631A1] to-[#432078] px-6 py-3 text-sm font-bold text-white shadow-md shadow-purple-100 transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-purple-100"
              >
                <span className="text-lg leading-none">+</span>
                <span>Add New Product</span>
              </button>
            </div>

            {showForm && (
              <div className="border-b border-gray-100 bg-[#FBFAFC] p-5 sm:p-7">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="text-xl font-bold">
                    {editingProduct ? "Edit Product" : "Add New Product"}
                  </h3>

                  <button
                    type="button"
                    onClick={handleCloseForm}
                    disabled={saving}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-xl text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold">Product Name *</label>
                      <input name="name" value={formData.name} onChange={handleChange} placeholder="Enter product name" className={inputClass} required />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">Category *</label>
                      <input name="category" value={formData.category} onChange={handleChange} placeholder="Enter category" className={inputClass} required />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">Price (EGP) *</label>
                      <input type="number" name="price" value={formData.price} onChange={handleChange} min="0" step="0.01" className={inputClass} required />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">Stock Quantity *</label>
                      <input type="number" name="stockQuantity" value={formData.stockQuantity} onChange={handleChange} min="0" className={inputClass} required />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-semibold">Product Image</label>

                      <div className="flex flex-wrap items-center gap-5 rounded-xl border border-dashed border-[#D9CBE7] bg-white p-5">
                        <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-xl bg-gray-50">
                          {previewUrl ? (
                            <img src={previewUrl} alt="Product Preview" className="h-full w-full object-cover" />
                          ) : (
                            <span className="text-xs text-gray-400">No Image</span>
                          )}
                        </div>

                        <div>
                          <p className="text-sm font-bold">Upload Product Photo</p>
                          <p className="mt-2 text-xs text-gray-500">Any image format is allowed.</p>

                          <div className="mt-4 flex flex-wrap gap-3">
                            <label
                              htmlFor="productImage"
                              className="inline-flex min-h-10 min-w-[140px] cursor-pointer items-center justify-center rounded-lg bg-[#432078] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#58318F]"
                            >
                              Choose Image
                            </label>

                            <input id="productImage" type="file" accept="image/*" onChange={handleImageChange} className="hidden" />

                            {selectedImage && (
                              <button
                                type="button"
                                onClick={handleRemoveImage}
                                className="inline-flex min-h-10 min-w-[140px] items-center justify-center rounded-lg border border-red-200 bg-red-50 px-5 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-100"
                              >
                                Remove Image
                              </button>
                            )}
                          </div>

                          {selectedImage && (
                            <p className="mt-3 break-all text-xs text-emerald-600">Selected: {selectedImage.name}</p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-semibold">Description *</label>
                      <textarea name="description" value={formData.description} onChange={handleChange} rows="4" placeholder="Enter product description" className={`${inputClass} resize-y`} required />
                    </div>
                  </div>

                  <label className="flex w-fit items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium">
                    <input type="checkbox" name="isAvailable" checked={formData.isAvailable} onChange={handleChange} className="h-4 w-4 accent-[#432078]" />
                    Product Available
                  </label>

                  {formError && (
                    <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                      {formError}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-h-[46px] min-w-[160px] items-center justify-center rounded-xl bg-gradient-to-r from-[#6631A1] to-[#432078] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving ? "Saving..." : editingProduct ? "Update Product" : "Save Product"}
                    </button>

                    <button
                      type="button"
                      onClick={handleCloseForm}
                      disabled={saving}
                      className="inline-flex min-h-[46px] min-w-[120px] items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="p-5 sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-bold">All Products</h3>
                <span className="inline-flex min-h-9 items-center justify-center rounded-lg bg-[#F3EFF8] px-4 py-2 text-xs font-bold text-[#70449A]">
                  {products.length} Products
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-gray-100">
                <table className="w-full min-w-[680px] text-left">
                  <thead className="bg-[#F9F8FB]">
                    <tr className="text-xs text-gray-500">
                      <th className="px-5 py-4">Product</th>
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4">Price</th>
                      <th className="px-5 py-4">Stock</th>
                      <th className="px-5 py-4 text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-[#FCFBFD]">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-gray-50">
                              {(product.image || product.imageUrl) && (
                                <img src={product.image || product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                              )}
                            </div>
                            <div>
                              <p className="text-sm font-semibold">{product.name}</p>
                              <p className="mt-1 text-[11px] text-gray-400">ID: {product.id}</p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {product.category || "—"}
                        </td>

                        {/* Green Product Price */}
                        <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-emerald-600">
                          {Number(product.price || 0).toFixed(2)} EGP
                        </td>

                        <td className="px-5 py-4 text-sm">
                          {product.stockQuantity ?? 0}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-3">
                            {/* Edit Icon */}
                            <button
                              type="button"
                              onClick={() => handleEdit(product)}
                              title="Edit Product"
                              aria-label="Edit Product"
                              className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-100 bg-blue-50 text-blue-700 transition hover:scale-105 hover:border-blue-200 hover:bg-blue-100 focus:outline-none focus:ring-4 focus:ring-blue-50"
                            >
                              <svg
                                className="h-5 w-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                              </svg>
                            </button>

                            {/* Delete Icon */}
                            <button
                              type="button"
                              onClick={() => handleDelete(product.id)}
                              title="Delete Product"
                              aria-label="Delete Product"
                              className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-600 transition hover:scale-105 hover:border-red-200 hover:bg-red-100 focus:outline-none focus:ring-4 focus:ring-red-50"
                            >
                              <svg
                                className="h-5 w-5"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M3 6h18" />
                                <path d="M8 6V4h8v2" />
                                <path d="m19 6-1 14H6L5 6" />
                                <path d="M10 11v5M14 11v5" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {products.length === 0 && (
                      <tr>
                        <td colSpan="5" className="py-12 text-center text-sm text-gray-400">
                          No products found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default AdminDashboard;
