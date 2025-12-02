import React, { useState, useEffect } from "react";
import {
  FiTrendingUp,
  FiAlertTriangle,
  FiPackage,
  FiShoppingCart,
  FiX,
  FiTrash,
  FiTrash2,
} from "react-icons/fi";
import {
  LineChart,
  Area,
  Line,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { FaChartLine, FaChartPie, FaHistory, FaTrashAlt } from "react-icons/fa";
import { useAuth } from "../context/AuthProvider";
import { useActivity } from "../context/ActivityContext";
import { useStock } from "../context/StockContext";
import { toast } from "react-toastify";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

const Home = () => {
  const { fetchActivities, deleteActivity } = useActivity();
  const { currentUser } = useAuth();

  const [activities, setActivities] = useState([]);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const activitiesPerPage = 5;
  const { stocks, fetchStocks } = useStock();

  const totalPages = Math.ceil(activities.length / activitiesPerPage);
  const paginatedActivities = activities.slice(
    (currentPage - 1) * activitiesPerPage,
    currentPage * activitiesPerPage
  );
  const [welcome, setWelcome] = useState(false);

  const stats = [
    {
      title: "Total Products",
      value: stocks.length,
      icon: <FiPackage className="text-blue-500" />,
      change: "+12%",
      trend: "up",
    },
    {
      title: "Low Stock",
      value: stocks.filter(
        (stock) =>
          Array.isArray(stock.stockins) &&
          stock.stockins.some((stockin) => stockin.status === "Enough")
      ).length,
      icon: <FiAlertTriangle className="text-yellow-500" />,
      change: "+5%",
      trend: "up",
    },
    {
      title: "Out of Stock",
      value: stocks.filter(
        (stock) =>
          Array.isArray(stock.stockins) &&
          stock.stockins.some((stockin) => stockin.currentStock <= 0)
      ).length,
      icon: <FiAlertTriangle className="text-red-500" />,
      change: "-3%",
      trend: "down",
    },
    {
      title: "Recent Sales",
      value: "0",
      icon: <FiShoppingCart className="text-green-500" />,
      change: "+24%",
      trend: "up",
    },
  ];

  const salesData = [
    { name: "Mon", sales: 400 },
    { name: "Tue", sales: 300 },
    { name: "Wed", sales: 500 },
    { name: "Thu", sales: 200 },
    { name: "Fri", sales: 700 },
    { name: "Sat", sales: 600 },
    { name: "Sun", sales: 350 },
  ];

  const inventoryData = [
    { name: "Electronics", value: 400 },
    { name: "Clothing", value: 300 },
    { name: "Furniture", value: 300 },
    { name: "Toys", value: 200 },
  ];

  const COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444"];

  const fetchActivity = async () => {
    try {
      const res = await fetchActivities();
      setActivities(res);
    } catch (error) {
      toast.error(
        error.res?.data?.message ||
          "Unexpected error when trying to get recent activities done."
      );
    }
  };
  useEffect(() => {
    fetchActivity();
    fetchStocks();
    setWelcome(true);
  }, []);

  const handleDeleteActivity = async (id) => {
    if (!confirm("Are you sure you want to delete this activity?")) return;
    try {
      await deleteActivity(id);
      setActivities((prev) => prev.filter((a) => a._id !== id));
      toast.success("Activity deleted");
    } catch (err) {
      toast.error("Failed to delete activity");
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      {welcome && (
        <div className="relative bg-gray-800 rounded-xl p-6 text-white flex flex-col">
          <button
            onClick={() => setWelcome(false)}
            aria-label="Close welcome message"
            className="absolute top-3 right-3 text-gray-400 hover:text-gray-200 transition-colors"
          >
            <FiX size={24} />
          </button>
          <div className="welcome">
            <span className="text-2xl font-bold">
              Welcome back,{" "}
              <span className="text-blue-500">{currentUser.username}!</span>
            </span>
            <p className="text-gray-300 mt-2">
              Here's what's happening with your inventory today
            </p>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="space-y-6">
        {/* Mobile - Swiper */}
        <div className="block md:hidden">
          <Swiper spaceBetween={16} slidesPerView={1}>
            {stats.map((stat, index) => (
              <SwiperSlide key={index}>
                <div className="bg-gray-800 rounded-lg p-6 shadow-sm hover:ring-4 hover:ring-blue-500/50 transition-shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-gray-400 text-sm">{stat.title}</p>
                      <h3 className="text-2xl font-semibold mt-1">
                        {stat.value}
                      </h3>
                    </div>
                    <div className="p-2 bg-gray-700 rounded-lg">
                      {stat.icon}
                    </div>
                  </div>
                  <div
                    className={`mt-4 flex items-center text-sm ${
                      stat.trend === "up" ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    <FiTrendingUp
                      className={`mr-1 ${
                        stat.trend === "down" ? "rotate-70" : ""
                      }`}
                    />
                    <span>{stat.change}</span>
                    <span className="text-gray-400 ml-1">vs last week</span>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Desktop - Grid */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-gray-800 rounded-lg p-6 shadow-sm hover:ring-4 hover:ring-blue-500/50 transition-shadow"
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-400 text-sm">{stat.title}</p>
                  <h3 className="text-2xl font-semibold mt-1">{stat.value}</h3>
                </div>
                <div className="p-2 bg-gray-700 rounded-lg">{stat.icon}</div>
              </div>
              <div
                className={`mt-4 flex items-center text-sm ${
                  stat.trend === "up" ? "text-green-400" : "text-red-400"
                }`}
              >
                <FiTrendingUp
                  className={`mr-1 ${stat.trend === "down" ? "rotate-70" : ""}`}
                />
                <span>{stat.change}</span>
                <span className="text-gray-400 ml-1">vs last week</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gray-800 rounded-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-white">
              Sales Analytics
            </h2>
            <select className="bg-gray-700 text-sm rounded px-3 py-1 text-white">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>
          <div className="h-64 bg-gray-700 rounded">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                <XAxis dataKey="name" stroke="#ccc" />
                <YAxis stroke="#ccc" />
                <Tooltip
                  contentStyle={{ backgroundColor: "#2d3748", border: "none" }}
                />

                {/* Fading background */}
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="none"
                  fill="url(#colorSales)"
                />

                {/* Sales Line */}
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-white mb-6">
            Inventory Breakdown
          </h2>
          <div className="h-64 bg-gray-700 rounded">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={inventoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  dataKey="value"
                >
                  {inventoryData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#2d3748", border: "none" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Split View Activities */}
      <div className="flex bg-gray-800 rounded-lg h-[calc(100vh-100px)] overflow-y-auto scrollbar-hide pb-16 sm:pb-16 relative">
        {/* Left: Activity List */}
        <div
          className={`transition-all duration-500 ease-in-out p-6 space-y-4 border-r border-gray-700 ${
            selectedActivity ? "w-full sm:w-1/3" : "w-full"
          }`}
        >
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold mb-6">Recent Activities</h2>
            <span className="flex text-center text-red-700 font-semibold hover:cursor-pointer">
              Clear all
            </span>
          </div>
          {paginatedActivities.map((activity) => (
            <div
              key={activity._id}
              onClick={() => setSelectedActivity(activity)}
              className="group cursor-pointer flex items-start pb-4 border-b border-gray-700 last:border-0 hover:bg-gray-700/20 p-2 rounded relative transition-all"
            >
              <div className="p-2 bg-blue-500/10 rounded-lg mr-4">
                <FaHistory className="text-blue-500" />
              </div>
              <div className="flex-1">
                <p className="font-medium">
                  {activity.actionType} •{" "}
                  {activity.dataSnapshot.productName || activity.entity}
                </p>
                <p className="text-sm text-gray-400">
                  {activity.performedBy} •{" "}
                  {new Date(activity.timestamp).toLocaleString()}
                </p>
                <p className="text-sm text-blue-400">{activity.description}</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteActivity(activity._id);
                }}
                className="absolute top-2 right-2 text-red-500 hover:text-red-400 hidden group-hover:inline-block"
                title="Delete Activity"
              >
                <FaTrashAlt />
              </button>
            </div>
          ))}

          {/* Pagination */}
          <div className="flex justify-center mt-4 space-x-2 pb-4">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 text-sm rounded bg-gray-700 text-white hover:bg-gray-600 disabled:opacity-50"
            >
              Prev
            </button>
            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentPage(index + 1)}
                className={`px-3 py-1 text-sm rounded ${
                  currentPage === index + 1
                    ? "bg-blue-500 text-white"
                    : "bg-gray-700 text-white hover:bg-gray-600"
                }`}
              >
                {index + 1}
              </button>
            ))}
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="px-3 py-1 text-sm rounded bg-gray-700 text-white hover:bg-gray-600 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>

        {/* Right: Activity Detail View (visible on md+ or modal on small) */}
        {selectedActivity && (
          <>
            {/* Right panel on medium and up */}
            <div className="hidden sm:block w-2/3 p-6 bg-gray-900 overflow-y-auto relative transition-all duration-500">
              <button
                onClick={() => setSelectedActivity(null)}
                className="absolute top-3 right-4 text-gray-400 hover:text-white text-3xl"
              >
                &times;
              </button>
              <h3 className="text-xl font-semibold text-white mb-4">
                {selectedActivity.actionType} • {selectedActivity.entity}
              </h3>
              <p className="text-sm text-gray-400 mb-2">
                Performed by:{" "}
                <span className="text-white font-medium">
                  {selectedActivity.performedBy}
                </span>
              </p>
              <p className="text-sm text-gray-400 mb-4">
                Timestamp:{" "}
                <span className="text-white font-medium">
                  {new Date(selectedActivity.timestamp).toLocaleString()}
                </span>
              </p>
              <p className="text-blue-400 mb-4">
                {selectedActivity.description}
              </p>

              <div className="max-h-96 overflow-y-auto border-t border-gray-700 pt-4 mt-4">
                <h4 className="text-white font-medium mb-2">Data Snapshot</h4>
                <pre className="bg-gray-800 text-sm text-gray-200 p-4 rounded overflow-x-auto">
                  {JSON.stringify(selectedActivity.dataSnapshot, null, 2)}
                </pre>
              </div>
            </div>

            {/* Modal for mobile view */}
            <div className="sm:hidden fixed inset-0 z-50 bg-gray-900 p-6 overflow-y-auto">
              <button
                onClick={() => setSelectedActivity(null)}
                className="absolute top-3 right-4 text-gray-400 hover:text-white text-3xl"
              >
                &times;
              </button>
              <h3 className="text-xl font-semibold text-white mb-4 mt-10">
                {selectedActivity.actionType} • {selectedActivity.entity}
              </h3>
              <p className="text-sm text-gray-400 mb-2">
                Performed by:{" "}
                <span className="text-white font-medium">
                  {selectedActivity.performedBy}
                </span>
              </p>
              <p className="text-sm text-gray-400 mb-4">
                Timestamp:{" "}
                <span className="text-white font-medium">
                  {new Date(selectedActivity.timestamp).toLocaleString()}
                </span>
              </p>
              <p className="text-blue-400 mb-4">
                {selectedActivity.description}
              </p>

              <div className="max-h-96 overflow-y-auto border-t border-gray-700 pt-4 mt-4">
                <h4 className="text-white font-medium mb-2">Data Snapshot</h4>
                <pre className="bg-gray-800 text-sm text-gray-200 p-4 rounded overflow-x-auto">
                  {JSON.stringify(selectedActivity.dataSnapshot, null, 2)}
                </pre>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
