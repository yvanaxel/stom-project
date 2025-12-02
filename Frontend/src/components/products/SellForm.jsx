import React, { useState, useEffect, useRef } from "react";
import { FiX, FiShoppingCart } from "react-icons/fi";
import { useSell } from "../../context/SellContext";

const SellForm = ({ product, onClose }) => {
  // At the top of SellForm component
  if (!product) {
    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-bold text-white mb-4">Error</h2>
          <p className="text-gray-300">Product information is missing.</p>
          <button
            onClick={onClose}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    );
  }
  const [quantity, setQuantity] = useState(1);
  const [salePrice, setSalePrice] = useState(product?.salePrice || 0);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState(null); // toast message
  const { createSale } = useSell();

  const modalRef = useRef();

  // Close modal on clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  // Auto-hide toast after 3 seconds
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const saleData = {
        productId: product._id || product.productId, // Handle both cases
        batchId: product._id, // Use batch ID if selling from specific batch
        productName: product.productName,
        quantity,
        salePrice,
        totalAmount: quantity * salePrice,
        customerName,
        customerPhone,
        notes,
        saleDate: new Date().toISOString(),
      };
      console.log("Sales data: ", saleData)
      await createSale(saleData);
      setToast({ type: "success", text: "Sale completed successfully!" });
      setTimeout(onClose, 1500);
    } catch (error) {
      console.error("Failed to process sale:", error);
      setToast({
        type: "error",
        text:
          error.response?.data?.message ||
          "Failed to process sale. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatRWF = (amount) =>
    new Intl.NumberFormat("en-RW", {
      style: "currency",
      currency: "RWF",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  return (
    <>
      {/* Modal */}
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-auto">
        <div
          ref={modalRef}
          className="bg-gray-800 rounded-lg w-full max-w-lg mx-auto p-6 sm:p-8 shadow-lg"
        >
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-white">Sell Product</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white"
              aria-label="Close modal"
            >
              <FiX size={24} />
            </button>
          </div>

          {/* Product Info */}
          <div className="mb-6 p-4 bg-gray-700 rounded-lg">
            <h3 className="font-semibold text-white">{product?.productName}</h3>
            <p className="text-sm text-gray-300">
              Available: {product?.currentStock || product?.quantityAdded} units
            </p>
            <p className="text-sm text-gray-300">
              Cost: {formatRWF(product?.costPrice)}
            </p>
            {product?.batchId && (
              <p className="text-sm text-gray-300">
                Batch: {product._id.slice(-6).toUpperCase()}
              </p>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Quantity */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Quantity *
              </label>
              <input
                type="number"
                className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, parseInt(e.target.value) || 1))
                }
                max={product?.currentStock} // Use currentStock from batch
                required
              />
            </div>

            {/* Sale Price */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Sale Price (RWF) *
              </label>
              <input
                type="number"
                className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={salePrice}
                onChange={(e) =>
                  setSalePrice(Math.max(0, parseFloat(e.target.value) || 0))
                }
                min="0"
                step="any"
                required
              />
            </div>

            {/* Total Amount */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Total Amount
              </label>
              <input
                type="text"
                className="w-full bg-gray-700 rounded-lg px-4 py-2 font-medium text-green-400"
                value={formatRWF(quantity * salePrice)}
                readOnly
              />
            </div>

            {/* Customer Name */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Customer Name
              </label>
              <input
                type="text"
                className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Optional"
              />
            </div>

            {/* Customer Phone */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Customer Phone
              </label>
              <input
                type="tel"
                className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Optional"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm text-gray-400 mb-1">Notes</label>
              <textarea
                className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="3"
                placeholder="Any additional notes about this sale..."
              />
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg w-full sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={
                  isSubmitting ||
                  quantity > (product?.currentStock || product?.quantityAdded)
                }
                className={`bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 w-full sm:w-auto ${
                  isSubmitting ||
                  quantity > (product?.currentStock || product?.quantityAdded)
                    ? "opacity-70 cursor-not-allowed"
                    : ""
                }`}
              >
                <FiShoppingCart />
                {isSubmitting ? "Processing..." : "Confirm Sale"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-4 right-4 px-4 py-3 rounded shadow-lg z-50 text-white ${
            toast.type === "success" ? "bg-green-600" : "bg-red-600"
          }`}
        >
          {toast.text}
        </div>
      )}
    </>
  );
};

export default SellForm;
