import React, { useState, useEffect } from "react";
import {
  FiSearch,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiFilter,
  FiChevronDown,
  FiX,
  FiUser,
  FiDollarSign,
  FiShoppingBag,
} from "react-icons/fi";
import { FaRegStar, FaStar } from "react-icons/fa";
import { useAuth } from "../context/AuthProvider";
import { useClient } from "../context/ClientContext";

const Clients = () => {
  const { currentUser } = useAuth();
  const {
    clients,
    stats,
    loading,
    error,
    fetchClients,
    fetchClientStats,
    createClient,
    updateClient,
    deleteClient,
  } = useClient();

  const [filters, setFilters] = useState({
    search: "",
    status: "",
    loyaltyTier: "",
  });
  const [isSubmittingClient, setIsSubmittingClient] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [selectedClient, setSelectedClient] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newClient, setNewClient] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    company: "",
    loyaltyPoints: 0,
    status: "active",
    notes: "",
  });

  // Fetch clients and stats on component mount
  useEffect(() => {
    fetchClients();
    fetchClientStats();
  }, []);

  // Apply filters and sorting
  useEffect(() => {
    const params = {};
    if (filters.search) params.search = filters.search;
    if (filters.status) params.status = filters.status;
    if (filters.loyaltyTier) params.loyaltyTier = filters.loyaltyTier;

    fetchClients(params);
  }, [filters]);

  // Handle sorting
  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });

    fetchClients({ sortBy: key, sortOrder: direction });
  };

  // Format RWF currency
  const formatRWF = (amount) => {
    return new Intl.NumberFormat("en-RW", {
      style: "currency",
      currency: "RWF",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Get loyalty tier color
  const getTierColor = (tier) => {
    switch (tier) {
      case "platinum":
        return "bg-purple-500/20 text-purple-400";
      case "gold":
        return "bg-yellow-500/20 text-yellow-400";
      case "silver":
        return "bg-gray-500/20 text-gray-400";
      default:
        return "bg-amber-500/20 text-amber-400";
    }
  };

  // Handle client view
  const handleViewClient = (client) => {
    setSelectedClient(client);
    setIsViewModalOpen(true);
  };

  // Handle client edit
  const handleEditClient = async () => {
    setIsSubmittingClient()
    try {
      await updateClient(selectedClient._id, selectedClient);
      setIsViewModalOpen(false);
      setIsEditModalOpen(false);
    } catch (error) {
      console.error("Error while trying to update product: ", error);
    } finally{
       setIsSubmittingClient(false)
    }
  };

  // Handle client delete
  const handleDeleteClient = async (id) => {
    if (window.confirm("Are you sure you want to delete this client?")) {
      await deleteClient(id);
    }
  };

  // Handle add new client
  const handleAddClient = async () => {
    await createClient(newClient);
    setIsAddModalOpen(false);
    setNewClient({
      name: "",
      email: "",
      phone: "",
      address: "",
      company: "",
      loyaltyPoints: 0,
      status: "active",
      notes: "",
    });
  };

  // Determine loyalty tier based on points
  const getLoyaltyTier = (points) => {
    if (points >= 2000) return "platinum";
    if (points >= 1000) return "gold";
    if (points >= 500) return "silver";
    return "bronze";
  };

  return (
    <div className="space-y-6">
      {/* Header with search and add button */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Clients Management</h1>
          <p className="text-gray-400">
            Manage your business clients and their orders
          </p>
        </div>
        <button
          onClick={async () => {
            setIsSubmittingClient(true);
            try {
              setIsAddModalOpen(true);
            } finally {
              setIsSubmittingClient(false);
            }
          }}
          disabled={isSubmittingClient}
          className={`bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-opacity ${
            isSubmittingClient ? "opacity-70 cursor-not-allowed" : ""
          }`}
        >
          {isSubmittingClient ? (
            <svg
              className="animate-spin h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          ) : (
            <FiPlus />
          )}
          {isSubmittingClient ? "Processing..." : "Add Client"}
        </button>
      </div>

      {/* Top Clients Cards - Show empty state if no clients */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats?.topClients?.length > 0 ? (
          stats.topClients.map((client) => (
            <div
              key={client._id}
              className="bg-gray-800 rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Client card content */}
            </div>
          ))
        ) : (
          <div className="md:col-span-3 bg-gray-800 rounded-lg p-6 text-center">
            <p className="text-gray-400">
              No client data available. Add clients to see statistics.
            </p>
          </div>
        )}
      </div>

      {/* Search and filter bar */}
      <div className="bg-gray-800 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search input */}
          <div className="relative">
            <FiSearch className="absolute right-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search clients..."
              className="w-full bg-gray-700 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
            />
          </div>

          {/* Status filter */}
          <div className="relative">
            <select
              className="w-full bg-gray-700 rounded-lg px-4 py-2 pr-8 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <FiChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
          </div>

          {/* Loyalty tier filter */}
          <div className="relative">
            <select
              className="w-full bg-gray-700 rounded-lg px-4 py-2 pr-8 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.loyaltyTier}
              onChange={(e) =>
                setFilters({ ...filters, loyaltyTier: e.target.value })
              }
            >
              <option value="">All Loyalty Tiers</option>
              <option value="platinum">Platinum</option>
              <option value="gold">Gold</option>
              <option value="silver">Silver</option>
              <option value="bronze">Bronze</option>
            </select>
            <FiChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Clients table */}
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-gray-400">
            Loading clients...
          </div>
        ) : error ? (
          <div className="p-6 text-center text-red-400">{error}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              {/* Table headers */}
              <thead className="bg-gray-700">
                <tr>
                  <th
                    onClick={() => requestSort("name")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                  >
                    Client
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Contact
                  </th>
                  <th
                    onClick={() => requestSort("totalOrders")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                  >
                    Orders
                  </th>
                  <th
                    onClick={() => requestSort("totalSpent")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"
                  >
                    Total Spent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Loyalty
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              {/* Table body */}
              <tbody className="divide-y divide-gray-700">
                {clients.length > 0 ? (
                  clients.map((client) => (
                    <tr
                      key={client._id}
                      className="hover:bg-gray-900/50 cursor-pointer"
                      onClick={() => handleViewClient(client)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="">{client.name}</span>
                          <span className="text-blue-500">
                            {client.company}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-2 whitespace-nowrap flex flex-col">
                        <div className="flex flex-col">
                          <span className="">{client.email}</span>
                          <span className="text-blue-500 font-semibold">
                            {client.phone}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {client.totalOrders}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {client.totalSpent}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`${
                            client.loyaltyTier === "bronze"
                              ? "bg-yellow-500/10 px-4 py-[3px] rounded-full text-yellow-500"
                              : client.loyaltyTier === "silver"
                              ? "bg-gray-700/10 px-4 py-[3px] rounded-full text-white"
                              : client.loyaltyTier === "gold"
                              ? "bg-yellow-700/10 px-4 py-[3px] rounded-full text-yellow-500"
                              : client.loyaltyTier === "platinum"
                              ? "bg-violet-700/10 px-4 py-[3px] rounded-full text-violet-500"
                              : ""
                          } text-gray-300`}
                        >
                          {client.loyaltyTier}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`${
                            client.status === "active"
                              ? "bg-green-500/10 px-4 py-[3px] rounded-full text-green-500"
                              : client.status === "inactive"
                              ? "bg-red-700/20 px-4 py-[3px] rounded-full text-red-500"
                              : ""
                          } text-gray-500`}
                        >
                          {client.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditClient(client);
                            }}
                            className="text-blue-400 hover:text-blue-300 p-1 rounded-full hover:bg-blue-500/10"
                          >
                            <FiEdit2 />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteClient(client._id);
                            }}
                            className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-500/10"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-6 py-4 text-center text-gray-400"
                    >
                      No clients found matching your criteria
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {/* View Client Modal */}
      {isViewModalOpen && selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold">{selectedClient.name}</h2>
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm text-gray-400">Email</h3>
                      <p>{selectedClient.email}</p>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-400">Phone</h3>
                      <p>{selectedClient.phone}</p>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-400">Address</h3>
                      <p>{selectedClient.address || "Not specified"}</p>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-400">Company</h3>
                      <p>{selectedClient.company || "Individual"}</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <h3 className="text-sm text-gray-400">Notes</h3>
                    <p className="mt-1 bg-gray-700/50 rounded-lg p-3">
                      {selectedClient.notes || "No notes available"}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-gray-700/50 rounded-lg p-4">
                    <h3 className="text-sm text-gray-400 mb-3">
                      Client Activity
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">Total Orders</span>
                          <span className="font-medium">
                            {selectedClient.totalOrders}
                          </span>
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-gray-400">Last Order</span>
                          <span>
                            {selectedClient.lastOrder
                              ? new Date(
                                  selectedClient.lastOrder
                                ).toLocaleDateString()
                              : "Never"}
                          </span>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-gray-600">
                        <div className="flex justify-between">
                          <span className="text-gray-400">Total Spent</span>
                          <span className="font-medium text-green-400">
                            {formatRWF(selectedClient.totalSpent)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-700/50 rounded-lg p-4">
                    <h3 className="text-sm text-gray-400 mb-3">
                      Loyalty Program
                    </h3>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${getTierColor(
                            selectedClient.loyaltyTier
                          )}`}
                        >
                          {selectedClient.loyaltyTier}
                        </span>
                        <span className="ml-2">
                          {selectedClient.loyaltyPoints} points
                        </span>
                      </div>
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((star) =>
                          (selectedClient.loyaltyTier === "platinum" &&
                            star <= 5) ||
                          (selectedClient.loyaltyTier === "gold" &&
                            star <= 4) ||
                          (selectedClient.loyaltyTier === "silver" &&
                            star <= 3) ||
                          (selectedClient.loyaltyTier === "bronze" &&
                            star <= 2) ? (
                            <FaStar
                              key={star}
                              className="text-yellow-400 ml-1"
                            />
                          ) : (
                            <FaRegStar
                              key={star}
                              className="text-gray-500 ml-1"
                            />
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-700/50 rounded-lg p-4">
                    <h3 className="text-sm text-gray-400 mb-3">
                      Client Status
                    </h3>
                    <div className="flex items-center justify-between">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${
                          selectedClient.status === "active"
                            ? "bg-green-500/20 text-green-400"
                            : "bg-red-500/20 text-red-400"
                        }`}
                      >
                        {selectedClient.status}
                      </span>
                      <button
                        onClick={() => {
                          setIsViewModalOpen(false);
                          setIsEditModalOpen(true);
                        }}
                        className="text-blue-400 hover:text-blue-300 text-sm"
                      >
                        Change Status
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setIsViewModalOpen(false);
                    setIsEditModalOpen(true);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                  <FiEdit2 /> Edit Client
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Client Modal */}
      {isEditModalOpen && selectedClient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold">Edit Client</h2>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedClient.name}
                    onChange={(e) =>
                      setSelectedClient({
                        ...selectedClient,
                        name: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedClient.email}
                    onChange={(e) =>
                      setSelectedClient({
                        ...selectedClient,
                        email: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedClient.phone}
                    onChange={(e) =>
                      setSelectedClient({
                        ...selectedClient,
                        phone: e.target.value,
                      })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedClient.company}
                    onChange={(e) =>
                      setSelectedClient({
                        ...selectedClient,
                        company: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedClient.address}
                    onChange={(e) =>
                      setSelectedClient({
                        ...selectedClient,
                        address: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Loyalty Points
                  </label>
                  <input
                    type="number"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedClient.loyaltyPoints}
                    onChange={(e) =>
                      setSelectedClient({
                        ...selectedClient,
                        loyaltyPoints: e.target.value,
                        loyaltyTier: getLoyaltyTier(parseInt(e.target.value)),
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Status
                  </label>
                  <select
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={selectedClient.status}
                    onChange={(e) =>
                      setSelectedClient({
                        ...selectedClient,
                        status: e.target.value,
                      })
                    }
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Loyalty Tier
                  </label>
                  <div className="px-4 py-2 bg-gray-700 rounded-lg">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${getTierColor(
                        selectedClient.loyaltyTier
                      )}`}
                    >
                      {selectedClient.loyaltyTier}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm text-gray-400 mb-1">
                  Notes
                </label>
                <textarea
                  className="w-full bg-gray-700 rounded-lg px-4 py-2 h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={selectedClient.notes}
                  onChange={(e) =>
                    setSelectedClient({
                      ...selectedClient,
                      notes: e.target.value,
                    })
                  }
                />
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    handleEditClient();
                    setIsEditModalOpen(false);
                    setIsViewModalOpen(false);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Client Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold">Add New Client</h2>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newClient.name}
                    onChange={(e) =>
                      setNewClient({ ...newClient, name: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newClient.email}
                    onChange={(e) =>
                      setNewClient({ ...newClient, email: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newClient.phone}
                    onChange={(e) =>
                      setNewClient({ ...newClient, phone: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newClient.company}
                    onChange={(e) =>
                      setNewClient({ ...newClient, company: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newClient.address}
                    onChange={(e) =>
                      setNewClient({ ...newClient, address: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Loyalty Points
                  </label>
                  <input
                    type="number"
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newClient.loyaltyPoints}
                    onChange={(e) =>
                      setNewClient({
                        ...newClient,
                        loyaltyPoints: e.target.value,
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Status
                  </label>
                  <select
                    className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newClient.status}
                    onChange={(e) =>
                      setNewClient({ ...newClient, status: e.target.value })
                    }
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-1">
                    Initial Tier
                  </label>
                  <div className="px-4 py-2 bg-gray-700 rounded-lg">
                    <span
                      className={`px-2 py-1 text-xs rounded-full ${getTierColor(
                        getLoyaltyTier(parseInt(newClient.loyaltyPoints))
                      )}`}
                    >
                      {getLoyaltyTier(parseInt(newClient.loyaltyPoints))}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm text-gray-400 mb-1">
                  Notes
                </label>
                <textarea
                  className="w-full bg-gray-700 rounded-lg px-4 py-2 h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newClient.notes}
                  onChange={(e) =>
                    setNewClient({ ...newClient, notes: e.target.value })
                  }
                />
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddClient}
                  disabled={
                    !newClient.name || !newClient.email || !newClient.phone
                  }
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiPlus /> Add Client
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
