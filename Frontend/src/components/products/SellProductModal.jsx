import React, { useState } from "react";
import { FiX, FiShoppingCart } from "react-icons/fi";

const SellProductModal = ({ product, onClose, onSell }) => {
  const [quantity, setQuantity] = useState(1);
  const [salePrice, setSalePrice] = useState(product?.salePrice || 0);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const saleData = {
        productId: product._id,
        productName: product.productName,
        quantity,
        salePrice,
        totalAmount: quantity * salePrice,
        customerName,
        customerPhone,
        notes,
        saleDate: new Date().toISOString()
      };
      
      await onSell(saleData);
      onClose();
    } catch (error) {
      console.error("Failed to process sale:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatRWF = (amount) => {
    return new Intl.NumberFormat("en-RW", {
      style: "currency",
      currency: "RWF",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-xl font-bold">Sell Product</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <FiX size={24} />
            </button>
          </div>

          <div className="mb-4 p-3 bg-gray-700 rounded-lg">
            <h3 className="font-semibold">{product?.productName}</h3>
            <p className="text-sm text-gray-400">
              Available: {product?.currentStock || product?.quantityAdded} units
            </p>
            <p className="text-sm text-gray-400">
              Cost: {formatRWF(product?.costPrice)}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Quantity *
              </label>
              <input
                type="number"
                className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                min="1"
                max={product?.currentStock || product?.quantityAdded}
                required
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Sale Price (RWF) *
              </label>
              <input
                type="number"
                className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={salePrice}
                onChange={(e) => setSalePrice(Math.max(0, parseFloat(e.target.value) || 0))}
                min="0"
                step="any"
                required
              />
            </div>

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

            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Notes
              </label>
              <textarea
                className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="3"
                placeholder="Any additional notes about this sale..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || quantity > (product?.currentStock || product?.quantityAdded)}
                className={`bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 ${
                  isSubmitting || quantity > (product?.currentStock || product?.quantityAdded)
                    ? "opacity-70 cursor-not-allowed"
                    : ""
                }`}
              >
                <FiShoppingCart />
                {isSubmitting ? "Processing..." : "Complete Sale"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SellProductModal;