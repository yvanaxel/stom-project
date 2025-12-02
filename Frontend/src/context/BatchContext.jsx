import { createContext, useContext, useState, useCallback } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useAuth } from "./AuthProvider";
import { useAsyncValue } from "react-router-dom";

const BatchContext = createContext();

export const BatchProvider = ({ children }) => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { authToken } = useAuth();
  const api = axios.create({
    baseURL: "https://losma.onrender.com/api/batch",
    withCredentials: true,
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });
  const getBatches =async (productId) => {
    setLoading(true);
    setError(null);
    try {;
      const res = await api.get(`/product/${productId}`);
      setBatches(res.data);
    } catch (err) {
      console.error("Failed to fetch batches", err);
      setError("Could not fetch batches");
      toast.error("Failed to fetch batches");
    } finally {
      setLoading(false);
    }
  };

  const updateBatch = useCallback(async (batchId, updates) => {
    try {
      const res = await api.put(`/api/batches/${batchId}`, updates);
      setBatches((prev) =>
        prev.map((batch) =>
          batch._id === batchId ? { ...batch, ...res.data } : batch
        )
      );
      toast.success("Batch updated successfully");
    } catch (err) {
      console.error("Batch update failed", err);
      toast.error("Failed to update batch");
    }
  }, []);

  const mergeBatches = async (mergeData) => {
  try {
    const res = await api.post(`/merge`, mergeData);
    // Remove source batches from state, add the new one
    setBatches((prev) =>
      prev
        .filter((b) => !mergeData.sourceBatchIds.includes(b._id))
        .concat(res.data.newBatch)
    );
    toast.success("Batches merged successfully");
  } catch (err) {
    console.error("Batch merge failed", err);
    toast.error("Failed to merge batches");
  }
};

  const deleteBatch = useCallback(async (batchId) => {
    try {
      await api.delete(`/product/${batchId}`);
      setBatches((prev) => prev.filter((b) => b._id !== batchId));
      toast.success("Batch deleted");
    } catch (err) {
      console.error("Batch deletion failed", err);
      toast.error("Failed to delete batch");
    }
  }, []);

  return (
    <BatchContext.Provider
      value={{
        batches,
        loading,
        error,
        getBatches,
        updateBatch,
        mergeBatches,
        deleteBatch,
        setBatches,
      }}
    >
      {children}
    </BatchContext.Provider>
  );
};

export const useBatchContext = () => useContext(BatchContext);
