import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthProvider";
import { motion } from "framer-motion";
import {
  FiPlus,
  FiCheck,
  FiHome,
  FiMapPin,
  FiPhone,
  FiBriefcase,
} from "react-icons/fi";

export default function StockRegister() {
  const [formData, setFormData] = useState({
    businessName: "",
    stockType: "",
    address: "",
    phone: "",
    hasBranches: false,
  });
  const [branches, setBranches] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [gradientPos, setGradientPos] = useState({ x: 50, y: 50 });

  const navigate = useNavigate();
  const { currentUser, loading, fetchCurrentUser } = useAuth();

  useEffect(() => {
    if (!loading && !currentUser) {
      navigate("/login");
    }
  }, [loading, currentUser]);

  // Animate gradient background
  useEffect(() => {
    const interval = setInterval(() => {
      setGradientPos({
        x: Math.floor(Math.random() * 100),
        y: Math.floor(Math.random() * 100),
      });
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleAddBranch = () => {
    setBranches([...branches, { name: "", location: "" }]);
  };

  const handleBranchChange = (index, field, value) => {
    const updatedBranches = branches.map((branch, i) =>
      i === index ? { ...branch, [field]: value } : branch
    );
    setBranches(updatedBranches);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const businessData = {
        businessName: formData.businessName,
        stockType: formData.stockType,
        address: formData.address,
        phone: formData.phone,
        hasBranches: formData.hasBranches,
        branches: formData.hasBranches ? branches : [],
      };

      await axios.post(
        "https://losma.onrender.com/api/business/register",
        businessData,
        { withCredentials: true }
      );

      const { hasBusinesses } = await fetchCurrentUser();
      navigate(hasBusinesses ? "/home" : "/stockregister");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to register business");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center overflow-hidden relative">
      {/* Animated gradient background */}
      <div
        className="absolute inset-0 transition-all duration-10000 ease-in-out"
        style={{
          background: `radial-gradient(at ${gradientPos.x}% ${gradientPos.y}%, rgba(99, 102, 241, 0.1) 0%, rgba(17, 24, 39, 1) 70%)`,
        }}
      ></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-2xl px-4 py-8"
      >
        <div className="bg-gray-800/70 backdrop-blur-lg rounded-2xl shadow-xl overflow-hidden border border-gray-700/50">
          {/* Form header */}
          <div className="p-8 border-b border-gray-700/50">
            <motion.h1 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-bold text-white text-center mb-2"
            >
              Register Your Business
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-gray-400 text-center"
            >
              Join our platform and streamline your inventory management
            </motion.p>
          </div>

          {/* Form content */}
          <div className="p-8">
            {error && (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm"
              >
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="space-y-5"
              >
                {/* Business Name */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiBriefcase className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    name="businessName"
                    value={formData.businessName}
                    onChange={handleInputChange}
                    placeholder="Business Name"
                    className="w-full pl-10 pr-4 py-3 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    required
                  />
                </div>

                {/* Stock Type */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiBriefcase className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    name="stockType"
                    value={formData.stockType}
                    onChange={handleInputChange}
                    placeholder="Type of Stock (e.g., Grocery, Electronics)"
                    className="w-full pl-10 pr-4 py-3 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    required
                  />
                </div>

                {/* Address */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiMapPin className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Business Address"
                    className="w-full pl-10 pr-4 py-3 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    required
                  />
                </div>

                {/* Phone */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiPhone className="h-5 w-5 text-gray-500" />
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Phone Number"
                    className="w-full pl-10 pr-4 py-3 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    required
                  />
                </div>

                {/* Branches Toggle */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="flex items-center"
                >
                  <label className="inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="hasBranches"
                      checked={formData.hasBranches}
                      onChange={handleInputChange}
                      className="sr-only peer"
                    />
                    <div className="relative w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    <span className="ms-3 text-sm font-medium text-gray-300">
                      Multiple branches?
                    </span>
                  </label>
                </motion.div>

                {/* Branches Section */}
                {formData.hasBranches && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4 pt-2"
                  >
                    <h3 className="text-lg font-medium text-gray-300">
                      Branches Information
                    </h3>

                    {branches.map((branch, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="grid grid-cols-2 gap-4"
                      >
                        <div className="relative">
                          <input
                            type="text"
                            placeholder="Branch Name"
                            value={branch.name}
                            onChange={(e) =>
                              handleBranchChange(index, "name", e.target.value)
                            }
                            className="w-full pl-4 pr-4 py-3 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            required
                          />
                        </div>
                        <div className="relative">
                          <input
                            type="text"
                            placeholder="Branch Location"
                            value={branch.location}
                            onChange={(e) =>
                              handleBranchChange(index, "location", e.target.value)
                            }
                            className="w-full pl-4 pr-4 py-3 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                            required
                          />
                        </div>
                      </motion.div>
                    ))}

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      type="button"
                      onClick={handleAddBranch}
                      className="flex items-center justify-center w-full py-2 px-4 border border-dashed border-gray-600 rounded-lg text-gray-400 hover:text-white hover:border-gray-500 transition-all"
                    >
                      <FiPlus className="mr-2" />
                      Add Branch
                    </motion.button>
                  </motion.div>
                )}
              </motion.div>

              {/* Submit Button */}
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                type="submit"
                disabled={isLoading}
                className={`w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-all flex items-center justify-center ${
                  isLoading ? "opacity-75 cursor-not-allowed" : ""
                }`}
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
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
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Registering...
                  </>
                ) : (
                  <>
                    <FiCheck className="mr-2" />
                    Register Business
                  </>
                )}
              </motion.button>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}