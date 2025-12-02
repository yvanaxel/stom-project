import React, { useState, useEffect } from "react";
import { FiX, FiSave } from "react-icons/fi";

const EditBatchModal = ({ batch, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    costPrice: "",
    salePrice: "",
    currentStock: "",
    minimumStockLevel: "",
    notes: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (batch) {
      setFormData({
        costPrice: batch.costPrice || "",
        salePrice: batch.salePrice || "",
        currentStock: batch.currentStock || batch.quantityAdded || "",
        minimumStockLevel: batch.minimumStockLevel || "",
        notes: batch.notes || ""
      });
    }
  }, [batch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await onUpdate({
        ...batch,
        ...formData,
        costPrice: parseFloat(formData.costPrice),
        salePrice: parseFloat(formData.salePrice),
        currentStock: parseInt(formData.currentStock),
        minimumStockLevel: parseInt(formData.minimumStockLevel)
      });
      onClose();
    } catch (error) {
      console.error("Failed to update batch:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatRWF = (amount) => {
    return new Intl.NumberFormat("en-RW", {
      style: "currency",
      currency: "RWF",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  if (!batch) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-xl font-bold">Edit Batch</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <FiX size={24} />
            </button>
          </div>

          <div className="mb-4 p-3 bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-400">
              Batch ID: {batch._id.slice(-6).toUpperCase()}
            </p>
            <p className="text-sm text-gray-400">
              Created: {new Date(batch.createdAt).toLocaleDateString()}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Cost Price (RWF) *
                </label>
                <input
                  type="number"
                  name="costPrice"
                  className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.costPrice}
                  onChange={handleChange}
                  min="0"
                  step="any"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Sale Price (RWF) *
                </label>
                <input
                  type="number"
                  name="salePrice"
                  className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.salePrice}
                  onChange={handleChange}
                  min="0"
                  step="any"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Current Stock *
                </label>
                <input
                  type="number"
                  name="currentStock"
                  className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.currentStock}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">
                  Min Stock Level *
                </label>
                <input
                  type="number"
                  name="minimumStockLevel"
                  className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={formData.minimumStockLevel}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Total Value (RWF)
              </label>
              <input
                type="text"
                className="w-full bg-gray-700 rounded-lg px-4 py-2 font-medium text-green-400"
                value={formatRWF(formData.currentStock * formData.salePrice)}
                readOnly
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Notes
              </label>
              <textarea
                name="notes"
                className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.notes}
                onChange={handleChange}
                rows="3"
                placeholder="Add any notes about this batch..."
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
                disabled={isSubmitting}
                className={`bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 ${
                  isSubmitting ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                <FiSave />
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditBatchModal;