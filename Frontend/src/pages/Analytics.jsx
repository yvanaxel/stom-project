import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import {
  FiTrendingUp,
  FiPackage,
  FiDollarSign,
  FiUsers,
  FiPieChart,
  FiBarChart2,
  FiCalendar,
  FiFilter,
  FiRefreshCw,
  FiAlertCircle,
  FiFileText,
  FiArchive,
} from "react-icons/fi";
import { Bar, Line, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);
import { useAuth } from "../context/AuthProvider";
import axios from "axios";

// Cache for API data
const dataCache = {
  inventory: null,
  topProducts: null,
  stockMovement: null,
  salesTrend: null,
  lastFetched: null
};

const Analytics = () => {
  const { authToken } = useAuth();

  const [timePeriod, setTimePeriod] = useState("monthly");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [reportType, setReportType] = useState("analytics"); // analytics, sales, history

  const [inventoryData, setInventoryData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [salesTrend, setSalesTrend] = useState([]);
  const [stockMovement, setStockMovement] = useState({
    labels: [],
    incoming: [],
    outgoing: [],
  });

  const [loading, setLoading] = useState({
    sales: false,
    inventory: false,
    topProducts: false,
    stock: false,
  });

  const [error, setError] = useState({
    sales: null,
    inventory: null,
    topProducts: null,
    stock: null,
  });

  const [lastRefresh, setLastRefresh] = useState(new Date());

  const chartRef = useRef(null);

  // Safe helper functions
  const safeArray = (data) => (Array.isArray(data) ? data : []);
  const safeNumber = (value) => {
    if (typeof value === "number" && !isNaN(value) && isFinite(value)) {
      return value;
    }
    if (typeof value === "string") {
      const parsed = parseFloat(value);
      return !isNaN(parsed) && isFinite(parsed) ? parsed : 0;
    }
    return 0;
  };

  // Check if cache is still valid (5 minutes)
  const isCacheValid = () => {
    return dataCache.lastFetched && 
           (new Date() - new Date(dataCache.lastFetched)) < 300000; // 5 minutes
  };

  // Metrics calculations
  const totalSales = useMemo(
    () =>
      safeArray(salesTrend).reduce(
        (sum, val) => sum + safeNumber(val.totalRevenue),
        0
      ),
    [salesTrend]
  );

  const avgDailySales = useMemo(() => {
    const days = timePeriod === "daily" ? 7 : timePeriod === "weekly" ? 4 : 30;
    return days > 0 ? Math.round(totalSales / days) : 0;
  }, [totalSales, timePeriod]);

  const lowStockItems = useMemo(
    () =>
      safeArray(inventoryData).filter(
        (item) => safeNumber(item.current) <= safeNumber(item.lowStock)
      ).length,
    [inventoryData]
  );

  const inventoryTurnover = useMemo(() => {
    const outgoingTotal = safeArray(stockMovement.outgoing).reduce(
      (a, b) => a + safeNumber(b),
      0
    );
    const avgInventory =
      safeArray(inventoryData).reduce(
        (sum, item) => sum + safeNumber(item.current),
        0
      ) / Math.max(1, safeArray(inventoryData).length);

    return avgInventory > 0 ? (outgoingTotal / avgInventory).toFixed(2) : 0;
  }, [stockMovement, inventoryData]);

  // Filter inventory data based on category
  const filteredInventoryData = useMemo(() => {
    if (categoryFilter === "all") return inventoryData;
    return inventoryData.filter(
      (item) => item.category && item.category.toLowerCase() === categoryFilter
    );
  }, [inventoryData, categoryFilter]);

  // Update all fetch functions to handle the new response structure
  const fetchInventory = useCallback(async () => {
    // Use cache if available and valid
    if (isCacheValid() && dataCache.inventory) {
      setInventoryData(dataCache.inventory);
      return;
    }

    setLoading((prev) => ({ ...prev, inventory: true }));
    try {
      const res = await fetch(
        "https://losma.onrender.com/api/analytics/inventory-status",
        {
          credentials: "include",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const response = await res.json();

      let inventory = [];

      if (Array.isArray(response)) {
        // API returned a raw array
        inventory = response;
      } else if (response.success && Array.isArray(response.data)) {
        // API returned { success: true, data: [...] }
        inventory = response.data;
      } else if (response.data && typeof response.data === "object") {
        // API returned object but not with "success"
        inventory = Object.values(response.data);
      } else {
        throw new Error(response.error || "Unexpected API response format");
      }

      setInventoryData(inventory);
      dataCache.inventory = inventory;
      setError((prev) => ({ ...prev, inventory: null }));
    } catch (err) {
      console.error("Error fetching inventory:", err);
      setInventoryData([]);
      setError((prev) => ({
        ...prev,
        inventory: err.message || "Failed to fetch inventory",
      }));
    } finally {
      setLoading((prev) => ({ ...prev, inventory: false }));
    }
  }, [authToken]);

  const fetchTopProducts = useCallback(async () => {
    // Use cache if available and valid
    if (isCacheValid() && dataCache.topProducts) {
      setTopProducts(dataCache.topProducts);
      return;
    }

    setLoading((prev) => ({ ...prev, topProducts: true }));
    try {
      const res = await fetch(
        "https://losma.onrender.com/api/analytics/top-products",
        {
          credentials: "include",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      const products = safeArray(data);
      setTopProducts(products);
      dataCache.topProducts = products;
      setError((prev) => ({ ...prev, topProducts: null }));
    } catch (err) {
      console.error(err);
      setTopProducts([]);
      setError((prev) => ({
        ...prev,
        topProducts: "Failed to fetch top products",
      }));
    } finally {
      setLoading((prev) => ({ ...prev, topProducts: false }));
    }
  }, [authToken]);

  const fetchStockMovement = useCallback(async () => {
    // Use cache if available and valid
    if (isCacheValid() && dataCache.stockMovement) {
      setStockMovement(dataCache.stockMovement);
      return;
    }

    setLoading((prev) => ({ ...prev, stock: true }));
    try {
      const res = await fetch(
        "https://losma.onrender.com/api/analytics/stock-movement",
        {
          credentials: "include",
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      const movementData = {
        labels: safeArray(data.labels),
        incoming: safeArray(data.incoming),
        outgoing: safeArray(data.outgoing),
      };
      
      setStockMovement(movementData);
      dataCache.stockMovement = movementData;
      setError((prev) => ({ ...prev, stock: null }));
    } catch (err) {
      console.error(err);
      setStockMovement({ labels: [], incoming: [], outgoing: [] });
      setError((prev) => ({
        ...prev,
        stock: "Failed to fetch stock movement",
      }));
    } finally {
      setLoading((prev) => ({ ...prev, stock: false }));
    }
  }, [authToken]);

  const fetchSalesTrend = useCallback(async () => {
    // Use cache if available and valid for the same time period
    if (isCacheValid() && dataCache.salesTrend && dataCache.salesTrend.period === timePeriod) {
      setSalesTrend(dataCache.salesTrend.data);
      return;
    }

    setLoading((prev) => ({ ...prev, sales: true }));
    try {
      const res = await axios.get(
        `https://losma.onrender.com/api/analytics/sales-trend?period=${timePeriod}`,
        {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (res.status !== 200) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const response = res.data;

      let trend = [];
      if (Array.isArray(response)) {
        trend = response;
      } else if (Array.isArray(response.salesTrend)) {
        trend = response.salesTrend;
      } else if (response.salesTrend && typeof response.salesTrend === "object") {
        trend = Object.values(response.salesTrend);
      }

      setSalesTrend(trend);
      dataCache.salesTrend = { data: trend, period: timePeriod };
      setError((prev) => ({ ...prev, sales: null }));
    } catch (err) {
      console.error("Error fetching sales trend:", err);
      setSalesTrend([]);
      setError((prev) => ({
        ...prev,
        sales: err.message || "Failed to fetch sales trend",
      }));
    } finally {
      setLoading((prev) => ({ ...prev, sales: false }));
    }
  }, [timePeriod, authToken]);

  // Fetch all data
  useEffect(() => {
    if (authToken) {
      // Update cache timestamp
      dataCache.lastFetched = new Date();
      
      fetchInventory();
      fetchTopProducts();
      fetchStockMovement();
      fetchSalesTrend();
      setLastRefresh(new Date());
    }
  }, [authToken]);

  // Refresh all data
  const refreshAllData = () => {
    // Invalidate cache
    dataCache.lastFetched = null;
    
    fetchInventory();
    fetchTopProducts();
    fetchStockMovement();
    fetchSalesTrend();
    setLastRefresh(new Date());
  };

  // Re-fetch sales trend when time period changes
  useEffect(() => {
    if (authToken) {
      fetchSalesTrend();
    }
  }, [timePeriod, authToken, fetchSalesTrend]);

  // Chart options with consistent styling
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: "#e5e7eb",
          font: {
            size: 12,
          },
        },
      },
    },
    scales: {
      y: {
        ticks: {
          color: "#9ca3af",
        },
        grid: {
          color: "rgba(255, 255, 255, 0.05)",
        },
      },
      x: {
        ticks: {
          color: "#9ca3af",
        },
        grid: {
          color: "rgba(255, 255, 255, 0.05)",
        },
      },
    },
  };

  // Gradient function for charts
  const createGradient = (ctx, chartArea, colorStops) => {
    const gradient = ctx.createLinearGradient(
      0,
      chartArea.bottom,
      0,
      chartArea.top
    );
    colorStops.forEach(stop => {
      gradient.addColorStop(stop.offset, stop.color);
    });
    return gradient;
  };

  const getGradientChartData = useCallback(() => {
    const safeTrend = safeArray(salesTrend);

    return {
      labels: safeTrend.map((item) => item._id || item.date || ""),
      datasets: [
        {
          label: "Sales Revenue",
          data: safeTrend.map((item) => safeNumber(item.totalRevenue || item.revenue)),
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) {
              return "rgba(99, 102, 241, 0.6)";
            }
            return createGradient(ctx, chartArea, [
              { offset: 0, color: "rgba(32, 35, 226, 0.1)" },
              { offset: 0.5, color: "rgba(32, 35, 226, 0.4)" },
              { offset: 1, color: "rgba(32, 35, 226, 0.7)" }
            ]);
          },
          borderColor: "rgba(99, 102, 241, 1)",
          borderWidth: 2,
          tension: 0.3,
          fill: true,
        },
      ],
    };
  }, [salesTrend]);

  const inventoryChartData = useCallback(() => {
    const data = filteredInventoryData;
    return {
      labels: safeArray(data).map((item) => item.category || ""),
      datasets: [
        {
          label: "Current Stock",
          data: safeArray(data).map((item) => safeNumber(item.current)),
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) {
              return "rgba(16, 185, 129, 0.6)";
            }
            return createGradient(ctx, chartArea, [
              { offset: 0, color: "rgba(16, 185, 129, 0.3)" },
              { offset: 1, color: "rgba(16, 185, 129, 0.8)" }
            ]);
          },
          borderColor: "rgba(16, 185, 129, 1)",
          borderWidth: 1,
        },
        {
          label: "Low Stock Threshold",
          data: safeArray(data).map((item) => safeNumber(item.lowStock)),
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) {
              return "rgba(239, 68, 68, 0.6)";
            }
            return createGradient(ctx, chartArea, [
              { offset: 0, color: "rgba(239, 68, 68, 0.3)" },
              { offset: 1, color: "rgba(239, 68, 68, 0.8)" }
            ]);
          },
          borderColor: "rgba(239, 68, 68, 1)",
          borderWidth: 1,
        },
      ],
    };
  }, [filteredInventoryData]);

  const topProductsData = useCallback(() => {
    const data = safeArray(topProducts).slice(0, 5);
    return {
      labels: data.map((p) => p.name || ""),
      datasets: [
        {
          label: "Revenue Generated",
          data: data.map((p) => safeNumber(p.revenue)),
          backgroundColor: [
            "rgba(99, 102, 241, 0.8)",
            "rgba(16, 185, 129, 0.8)",
            "rgba(245, 158, 11, 0.8)",
            "rgba(236, 72, 153, 0.8)",
            "rgba(59, 130, 246, 0.8)",
          ],
          borderColor: [
            "rgba(99, 102, 241, 1)",
            "rgba(16, 185, 129, 1)",
            "rgba(245, 158, 11, 1)",
            "rgba(236, 72, 153, 1)",
            "rgba(59, 130, 246, 1)",
          ],
          borderWidth: 1,
        },
      ],
    };
  }, [topProducts]);

  const stockMovementData = useCallback(() => {
    return {
      labels: safeArray(stockMovement.labels),
      datasets: [
        {
          label: "Incoming Stock",
          data: safeArray(stockMovement.incoming).map(safeNumber),
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) {
              return "rgba(59, 130, 246, 0.6)";
            }
            return createGradient(ctx, chartArea, [
              { offset: 0, color: "rgba(59, 130, 246, 0.3)" },
              { offset: 1, color: "rgba(59, 130, 246, 0.8)" }
            ]);
          },
          borderColor: "rgba(59, 130, 246, 1)",
          borderWidth: 2,
        },
        {
          label: "Outgoing Stock",
          data: safeArray(stockMovement.outgoing).map(safeNumber),
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) {
              return "rgba(249, 115, 22, 0.6)";
            }
            return createGradient(ctx, chartArea, [
              { offset: 0, color: "rgba(249, 115, 22, 0.3)" },
              { offset: 1, color: "rgba(249, 115, 22, 0.8)" }
            ]);
          },
          borderColor: "rgba(249, 115, 22, 1)",
          borderWidth: 2,
        },
      ],
    };
  }, [stockMovement]);

  // Loading skeleton component
  const ChartSkeleton = () => (
    <div className="h-80 flex items-center justify-center">
      <div className="animate-pulse flex flex-col items-center">
        <div className="w-16 h-16 bg-gray-700 rounded-full mb-4"></div>
        <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
        <div className="h-4 bg-gray-700 rounded w-1/2"></div>
      </div>
    </div>
  );

  // Render different content based on report type
  const renderReportContent = () => {
    switch(reportType) {
      case "sales":
        return (
          <div className="mt-6">
            <div className="bg-gray-800 p-6 rounded-lg shadow border border-gray-700 mb-6">
              <h2 className="text-xl font-semibold text-white mb-4">Sales Report</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-700 p-4 rounded-lg">
                  <h3 className="text-lg font-medium text-white mb-2">Total Revenue</h3>
                  <p className="text-3xl font-bold text-indigo-400">${totalSales.toLocaleString()}</p>
                </div>
                <div className="bg-gray-700 p-4 rounded-lg">
                  <h3 className="text-lg font-medium text-white mb-2">Average Daily Sales</h3>
                  <p className="text-3xl font-bold text-green-400">${avgDailySales.toLocaleString()}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800 p-6 rounded-lg shadow border border-gray-700">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                <FiTrendingUp className="mr-2 text-indigo-400" /> Sales Trend
              </h2>
              {loading.sales ? (
                <ChartSkeleton />
              ) : error.sales ? (
                <div className="h-80 flex flex-col items-center justify-center text-red-400">
                  <FiAlertCircle className="text-4xl mb-2" />
                  <p>{error.sales}</p>
                </div>
              ) : (
                <div className="h-80">
                  <Line
                    ref={chartRef}
                    data={getGradientChartData()}
                    options={chartOptions}
                  />
                </div>
              )}
            </div>
          </div>
        );
      
      case "history":
        return (
          <div className="mt-6">
            <div className="bg-gray-800 p-6 rounded-lg shadow border border-gray-700 mb-6">
              <h2 className="text-xl font-semibold text-white mb-4">Inventory History</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Product</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Current Stock</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Low Stock Level</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {filteredInventoryData.slice(0, 5).map((item, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{item.name || "N/A"}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{item.category || "N/A"}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{safeNumber(item.current)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{safeNumber(item.lowStock)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            safeNumber(item.current) === 0 ? "bg-red-100 text-red-800" :
                            safeNumber(item.current) <= safeNumber(item.lowStock) ? "bg-yellow-100 text-yellow-800" :
                            "bg-green-100 text-green-800"
                          }`}>
                            {safeNumber(item.current) === 0 ? "Out of Stock" :
                             safeNumber(item.current) <= safeNumber(item.lowStock) ? "Low Stock" :
                             "In Stock"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="bg-gray-800 p-6 rounded-lg shadow border border-gray-700">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                <FiBarChart2 className="mr-2 text-blue-400" /> Stock Movement History
              </h2>
              {loading.stock ? (
                <ChartSkeleton />
              ) : error.stock ? (
                <div className="h-80 flex flex-col items-center justify-center text-red-400">
                  <FiAlertCircle className="text-4xl mb-2" />
                  <p>{error.stock}</p>
                </div>
              ) : (
                <div className="h-80">
                  <Bar data={stockMovementData()} options={chartOptions} />
                </div>
              )}
            </div>
          </div>
        );
      
      default: // analytics
        return (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-4 sm:p-6 rounded-lg shadow flex items-start border border-gray-700">
                <div className="p-2 sm:p-3 bg-indigo-900/50 rounded-full mr-3 sm:mr-4">
                  <FiDollarSign className="text-indigo-400 text-lg sm:text-xl" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs sm:text-sm">Total Sales</p>
                  <p className="text-xl sm:text-2xl font-bold text-white">
                    ${totalSales.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-4 sm:p-6 rounded-lg shadow flex items-start border border-gray-700">
                <div className="p-2 sm:p-3 bg-green-900/40 rounded-full mr-3 sm:mr-4">
                  <FiTrendingUp className="text-green-400 text-lg sm:text-xl" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs sm:text-sm">Avg. Daily Sales</p>
                  <p className="text-xl sm:text-2xl font-bold text-white">
                    ${avgDailySales.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-4 sm:p-6 rounded-lg shadow flex items-start border border-gray-700">
                <div className="p-2 sm:p-3 bg-blue-900/30 rounded-full mr-3 sm:mr-4">
                  <FiPackage className="text-blue-400 text-lg sm:text-xl" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs sm:text-sm">Low Stock Items</p>
                  <p className="text-xl sm:text-2xl font-bold text-white">{lowStockItems}</p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-4 sm:p-6 rounded-lg shadow flex items-start border border-gray-700">
                <div className="p-2 sm:p-3 bg-purple-900/30 rounded-full mr-3 sm:mr-4">
                  <FiUsers className="text-purple-400 text-lg sm:text-xl" />
                </div>
                <div>
                  <p className="text-gray-400 text-xs sm:text-sm">Inventory Turnover</p>
                  <p className="text-xl sm:text-2xl font-bold text-white">{inventoryTurnover}</p>
                </div>
              </div>
            </div>

            {/* Main Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-8">
              {/* Sales Trend Chart */}
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-4 sm:p-6 rounded-lg shadow border border-gray-700">
                <h2 className="text-lg font-semibold text-white flex items-center mb-4">
                  <FiTrendingUp className="mr-2 text-indigo-400" /> Sales Trend
                </h2>
                {loading.sales ? (
                  <ChartSkeleton />
                ) : error.sales ? (
                  <div className="h-80 flex flex-col items-center justify-center text-red-400">
                    <FiAlertCircle className="text-4xl mb-2" />
                    <p>{error.sales}</p>
                  </div>
                ) : (
                  <div className="h-80">
                    <Line
                      ref={chartRef}
                      data={getGradientChartData()}
                      options={chartOptions}
                    />
                  </div>
                )}
              </div>

              {/* Inventory Status Chart */}
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-4 sm:p-6 rounded-lg shadow border border-gray-700">
                <h2 className="text-lg font-semibold text-white flex items-center mb-4">
                  <FiPackage className="mr-2 text-green-400" /> Inventory Status
                </h2>
                {loading.inventory ? (
                  <ChartSkeleton />
                ) : error.inventory ? (
                  <div className="h-80 flex flex-col items-center justify-center text-red-400">
                    <FiAlertCircle className="text-4xl mb-2" />
                    <p>{error.inventory}</p>
                  </div>
                ) : (
                  <div className="h-80">
                    <Bar data={inventoryChartData()} options={chartOptions} />
                  </div>
                )}
              </div>
            </div>

            {/* Secondary Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-8">
              {/* Stock Movement */}
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-4 sm:p-6 rounded-lg shadow border border-gray-700">
                <h2 className="text-lg font-semibold text-white flex items-center mb-4">
                  <FiBarChart2 className="mr-2 text-blue-400" /> Stock Movement
                </h2>
                {loading.stock ? (
                  <ChartSkeleton />
                ) : error.stock ? (
                  <div className="h-80 flex flex-col items-center justify-center text-red-400">
                    <FiAlertCircle className="text-4xl mb-2" />
                    <p>{error.stock}</p>
                  </div>
                ) : (
                  <div className="h-80">
                    <Bar data={stockMovementData()} options={chartOptions} />
                  </div>
                )}
              </div>

              {/* Top Products */}
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 p-4 sm:p-6 rounded-lg shadow border border-gray-700">
                <h2 className="text-lg font-semibold text-white flex items-center mb-4">
                  <FiPieChart className="mr-2 text-purple-400" /> Top Products
                </h2>
                {loading.topProducts ? (
                  <ChartSkeleton />
                ) : error.topProducts ? (
                  <div className="h-80 flex flex-col items-center justify-center text-red-400">
                    <FiAlertCircle className="text-4xl mb-2" />
                    <p>{error.topProducts}</p>
                  </div>
                ) : (
                  <div className="h-80">
                    <Pie data={topProductsData()} options={chartOptions} />
                  </div>
                )}
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 p-4 sm:p-6">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-gray-300 text-sm sm:text-base">
            Comprehensive analysis of your sales, stock, and inventory performance
          </p>
        </div>
        <button
          onClick={refreshAllData}
          className="flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white w-full sm:w-auto justify-center"
        >
          <FiRefreshCw className="mr-2" />
          Refresh Data
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8 p-4 bg-gray-800 rounded-lg shadow">
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <FiFileText className="text-gray-300" />
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-sm text-white w-full sm:w-auto"
            >
              <option value="analytics">Analytics Report</option>
              <option value="sales">Sales Report</option>
              <option value="history">History Report</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <FiCalendar className="text-gray-300" />
            <select
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value)}
              className="bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-sm text-white w-full sm:w-auto"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          
          {reportType === "analytics" && (
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <FiFilter className="text-gray-300" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-sm text-white w-full sm:w-auto"
              >
                <option value="all">All Categories</option>
                {[...new Set(inventoryData.map(item => item.category))].map((category, index) => (
                  <option key={index} value={category?.toLowerCase() || ''}>
                    {category || 'Uncategorized'}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="text-sm text-blue-400 w-full sm:w-auto text-right">
          Last updated: {lastRefresh.toLocaleString()}
        </div>
      </div>

      {/* Render content based on report type */}
      {renderReportContent()}
    </div>
  );
};

export default Analytics;