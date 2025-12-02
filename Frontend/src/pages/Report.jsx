import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  FiPrinter,
  FiDownload,
  FiFilter,
  FiCalendar,
  FiRefreshCw,
  FiFileText,
  FiTrendingUp,
  FiBox,
  FiAlertCircle,
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";
import { useAuth } from "../context/AuthProvider";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const Report = () => {
  const { authToken } = useAuth();
  const reportRef = useRef(null);
  
  const [reportType, setReportType] = useState("inventory");
  const [dateRange, setDateRange] = useState("month");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  
  const [inventoryData, setInventoryData] = useState([]);
  const [stockMovement, setStockMovement] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    summary: true,
    inventory: true,
    movements: true,
    alerts: true
  });

  // Safe helper functions (same as your analytics dashboard)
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

  // Fetch inventory data
  const fetchInventoryData = useCallback(async () => {
    setLoading(true);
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
        inventory = response;
      } else if (response.success && Array.isArray(response.data)) {
        inventory = response.data;
      } else if (response.data && typeof response.data === "object") {
        inventory = Object.values(response.data);
      } else {
        throw new Error(response.error || "Unexpected API response format");
      }

      setInventoryData(inventory);
      setError(null);
    } catch (err) {
      console.error("Error fetching inventory:", err);
      setInventoryData([]);
      setError(err.message || "Failed to fetch inventory data");
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  // Fetch stock movement data
  const fetchStockMovement = useCallback(async () => {
    setLoading(true);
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
      setStockMovement(data);
      setError(null);
    } catch (err) {
      console.error("Error fetching stock movement:", err);
      setStockMovement([]);
      setError(err.message || "Failed to fetch stock movement data");
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  // Load data based on report type
  useEffect(() => {
    if (authToken) {
      if (reportType === "inventory" || reportType === "all") {
        fetchInventoryData();
      }
      if (reportType === "movement" || reportType === "all") {
        fetchStockMovement();
      }
    }
  }, [authToken, reportType, fetchInventoryData, fetchStockMovement]);

  // Filter inventory data based on selections
  const filteredInventory = useCallback(() => {
    let data = safeArray(inventoryData);
    
    if (categoryFilter !== "all") {
      data = data.filter(item => 
        item.category && item.category.toLowerCase() === categoryFilter.toLowerCase()
      );
    }
    
    if (lowStockOnly) {
      data = data.filter(item => 
        safeNumber(item.current) <= safeNumber(item.lowStock)
      );
    }
    
    return data;
  }, [inventoryData, categoryFilter, lowStockOnly]);

  // Generate PDF report
  const generatePDF = async () => {
    const element = reportRef.current;
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false
    });
    const imgData = canvas.toDataURL('image/png');
    
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`stock-report-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  // Toggle section expansion
  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Calculate summary metrics
  const summaryMetrics = {
    totalItems: safeArray(inventoryData).length,
    totalValue: safeArray(inventoryData).reduce(
      (sum, item) => sum + (safeNumber(item.current) * safeNumber(item.price || 0)), 
      0
    ),
    lowStockItems: safeArray(inventoryData).filter(
      item => safeNumber(item.current) <= safeNumber(item.lowStock)
    ).length,
    outOfStockItems: safeArray(inventoryData).filter(
      item => safeNumber(item.current) === 0
    ).length,
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-900 p-4 sm:p-6">
      {/* Header */}
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-100">Stock Reports</h1>
          <p className="text-gray-300">
            Generate detailed reports for inventory management
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={generatePDF}
            className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white"
          >
            <FiDownload className="mr-2" />
            Export PDF
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 rounded-lg text-white"
          >
            <FiPrinter className="mr-2" />
            Print
          </button>
        </div>
      </div>

      {/* Report Controls */}
      <div className="bg-gray-800 p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Report Type
            </label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full bg-gray-900 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-200"
            >
              <option value="inventory">Inventory Status</option>
              <option value="movement">Stock Movement</option>
              <option value="all">Comprehensive Report</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Date Range
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="w-full bg-gray-900 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-300"
            >
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="quarter">Last 90 Days</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-1">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-gray-900 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-200"
            >
              <option value="all">All Categories</option>
              {[...new Set(inventoryData.map(item => item.category))].map(category => (
                <option key={category} value={category.toLowerCase()}>
                  {category}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex items-end">
            <label className="flex items-center mt-2">
              <input
                type="checkbox"
                checked={lowStockOnly}
                onChange={(e) => setLowStockOnly(e.target.checked)}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="ml-2 text-sm text-gray-300">Show low stock only</span>
            </label>
          </div>
        </div>
        
        {dateRange === "custom" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-gray-50 border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-800"
              />
            </div>
          </div>
        )}
        
        <div className="mt-4 flex justify-end">
          <button
            onClick={() => {
              if (reportType === "inventory" || reportType === "all") fetchInventoryData();
              if (reportType === "movement" || reportType === "all") fetchStockMovement();
            }}
            className="flex items-center px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-800"
          >
            <FiRefreshCw className="mr-2" />
            Refresh Data
          </button>
        </div>
      </div>

      {/* Report Content */}
      <div ref={reportRef} className="bg-gray-800 p-6 rounded-lg shadow">
        {/* Report Header */}
        <div className="border-b border-gray-200 pb-4 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {reportType === "inventory" && "Inventory Status Report"}
                {reportType === "movement" && "Stock Movement Report"}
                {reportType === "all" && "Comprehensive Stock Report"}
              </h2>
              <p className="text-gray-300">
                Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-gray-300">LOSMA Stock Management System</p>
              <p className="text-gray-300">Period: {
                dateRange === "week" ? "Last 7 Days" :
                dateRange === "month" ? "Last 30 Days" :
                dateRange === "quarter" ? "Last 90 Days" :
                "Custom Range"
              }</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-64 text-red-600">
            <FiAlertCircle className="text-4xl mb-2" />
            <p>{error}</p>
          </div>
        ) : (
          <>
            {/* Summary Section */}
            {(reportType === "inventory" || reportType === "all") && (
              <div className="mb-8">
                <div 
                  className="flex justify-between items-center cursor-pointer pb-2 border-b border-gray-200"
                  onClick={() => toggleSection("summary")}
                >
                  <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                    <FiFileText className="mr-2 text-blue-500" /> 
                    Summary Overview
                  </h3>
                  {expandedSections.summary ? <FiChevronUp /> : <FiChevronDown />}
                </div>
                
                {expandedSections.summary && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-blue-500/15 p-4 rounded-lg">
                      <p className="text-sm text-blue-500 font-semibold">Total Items</p>
                      <p className="text-2xl font-bold text-blue-500">{summaryMetrics.totalItems}</p>
                    </div>
                    <div className="bg-green-500/15 p-4 rounded-lg">
                      <p className="text-sm text-green-500 font-semibold">Total Inventory Value</p>
                      <p className="text-2xl font-bold text-green-500">{formatCurrency(summaryMetrics.totalValue)}</p>
                    </div>
                    <div className="bg-yellow-500/15 p-4 rounded-lg">
                      <p className="text-sm text-yellow-500 font-semibold">Low Stock Items</p>
                      <p className="text-2xl font-bold text-yellow-500">{summaryMetrics.lowStockItems}</p>
                    </div>
                    <div className="bg-red-500/15 p-4 rounded-lg">
                      <p className="text-sm text-red-500 font-semibold">Out of Stock</p>
                      <p className="text-2xl font-bold text-red-500">{summaryMetrics.outOfStockItems}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Inventory Details Section */}
            {(reportType === "inventory" || reportType === "all") && (
              <div className="mb-8">
                <div 
                  className="flex justify-between items-center cursor-pointer pb-2 border-b border-gray-200"
                  onClick={() => toggleSection("inventory")}
                >
                  <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                    <FiBox className="mr-2 text-green-500" /> 
                    Inventory Details
                  </h3>
                  {expandedSections.inventory ? <FiChevronUp /> : <FiChevronDown />}
                </div>
                
                {expandedSections.inventory && (
                  <div className="mt-4 overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-900">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Product
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Category
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Current Stock
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Low Stock Threshold
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Value
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-gray-900 divide-y divide-gray-200">
                        {filteredInventory().map((item, index) => {
                          const isLowStock = safeNumber(item.current) <= safeNumber(item.lowStock);
                          const isOutOfStock = safeNumber(item.current) === 0;
                          const itemValue = safeNumber(item.current) * safeNumber(item.price || 0);
                          
                          return (
                            <tr key={index} className={isOutOfStock ? "bg-gray-500/10" : isLowStock ? "bg-gray-500/10" : ""}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-200">
                                {item.name || "Unnamed Product"}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                                {item.category || "Uncategorized"}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                                {safeNumber(item.current)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                                {safeNumber(item.lowStock)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                  ${isOutOfStock ? "bg-red-100 text-red-800" : 
                                    isLowStock ? "bg-yellow-100 text-yellow-800" : 
                                    "bg-green-100 text-green-800"}`}>
                                  {isOutOfStock ? "Out of Stock" : isLowStock ? "Low Stock" : "In Stock"}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200">
                                {formatCurrency(itemValue)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    
                    {filteredInventory().length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        No inventory items match your filters.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Stock Movement Section */}
            {(reportType === "movement" || reportType === "all") && (
              <div className="mb-8">
                <div 
                  className="flex justify-between items-center cursor-pointer pb-2 border-b border-gray-200"
                  onClick={() => toggleSection("movements")}
                >
                  <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                    <FiTrendingUp className="mr-2 text-purple-500" /> 
                    Stock Movement
                  </h3>
                  {expandedSections.movements ? <FiChevronUp /> : <FiChevronDown />}
                </div>
                
                {expandedSections.movements && stockMovement && stockMovement.labels && (
                  <div className="mt-4">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Date
                            </th>
                            {stockMovement.labels.map((label, index) => (
                              <th key={index} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                {label}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              Incoming
                            </td>
                            {stockMovement.incoming && stockMovement.incoming.map((value, index) => (
                              <td key={index} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {safeNumber(value)}
                              </td>
                            ))}
                          </tr>
                          <tr>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              Outgoing
                            </td>
                            {stockMovement.outgoing && stockMovement.outgoing.map((value, index) => (
                              <td key={index} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {safeNumber(value)}
                              </td>
                            ))}
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    
                    {(!stockMovement.labels || stockMovement.labels.length === 0) && (
                      <div className="text-center py-8 text-gray-500">
                        No stock movement data available for the selected period.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Alerts Section */}
            {(reportType === "inventory" || reportType === "all") && (
              <div>
                <div 
                  className="flex justify-between items-center cursor-pointer pb-2 border-b border-gray-200"
                  onClick={() => toggleSection("alerts")}
                >
                  <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                    <FiAlertCircle className="mr-2 text-red-500" /> 
                    Stock Alerts
                  </h3>
                  {expandedSections.alerts ? <FiChevronUp /> : <FiChevronDown />}
                </div>
                
                {expandedSections.alerts && (
                  <div className="mt-4">
                    {/* Low Stock Alerts */}
                    <div className="mb-6">
                      <h4 className="text-lg font-medium text-yellow-800 mb-2">Low Stock Items</h4>
                      {safeArray(inventoryData).filter(item => 
                        safeNumber(item.current) <= safeNumber(item.lowStock) && safeNumber(item.current) > 0
                      ).length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-yellow-50">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-yellow-700 uppercase tracking-wider">
                                  Product
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-yellow-700 uppercase tracking-wider">
                                  Current Stock
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-yellow-700 uppercase tracking-wider">
                                  Threshold
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-yellow-700 uppercase tracking-wider">
                                  Needed
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {safeArray(inventoryData)
                                .filter(item => 
                                  safeNumber(item.current) <= safeNumber(item.lowStock) && 
                                  safeNumber(item.current) > 0
                                )
                                .map((item, index) => (
                                <tr key={index} className="bg-yellow-500/10">
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-yellow-900">
                                    {item.name || "Unnamed Product"}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-700">
                                    {safeNumber(item.current)}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-700">
                                    {safeNumber(item.lowStock)}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-700">
                                    {Math.max(0, safeNumber(item.lowStock) - safeNumber(item.current))}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="text-gray-500 py-4">No low stock items at this time.</p>
                      )}
                    </div>
                    
                    {/* Out of Stock Alerts */}
                    <div>
                      <h4 className="text-lg font-medium text-red-800 mb-2">Out of Stock Items</h4>
                      {safeArray(inventoryData).filter(item => safeNumber(item.current) === 0).length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-900">
                              <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                                  Product
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                                  Category
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-red-700 uppercase tracking-wider">
                                  Last Stock Level
                                </th>
                              </tr>
                            </thead>
                            <tbody className="bg-gray-900 divide-y divide-gray-200">
                              {safeArray(inventoryData)
                                .filter(item => safeNumber(item.current) === 0)
                                .map((item, index) => (
                                <tr key={index} className="bg-gray-500/10">
                                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-300">
                                    {item.name || "Unnamed Product"}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                    {item.category || "Uncategorized"}
                                  </td>
                                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                                    {safeNumber(item.lowStock)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="text-gray-500 py-4">No out of stock items at this time.</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
        
        {/* Report Footer */}
        <div className="mt-12 pt-4 border-t border-gray-200 text-center text-sm text-gray-500">
          <p>This report was generated from LOSMA Stock Management System on {new Date().toLocaleDateString()}</p>
          <p className="mt-1">For questions about this report, please contact your system administrator.</p>
        </div>
      </div>
    </div>
  );
};

export default Report;