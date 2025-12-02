import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const AnalyticsContext = createContext();

export const useAnalytics = () => useContext(AnalyticsContext);

export const AnalyticsProvider = ({ children }) => {
  const [data, setData] = useState({
    salesTrend: null,
    topSelling: null,
    inventory: null,
  });
  const [loading, setLoading] = useState({
    salesTrend: false,
    topSelling: false,
    inventory: false,
  });
  const [lastFetched, setLastFetched] = useState({
    salesTrend: null,
    topSelling: null,
    inventory: null,
  });

  const authToken = localStorage.getItem("authToken"); // adjust if needed
  const API_URL = "https://losma.onrender.com/api/analytics";

  // Generic fetch function with caching
  const fetchWithCache = useCallback(async (key, endpoint) => {
    if (data[key]) {
      // Already have data -> do not refetch unless invalidated
      return;
    }

    setLoading((prev) => ({ ...prev, [key]: true }));

    try {
      const res = await fetch(`${API_URL}/${endpoint}`, {
        credentials: "include",
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (!res.ok) throw new Error(`HTTP error! ${res.status}`);

      const result = await res.json();
      setData((prev) => ({ ...prev, [key]: result }));
      setLastFetched((prev) => ({ ...prev, [key]: Date.now() }));
    } catch (err) {
      console.error(`Failed to fetch ${key}:`, err.message);
    } finally {
      setLoading((prev) => ({ ...prev, [key]: false }));
    }
  }, [authToken, API_URL, data]);

  // Exposed methods
  const loadSalesTrend = useCallback(() => fetchWithCache("salesTrend", "sales-trend"), [fetchWithCache]);
  const loadTopSelling = useCallback(() => fetchWithCache("topSelling", "top-selling"), [fetchWithCache]);
  const loadInventory = useCallback(() => fetchWithCache("inventory", "inventory-status"), [fetchWithCache]);

  // Invalidate cache if needed (e.g., after new sale/product added)
  const invalidate = (key) => {
    setData((prev) => ({ ...prev, [key]: null }));
    setLastFetched((prev) => ({ ...prev, [key]: null }));
  };

  return (
    <AnalyticsContext.Provider
      value={{
        data,
        loading,
        loadSalesTrend,
        loadTopSelling,
        loadInventory,
        invalidate,
      }}
    >
      {children}
    </AnalyticsContext.Provider>
  );
};
