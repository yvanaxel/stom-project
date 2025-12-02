import React, { useState, useEffect } from 'react';
import { 
  FiFilter, 
  FiSearch, 
  FiRefreshCw, 
  FiChevronDown,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiShoppingCart,
  FiCalendar,
  FiUser,
  FiPackage,
  FiClock,
  FiX,
  FiArrowRight
} from 'react-icons/fi';

const History = () => {
  // State management
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [filters, setFilters] = useState({
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    endDate: new Date(),
    activityType: '',
    productQuery: '',
    user: ''
  });
  const [showDatePicker, setShowDatePicker] = useState({
    start: false,
    end: false
  });
  const [showFilters, setShowFilters] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  // Format date for display
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Mock data - replace with actual API calls
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
          const mockActivities = generateMockActivities();
          setActivities(mockActivities);
          setLoading(false);
        }, 800);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchActivities();
  }, [filters, page]);

  // Date change handlers
  const handleStartDateChange = (date) => {
    setFilters({ ...filters, startDate: date });
    setShowDatePicker({ ...showDatePicker, start: false });
  };

  const handleEndDateChange = (date) => {
    setFilters({ ...filters, endDate: date });
    setShowDatePicker({ ...showDatePicker, end: false });
  };

  // Other filter handlers
  const handleActivityTypeChange = (type) => {
    setFilters({ ...filters, activityType: type });
  };

  const handleProductSearch = (e) => {
    setFilters({ ...filters, productQuery: e.target.value });
  };

  const handleUserChange = (user) => {
    setFilters({ ...filters, user });
  };

  const resetFilters = () => {
    setFilters({
      startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      endDate: new Date(),
      activityType: '',
      productQuery: '',
      user: ''
    });
    setPage(1);
  };

  const loadMore = () => {
    setPage(page + 1);
  };

  // Activity type icons and colors
  const getActivityIcon = (type) => {
    switch (type) {
      case 'add': return <FiPlus className="text-green-400" />;
      case 'update': return <FiEdit2 className="text-blue-400" />;
      case 'sell': return <FiShoppingCart className="text-purple-400" />;
      case 'delete': return <FiTrash2 className="text-red-400" />;
      default: return <FiPackage className="text-gray-400" />;
    }
  };

  // Mock data generator - replace with real data
  const generateMockActivities = () => {
    const types = ['add', 'update', 'sell', 'delete'];
    const products = [
      { name: 'Premium Coffee Beans', sku: 'PC-1001' },
      { name: 'Organic Green Tea', sku: 'GT-2002' },
      { name: 'Stainless Steel Bottle', sku: 'SS-3003' },
      { name: 'Reusable Shopping Bag', sku: 'RS-4004' }
    ];
    const users = ['admin', 'manager', 'staff1', 'staff2'];
    
    return Array.from({ length: 10 }, (_, i) => ({
      id: `act-${page}-${i}`,
      type: types[Math.floor(Math.random() * types.length)],
      product: products[Math.floor(Math.random() * products.length)],
      quantityChange: Math.floor(Math.random() * 100) - 20,
      timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      user: users[Math.floor(Math.random() * users.length)],
      details: {
        before: Math.floor(Math.random() * 500),
        after: Math.floor(Math.random() * 500),
        notes: 'This is a detailed note about the activity that was performed',
        relatedTransaction: `TRX-${Math.floor(Math.random() * 10000)}`
      }
    }));
  };

  // Custom Date Picker Component
  const CustomDatePicker = ({ selectedDate, onChange, show, onClose }) => {
    if (!show) return null;

    const daysInMonth = (month, year) => {
      return new Date(year, month + 1, 0).getDate();
    };

    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const [currentMonth, setCurrentMonth] = useState(selectedDate.getMonth());
    const [currentYear, setCurrentYear] = useState(selectedDate.getFullYear());

    const prevMonth = () => {
      if (currentMonth === 0) {
        setCurrentMonth(11);
        setCurrentYear(currentYear - 1);
      } else {
        setCurrentMonth(currentMonth - 1);
      }
    };

    const nextMonth = () => {
      if (currentMonth === 11) {
        setCurrentMonth(0);
        setCurrentYear(currentYear + 1);
      } else {
        setCurrentMonth(currentMonth + 1);
      }
    };

    const selectDate = (day) => {
      onChange(new Date(currentYear, currentMonth, day));
    };

    const getDayCells = () => {
      const days = [];
      const daysCount = daysInMonth(currentMonth, currentYear);
      const firstDay = new Date(currentYear, currentMonth, 1).getDay();
      
      // Empty cells for days before the first of the month
      for (let i = 0; i < firstDay; i++) {
        days.push(<div key={`empty-${i}`} className="w-8 h-8"></div>);
      }

      // Day cells
      for (let day = 1; day <= daysCount; day++) {
        const isSelected = selectedDate.getDate() === day && 
                          selectedDate.getMonth() === currentMonth && 
                          selectedDate.getFullYear() === currentYear;
        
        days.push(
          <button
            key={`day-${day}`}
            onClick={() => selectDate(day)}
            className={`w-8 h-8 rounded-full flex items-center justify-center ${
              isSelected ? 'bg-blue-600 text-white' : 'hover:bg-gray-700'
            }`}
          >
            {day}
          </button>
        );
      }

      return days;
    };

    return (
      <div className="absolute z-10 mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-4 w-64">
        <div className="flex justify-between items-center mb-4">
          <button onClick={prevMonth} className="p-1 hover:bg-gray-700 rounded">
            <FiChevronDown className="transform rotate-90" />
          </button>
          <div className="font-medium">
            {months[currentMonth]} {currentYear}
          </div>
          <button onClick={nextMonth} className="p-1 hover:bg-gray-700 rounded">
            <FiChevronDown className="transform -rotate-90" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-sm mb-2">
          {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
            <div key={day} className="w-8 h-8 flex items-center justify-center text-gray-400">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {getDayCells()}
        </div>
        <div className="mt-4 flex justify-end">
          <button 
            onClick={onClose}
            className="text-blue-400 hover:text-blue-300 px-3 py-1 rounded"
          >
            Close
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gray-900 text-gray-100 min-h-screen p-0 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold">Daily Work History</h1>
            <p className="text-gray-400">Track all stock management activities</p>
          </div>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg mt-4 md:mt-0"
          >
            <FiFilter /> {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="bg-gray-800 rounded-lg p-4 mb-6 transition-all duration-300">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Start Date */}
              <div className="relative">
                <label className="block text-sm text-gray-400 mb-1">Start Date</label>
                <button
                  onClick={() => setShowDatePicker({ ...showDatePicker, start: true })}
                  className="w-full flex items-center justify-between bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <span>{formatDate(filters.startDate)}</span>
                  <FiCalendar className="text-gray-400" />
                </button>
                <CustomDatePicker
                  selectedDate={filters.startDate}
                  onChange={handleStartDateChange}
                  show={showDatePicker.start}
                  onClose={() => setShowDatePicker({ ...showDatePicker, start: false })}
                />
              </div>

              {/* End Date */}
              <div className="relative">
                <label className="block text-sm text-gray-400 mb-1">End Date</label>
                <button
                  onClick={() => setShowDatePicker({ ...showDatePicker, end: true })}
                  className="w-full flex items-center justify-between bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <span>{formatDate(filters.endDate)}</span>
                  <FiCalendar className="text-gray-400" />
                </button>
                <CustomDatePicker
                  selectedDate={filters.endDate}
                  onChange={handleEndDateChange}
                  show={showDatePicker.end}
                  onClose={() => setShowDatePicker({ ...showDatePicker, end: false })}
                />
              </div>

              {/* Activity Type */}
              <div>
                <label className="block text-sm text-gray-400 mb-1">Activity Type</label>
                <select
                  className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={filters.activityType}
                  onChange={(e) => handleActivityTypeChange(e.target.value)}
                >
                  <option value="">All Types</option>
                  <option value="add">Add Product</option>
                  <option value="update">Update Product</option>
                  <option value="sell">Sell Product</option>
                  <option value="delete">Delete Product</option>
                </select>
              </div>

              {/* Product Search */}
              <div>
                <label className="block text-sm text-gray-400 mb-1">Product</label>
                <div className="relative">
                  <FiSearch className="absolute left-3 top-3 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    className="w-full bg-gray-700 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={filters.productQuery}
                    onChange={handleProductSearch}
                  />
                </div>
              </div>
            </div>

            {/* Filter Actions */}
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={resetFilters}
                className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg"
              >
                <FiRefreshCw /> Reset
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Activity List */}
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-pulse flex flex-col items-center">
                <div className="h-4 bg-gray-700 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-red-400">
              Error loading activities: {error}
            </div>
          ) : activities.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No activities found matching your criteria
            </div>
          ) : (
            <ul className="divide-y divide-gray-700">
              {activities.map((activity) => (
                <li 
                  key={activity.id} 
                  className="hover:bg-gray-700/50 transition-colors duration-200 cursor-pointer"
                  onClick={() => {
                    setSelectedActivity(activity);
                    setIsDetailOpen(true);
                  }}
                >
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-full bg-gray-700">
                          {getActivityIcon(activity.type)}
                        </div>
                        <div>
                          <p className="font-medium">
                            {activity.product.name} <span className="text-gray-400 text-sm">({activity.product.sku})</span>
                          </p>
                          <p className="text-sm text-gray-400 capitalize">
                            {activity.type} • {activity.user} • {activity.timestamp.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className={`text-sm font-medium ${
                        activity.quantityChange > 0 ? 'text-green-400' : 
                        activity.quantityChange < 0 ? 'text-red-400' : 'text-gray-400'
                      }`}>
                        {activity.quantityChange > 0 ? '+' : ''}{activity.quantityChange}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Load More */}
        {hasMore && !loading && (
          <div className="mt-6 text-center">
            <button
              onClick={loadMore}
              className="bg-gray-800 hover:bg-gray-700 px-6 py-2 rounded-lg inline-flex items-center gap-2"
            >
              Load More Activities
            </button>
          </div>
        )}

        {/* Activity Detail Modal */}
        {isDetailOpen && selectedActivity && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6 relative">
                {/* Close Button */}
                <button
                  onClick={() => setIsDetailOpen(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white"
                >
                  <FiX size={24} />
                </button>

                {/* Header */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 rounded-full bg-gray-700">
                    {getActivityIcon(selectedActivity.type)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{selectedActivity.product.name}</h2>
                    <p className="text-gray-400">{selectedActivity.product.sku}</p>
                  </div>
                </div>

                {/* Activity Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm text-gray-400">Activity Type</h3>
                      <p className="capitalize">{selectedActivity.type}</p>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-400">Performed By</h3>
                      <p>{selectedActivity.user}</p>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-400">Timestamp</h3>
                      <p>{selectedActivity.timestamp.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm text-gray-400">Quantity Change</h3>
                      <p className={`font-medium ${
                        selectedActivity.quantityChange > 0 ? 'text-green-400' : 
                        selectedActivity.quantityChange < 0 ? 'text-red-400' : 'text-gray-400'
                      }`}>
                        {selectedActivity.quantityChange > 0 ? '+' : ''}{selectedActivity.quantityChange}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-400">Stock Before</h3>
                      <p>{selectedActivity.details.before}</p>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-400">Stock After</h3>
                      <p>{selectedActivity.details.after}</p>
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div className="mt-6">
                  <h3 className="text-sm text-gray-400">Notes</h3>
                  <p className="mt-1 bg-gray-700/50 p-3 rounded-lg">
                    {selectedActivity.details.notes}
                  </p>
                </div>

                {/* Related Transaction */}
                {selectedActivity.type === 'sell' && (
                  <div className="mt-6">
                    <h3 className="text-sm text-gray-400">Related Transaction</h3>
                    <div className="mt-1 bg-gray-700/50 p-3 rounded-lg flex justify-between items-center">
                      <span>{selectedActivity.details.relatedTransaction}</span>
                      <button className="text-blue-400 hover:text-blue-300 flex items-center gap-1">
                        View <FiArrowRight />
                      </button>
                    </div>
                  </div>
                )}

                {/* Footer */}
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => setIsDetailOpen(false)}
                    className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;