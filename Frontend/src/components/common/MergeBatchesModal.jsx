// File: components/MergeBatchModal.jsx
import React, { useState, useMemo } from "react";

export default function MergeBatchModal({ batches, onClose, onMerge }) {
  const productId = batches[0]?.productId;

  const totalStock = useMemo(
    () => batches.reduce((sum, b) => sum + b.currentStock, 0),
    [batches]
  );

  const weightedAvg = (field) => {
    const total = batches.reduce((sum, b) => sum + b[field] * b.currentStock, 0);
    return totalStock ? (total / totalStock).toFixed(2) : 0;
  };

  const [costPrice, setCostPrice] = useState(weightedAvg("costPrice"));
  const [salePrice, setSalePrice] = useState(weightedAvg("salePrice"));
  const [minimumStockLevel, setMinimumStockLevel] = useState(
    Math.min(...batches.map((b) => b.minimumStockLevel))
  );
  const [notes, setNotes] = useState("Merged from batches: " + batches.map(b => b._id.slice(-6)).join(", "));

  const handleMerge = () => {
    if (!costPrice || !salePrice || !minimumStockLevel) {
      alert("Please fill all fields correctly.");
      return;
    }
    onMerge({
      sourceBatchIds: batches.map((b) => b._id),
      productId,
      costPrice: parseFloat(costPrice),
      salePrice: parseFloat(salePrice),
      minimumStockLevel: parseInt(minimumStockLevel),
      notes,
      currentStock: totalStock,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/10 z-50 flex items-center justify-center">
      <div className="bg-gray-900 w-full max-w-lg rounded-lg p-6 shadow-xl border border-gray-700">
        <h2 className="text-xl font-bold text-white mb-4">Merge Batches</h2>

        <p className="text-sm text-gray-400 mb-4">
          You are merging <strong>{batches.length}</strong> batches with total stock of <strong>{totalStock}</strong>.
        </p>

        <div className="space-y-3">
          <div>
            <label className="text-sm text-gray-300">Cost Price</label>
            <input
              type="number"
              value={costPrice}
              onChange={(e) => setCostPrice(e.target.value)}
              className="w-full bg-gray-800 text-white px-3 py-2 rounded-md border border-gray-700"
            />
          </div>
          <div>
            <label className="text-sm text-gray-300">Sale Price</label>
            <input
              type="number"
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              className="w-full bg-gray-800 text-white px-3 py-2 rounded-md border border-gray-700"
            />
          </div>
          <div>
            <label className="text-sm text-gray-300">Minimum Stock Level</label>
            <input
              type="number"
              value={minimumStockLevel}
              onChange={(e) => setMinimumStockLevel(e.target.value)}
              className="w-full bg-gray-800 text-white px-3 py-2 rounded-md border border-gray-700"
            />
          </div>
          <div>
            <label className="text-sm text-gray-300">Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-gray-800 text-white px-3 py-2 rounded-md border border-gray-700"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-md"
          >
            Cancel
          </button>
          <button
            onClick={handleMerge}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-md"
          >
            Merge
          </button>
        </div>
      </div>
    </div>
  );
}
