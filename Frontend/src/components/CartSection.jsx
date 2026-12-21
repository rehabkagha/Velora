import { useState } from "react";

function CartSection({
  cart,
  onRemove,
  onUpdateQuantity,
  onCheckout,
  isLoggedIn,
  onLoginClick,
}) {
  const [showCheckout, setShowCheckout] = useState(false);
  const [shippingAddress, setShippingAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!shippingAddress.trim() || !phoneNumber.trim()) {
      setFormError("Please enter your address and phone number.");
      return;
    }

    if (!/^[0-9+\s()-]{8,20}$/.test(phoneNumber.trim())) {
      setFormError("Please enter a valid phone number.");
      return;
    }

    try {
      setIsSubmitting(true);

      const success = await onCheckout({
        shippingAddress: shippingAddress.trim(),
        phoneNumber: phoneNumber.trim(),
      });

      if (success) {
        setShowCheckout(false);
        setShippingAddress("");
        setPhoneNumber("");
      } else {
        setFormError("Order could not be placed. Please try again.");
      }
    } catch (error) {
      console.error(error);
      setFormError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="min-h-screen bg-[#F7F6F9] px-4 sm:px-8 lg:px-12 py-12">
      <div className="max-w-6xl mx-auto">

        {/* Page Heading */}
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#252033]">
            Shopping Cart
          </h1>
          <div className="w-12 h-1 bg-[#7654B2] rounded-full mt-3" />
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-16 text-center">
            <h2 className="text-xl font-bold text-[#252033]">
              Your cart is empty
            </h2>
          </div>
        ) : (

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-7 items-start">

            {/* Products */}
            <div className="space-y-4">

              {cart.map((item) => (
                <div
                  key={item.id}
className="bg-white border border-[#EAE7EF] rounded-2xl flex flex-col sm:flex-row gap-6 items-center shadow-sm hover:shadow-lg hover:border-[#DCD1EA] transition-all duration-300"
style={{ padding: "28px 40px" }}                >

                  {/* Product Image */}
                  <div className="w-full sm:w-28 h-28 shrink-0 rounded-xl overflow-hidden bg-[#F5F3F7]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Product Information */}
                  <div className="flex-1 w-full min-w-0">
                    <h3 className="font-bold text-[#292235] text-base">
                      {item.name}
                    </h3>

                    <p className="text-[#7654B2] font-semibold mt-2">
                      ${Number(item.price).toFixed(2)}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 mt-5">

                      <div className="flex items-center bg-[#F7F5FA] rounded-full p-1.5 gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.id, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                          className="w-9 h-9 rounded-full bg-white border border-[#E8E1F0] text-[#6945A5] font-bold text-lg hover:bg-[#6945A5] hover:text-white hover:border-[#6945A5] transition-all duration-200 disabled:opacity-30"
                        >
                          −
                        </button>

                        <span className="text-sm font-bold min-w-5 text-center text-[#292235]">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.id, item.quantity + 1)
                          }
                          className="w-9 h-9 rounded-full bg-white border border-[#E8E1F0] text-[#6945A5] font-bold text-lg hover:bg-[#6945A5] hover:text-white hover:border-[#6945A5] transition-all duration-200"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="text-xs font-semibold text-gray-400 hover:text-red-500 hover:bg-red-50 px-3 py-2 rounded-lg transition-all duration-200"
                      >
                        Remove
                      </button>

                    </div>
                  </div>

                  {/* Product Total */}
                  <div className="w-full sm:w-auto sm:min-w-24 sm:text-right border-t sm:border-t-0 pt-4 sm:pt-0">
                    <p className="font-bold text-xl text-[#16834A]">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>

                </div>
              ))}

            </div>

            {/* Summary and Checkout */}
            <aside className="lg:sticky lg:top-8">

              <div className="bg-white rounded-2xl border border-[#EAE7EF] shadow-sm overflow-hidden">

                {/* Order Summary Header */}
                <div
                  className="border-b border-gray-100 text-center"
                  style={{ padding: "28px 36px" }}
                >
                  <h2 className="text-xl font-bold text-[#292235]">
                    Order Summary
                  </h2>
                </div>

                {/* Summary Content */}
                <div
                  style={{ padding: "18px 18px" }}
                >

                  <div className="flex justify-between items-center mb-5 text-sm gap-4">
                    <span className="text-gray-500">
                      Items ({totalItems})
                    </span>

                    <span className="font-semibold text-[#292235]">
                      ${total.toFixed(2)}
                    </span>
                  </div>

                 <div className="border-t border-gray-200 pt-6 mt-5 flex justify-between items-center gap-3">
                    <span className="font-bold text-[#292235]">
                      Total
                    </span>

                    <span className="text-2xl font-extrabold text-[#16834A]">
                      ${total.toFixed(2)}
                    </span>
                  </div>

                  {!showCheckout && (
                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          if (!isLoggedIn) {
                            onLoginClick();
                            return;
                          }

                          setShowCheckout(true);
                          setFormError("");
                        }}
                        className="w-full max-w-[250px] py-4 px-6 rounded-xl bg-gradient-to-r from-[#7654B2] to-[#56358F] text-white font-bold text-base tracking-wide shadow-md shadow-purple-200/40 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300"
                      >
                        Proceed to Checkout
                      </button>
                    </div>
                  )}

                </div>

                {/* Delivery Details */}
                {showCheckout && (
                  <div
                    className="border-t border-gray-100"
                    style={{ padding: "18px 18px 18px" }}
                  >

                    <h2 className="text-xl font-bold text-[#292235] text-center mb-8">
                      Delivery Details
                    </h2>

                    <form
                      onSubmit={handleSubmit}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                        width: "100%",
                      }}
                    >

                      {/* Shipping Address */}
                      <div style={{ width: "100%" }}>
                        <label className="block text-sm font-semibold text-[#393044] mb-3">
                          Shipping Address
                        </label>

                        <textarea
                          value={shippingAddress}
                          onChange={(e) =>
                            setShippingAddress(e.target.value)
                          }
                          placeholder="Enter your address"
                          rows={3}
                          required
                          className="w-full box-border bg-[#FAF9FC] border border-[#EAE5F1] rounded-xl px-4 py-4 text-sm outline-none focus:border-[#7956B8] focus:ring-4 focus:ring-purple-50 resize-none transition"
                        />
                      </div>

                      {/* Phone Number */}
                      <div style={{ width: "100%" }}>
                        <label className="block text-sm font-semibold text-[#393044] mb-3">
                          Phone Number
                        </label>

                        <input
                          type="tel"
                          value={phoneNumber}
                          onChange={(e) =>
                            setPhoneNumber(e.target.value)
                          }
                          placeholder="Enter your phone number"
                          required
                          className="w-full box-border bg-[#FAF9FC] border border-[#EAE5F1] rounded-xl px-4 py-4 text-sm outline-none focus:border-[#7956B8] focus:ring-4 focus:ring-purple-50 transition"
                        />
                      </div>

                      {/* Error Message */}
                      {formError && (
                        <p className="text-sm text-red-600 bg-red-50 border border-red-100 p-3 rounded-xl">
                          {formError}
                        </p>
                      )}

                      {/* Confirm Order Button */}
                      <div
                        className="flex justify-center"
                        style={{ marginTop: "10px" }}
                      >
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full max-w-[250px] py-4 px-6 rounded-xl bg-gradient-to-r from-[#7654B2] to-[#56358F] text-white font-bold text-base shadow-md shadow-purple-200/40 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSubmitting
                            ? "Placing Order..."
                            : "Confirm Order"}
                        </button>
                      </div>

                      {/* Back to Cart Button */}
                      <div
                        className="flex justify-center"
                        style={{ marginTop: "-5px" }}
                      >
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => {
                            setShowCheckout(false);
                            setFormError("");
                          }}
                          className="w-full max-w-[250px] py-4 px-6 rounded-xl border border-[#E5DFED] bg-white text-[#6945A5] font-semibold text-base hover:bg-[#F6F2FA] hover:border-[#CFC1E1] transition-all duration-300 disabled:opacity-50"
                        >
                          Back to Cart
                        </button>
                      </div>

                    </form>
                  </div>
                )}

              </div>
            </aside>

          </div>
        )}
      </div>
    </section>
  );
}

export default CartSection;
