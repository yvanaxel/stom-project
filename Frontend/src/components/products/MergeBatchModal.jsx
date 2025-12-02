import React, { useState } from "react";
import { FiX, FiGitMerge } from "react-icons/fi";

const MergeBatchModal = ({ batches, onClose, onMerge }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mergeNotes, setMergeNotes] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const mergePayload = {
        batchIds: batches.map(batch => batch._id),
        targetBatchId: batches[0]._id, // Use the first batch as target
        notes: mergeNotes,
        mergedAt: new Date().toISOString()
      };
      
      await onMerge(mergePayload);
      onClose();
    } catch (error) {
      console.error("Failed to merge batches:", error);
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

  // Calculate totals
  const totalQuantity = batches.reduce((sum, batch) => sum + (batch.currentStock || batch.quantityAdded), 0);
  const totalValue = batches.reduce((sum, batch) => sum + (batch.currentStock || batch.quantityAdded) * (batch.costPrice || 0), 0);
  const avgCostPrice = totalValue / totalQuantity;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-lg max-w-2xl w-full">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-xl font-bold">Merge Batches</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <FiX size={24} />
            </button>
          </div>

          <div className="mb-6 p-4 bg-gray-700 rounded-lg">
            <h3 className="font-semibold mb-2">Selected Batches:</h3>
            <div className="space-y-2">
              {batches.map((batch, index) => (
                <div key={batch._id} className="flex justify-between text-sm">
                  <span>Batch {index + 1}: {batch._id.slice(-6).toUpperCase()}</span>
                  <span>{batch.currentStock || batch.quantityAdded} units × {formatRWF(batch.costPrice)}</span>
                </div>
              ))}
            </div>
            
            <div className="mt-4 pt-2 border-t border-gray-600">
              <div className="flex justify-between font-semibold">
                <span>Total Quantity:</span>
                <span>{totalQuantity} units</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Average Cost Price:</span>
                <span>{formatRWF(avgCostPrice)}</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Merge Notes
              </label>
              <textarea
                className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={mergeNotes}
                onChange={(e) => setMergeNotes(e.target.value)}
                rows="3"
                placeholder="Add notes about why you're merging these batches..."
              />
            </div>

            <div className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-3">
              <p className="text-yellow-400 text-sm">
                <strong>Warning:</strong> Merging batches will combine their quantities into a single batch. 
                This action cannot be undone. The merged batch will use the average cost price of all selected batches.
              </p>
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
                className={`bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 ${
                  isSubmitting ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                <FiGitMerge />
                {isSubmitting ? "Merging..." : "Merge Batches"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MergeBatchModal;