import React, { useState, useEffect } from "react";
import {
  FiSearch,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiChevronDown,
  FiX,
  FiShoppingCart,
  FiRefreshCcw,
  FiInfo,
} from "react-icons/fi";
import { FaImage, FaRegSave } from "react-icons/fa";
import { useAuth } from "../context/AuthProvider";
import { useProduct } from "../context/ProductContext";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Products = () => {
  const { currentUser } = useAuth();
  const {
    products,
    loading,
    error,
    fetchProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    sellProduct,
    searchProducts,
  } = useProduct();

  const [filters, setFilters] = useState({
    search: "",
    category: "",
  });

  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });

  const [saleForm, setSaleForm] = useState({
    productId: "",
    quantity: 1,
    salePrice: 0,
  });

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newProduct, setNewProduct] = useState({
    productName: "",
    description: "",
    category: "",
    sku: "",
    productImage: null,
  });

  // Extract unique categories
  const categories = [...new Set(products.map((p) => p.category))].sort();

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Apply filters and sorting
  const filteredProducts = React.useMemo(() => {
    let result = [...products];

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      result = result.filter(
        (product) =>
          product.productName.toLowerCase().includes(searchTerm) ||
          product.description?.toLowerCase().includes(searchTerm) ||
          product.sku.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.category) {
      result = result.filter(
        (product) => product.category === filters.category
      );
    }

    if (sortConfig.key) {
      result.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "asc" ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "asc" ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [products, filters, sortConfig]);

  const requestSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const handleViewProduct = (product) => {
    setSelectedProduct(product);
    setSaleForm({
      productId: product._id,
      quantity: 1,
      salePrice: product.salePrice,
    });
    setIsViewModalOpen(true);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct({ ...product });
    setIsEditModalOpen(true);
    setIsViewModalOpen(false);
  };

  const handleSellProduct = async () => {
    try {
      await sellProduct({
        productId: selectedProduct._id,
        quantity: saleForm.quantity,
        salePrice: saleForm.salePrice,
      });

      toast.success(
        `Sold ${saleForm.quantity} units of ${selectedProduct.productName}`
      );

      // Refresh products list
      await fetchProducts();

      // Update the selected product with new stock
      const updatedProduct = await fetchProduct(selectedProduct._id);
      setSelectedProduct(updatedProduct);

      // Reset form
      setSaleForm({
        productId: selectedProduct._id,
        quantity: 1,
        salePrice: selectedProduct.salePrice,
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to complete sale");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteProduct(id);
        toast.success("Product deleted successfully");
        setIsViewModalOpen(false);
        fetchProducts();
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to delete product"
        );
      }
    }
  };

  const handleImageUpload = (e, isNewProduct = false) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isNewProduct) {
          setNewProduct((prev) => ({ ...prev, productImage: reader.result }));
        } else {
          setSelectedProduct((prev) => ({
            ...prev,
            productImage: reader.result,
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveEdit = async () => {
    setIsSubmitting(true);
    try {
      const productToUpdate = {
        ...selectedProduct,
        unitPrice: parseFloat(selectedProduct.unitPrice),
        salePrice: parseFloat(selectedProduct.salePrice),
      };

      await updateProduct(selectedProduct._id, productToUpdate);
      toast.success("Product updated successfully");
      setIsEditModalOpen(false);
      fetchProducts();
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Failed to update product");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddProduct = async () => {
    setIsSubmitting(true);
    try {
      const productToAdd = {
        ...newProduct,
        unitPrice: parseFloat(newProduct.unitPrice),
        salePrice: parseFloat(newProduct.salePrice),
      };

      await createProduct(productToAdd);
      toast.success("Product added successfully");

      // Reset form
      setNewProduct({
        productName: "",
        description: "",
        category: "",
        unitPrice: "",
        salePrice: "",
        sku: "",
        productImage: null,
      });

      setIsAddModalOpen(false);
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add product");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProductRefresh = () => {
    fetchProducts();
    toast.success("Products refreshed successfully");
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-RW", {
      style: "currency",
      currency: "RWF",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6 p-4">
      <ToastContainer position="top-right" autoClose={5000} />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Products Management</h1>
          <p className="text-gray-400">Manage your product catalog</p>
        </div>
        <div className="flex space-x-4">
          <button
            onClick={handleProductRefresh}
            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <FiRefreshCcw /> Refresh
          </button>
          <button
            onClick={async () => {
              setIsSubmitting(true);
              try {
                // Your async logic (e.g., submitting form or opening modal)
                setIsAddModalOpen(true);
              } finally {
                setIsSubmitting(false);
              }
            }}
            disabled={isSubmitting}
            className={`bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-opacity ${
              isSubmitting ? "opacity-70 cursor-not-allowed" : ""
            }`}
          >
            {isSubmitting ? (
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
            {isSubmitting ? "Processing..." : "Add Product"}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-800 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <FiSearch className="absolute right-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              className="w-full bg-gray-700 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
            />
          </div>

          {/* Category filter */}
          <div className="relative">
            <select
              className="w-full bg-gray-700 rounded-lg px-4 py-2 pr-8 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.category}
              onChange={(e) =>
                setFilters({ ...filters, category: e.target.value })
              }
            >
              <option value="">All Categories</option>
              {categories.map((category, index) => (
                <option key={index} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <FiChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
          </div>
          {/* Category filter */}
          <div className="relative">
            <select
              className="w-full bg-gray-700 rounded-lg px-4 py-2 pr-8 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={filters.category}
              onChange={(e) =>
                setFilters({ ...filters, category: e.target.value })
              }
            >
              <option value="">All Categories</option>
              {categories.map((category, index) => (
                <option key={index} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <FiChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-gray-800 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Image
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer"
                  onClick={() => requestSort("productName")}
                >
                  Name{" "}
                  {sortConfig.key === "productName" &&
                    (sortConfig.direction === "asc" ? "↑" : "↓")}
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer"
                  onClick={() => requestSort("category")}
                >
                  Category{" "}
                  {sortConfig.key === "category" &&
                    (sortConfig.direction === "asc" ? "↑" : "↓")}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  In Stock Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Unit Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Sale Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th
                  className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider cursor-pointer"
                  onClick={() => requestSort("createdAt")}
                >
                  Date Added{" "}
                  {sortConfig.key === "createdAt" &&
                    (sortConfig.direction === "asc" ? "↑" : "↓")}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <tr key={product._id} className="hover:bg-gray-900/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {product.productImage ? (
                        <img
                          src={product.productImage}
                          alt={product.productName}
                          className="w-10 h-10 rounded-full object-cover"
                          onClick={() => handleViewProduct(product)}
                        />
                      ) : (
                        <div
                          className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center"
                          onClick={() => handleViewProduct(product)}
                        >
                          <FaImage className="text-gray-400" />
                        </div>
                      )}
                    </td>
                    <td
                      className="px-6 py-4 whitespace-nowrap cursor-pointer"
                      onClick={() => handleViewProduct(product)}
                    >
                      {product.productName}
                    </td>
                    <td
                      className="px-6 py-4 whitespace-nowrap cursor-pointer"
                      onClick={() => handleViewProduct(product)}
                    >
                      <span className="px-2 py-1 text-xs rounded-full bg-blue-500/20 text-blue-400">
                        {product.category}
                      </span>
                    </td>
                    <td
                      className="px-6 py-4 whitespace-nowrap cursor-pointer"
                      onClick={() => handleViewProduct(product)}
                    >
                      {product.stockins?.[0]?.currentStock ?? "0"}
                    </td>
                    <td
                      className="px-6 py-4 whitespace-nowrap cursor-pointer"
                      onClick={() => handleViewProduct(product)}
                    >
                      {formatCurrency(product.stockins?.[0]?.costPrice || 0)}
                    </td>
                    <td
                      className="px-6 py-4 whitespace-nowrap cursor-pointer"
                      onClick={() => handleViewProduct(product)}
                    >
                      <span className="text-green-400">
                        {formatCurrency(product.stockins?.[0]?.salePrice || 0)}
                      </span>
                    </td>
                    <td className={`text-sm px-2 whitespace-nowrap`}>
                      <span
                        className={`px-4 py-1 rounded-xs ${
                          product.stockins?.[0]?.status === "Enough"
                            ? "bg-green-500/20 text-green-500"
                            : ""
                        }`}
                      >
                        {product.stockins?.[0]?.status
                          ? product.stockins?.[0]?.status
                          : "None"}
                      </span>
                    </td>
                    <td
                      className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 cursor-pointer"
                      onClick={() => handleViewProduct(product)}
                    >
                      {formatDate(product.createdAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => handleEditProduct(product)}
                          className="text-blue-400 hover:text-blue-300 p-1 rounded-full hover:bg-blue-500/10"
                          title="Edit"
                        >
                          <FiEdit2 />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product._id)}
                          className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-500/10"
                          title="Delete"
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
                    colSpan="8"
                    className="px-6 py-4 text-center text-gray-400"
                  >
                    No products found matching your criteria
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold">Add New Product</h2>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="mb-4">
                    <label className="block text-sm text-gray-400 mb-1">
                      Product Image (Optional)
                    </label>
                    {newProduct.productImage ? (
                      <img
                        src={newProduct.productImage}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-lg mb-2"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-700 rounded-lg flex items-center justify-center mb-2">
                        <FaImage className="text-4xl text-gray-500" />
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, true)}
                      className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newProduct.productName}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          productName: e.target.value,
                        })
                      }
                      placeholder="Enter product name"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      SKU *
                    </label>
                    <input
                      type="text"
                      className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={newProduct.sku}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, sku: e.target.value })
                      }
                      placeholder="Enter SKU (Stock Keeping Unit)"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Category *
                    </label>
                    <div className="relative w-full">
                      <input
                        list="category-list"
                        className="w-full bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Select or type a category"
                        value={newProduct.category}
                        onChange={(e) =>
                          setNewProduct({
                            ...newProduct,
                            category: e.target.value,
                          })
                        }
                        required
                      />
                      <datalist id="category-list">
                        {categories.map((category, index) => (
                          <option key={index} value={category} />
                        ))}
                      </datalist>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm text-gray-400 mb-1">
                  Description
                </label>
                <textarea
                  className="w-full bg-gray-700 rounded-lg px-4 py-2 h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={newProduct.description}
                  onChange={(e) =>
                    setNewProduct({
                      ...newProduct,
                      description: e.target.value,
                    })
                  }
                  placeholder="Enter product description (features, specifications, etc.)"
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
                  onClick={handleAddProduct}
                  disabled={
                    !newProduct.productName ||
                    !newProduct.category ||
                    !newProduct.sku
                  }
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiPlus /> Add Product
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {isEditModalOpen && selectedProduct && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold">Edit Product</h2>
                <button
                  onClick={() => setIsEditModalOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="mb-4">
                    <label className="block text-sm text-gray-400 mb-1">
                      Product Image
                    </label>
                    {selectedProduct.productImage ? (
                      <img
                        src={selectedProduct.productImage}
                        alt={selectedProduct.productName}
                        className="w-full h-48 object-cover rounded-lg mb-2"
                      />
                    ) : (
                      <div className="w-full h-48 bg-gray-700 rounded-lg flex items-center justify-center mb-2">
                        <FaImage className="text-4xl text-gray-500" />
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e)}
                      className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={selectedProduct.productName}
                      onChange={(e) =>
                        setSelectedProduct({
                          ...selectedProduct,
                          productName: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      SKU *
                    </label>
                    <input
                      type="text"
                      className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={selectedProduct.sku}
                      onChange={(e) =>
                        setSelectedProduct({
                          ...selectedProduct,
                          sku: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-gray-400 mb-1">
                      Category *
                    </label>
                    <select
                      className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={selectedProduct.category}
                      onChange={(e) =>
                        setSelectedProduct({
                          ...selectedProduct,
                          category: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Select a category</option>
                      {categories.map((category, index) => (
                        <option key={index} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm text-gray-400 mb-1">
                  Description
                </label>
                <textarea
                  className="w-full bg-gray-700 rounded-lg px-4 py-2 h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={selectedProduct.description}
                  onChange={(e) =>
                    setSelectedProduct({
                      ...selectedProduct,
                      description: e.target.value,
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
                  onClick={handleSaveEdit}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                  <FaRegSave /> Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Product Modal */}
      {isViewModalOpen && selectedProduct && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold">
                  {selectedProduct.productName}
                </h2>
                <button
                  onClick={() => setIsViewModalOpen(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <FiX size={24} />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Product Details */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">Product Details</h3>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleEditProduct(selectedProduct)}
                        className="text-blue-400 hover:text-blue-300 p-1 rounded-full hover:bg-blue-500/10"
                        title="Edit"
                      >
                        <FiEdit2 size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(selectedProduct._id)}
                        className="text-red-400 hover:text-red-300 p-1 rounded-full hover:bg-red-500/10"
                        title="Delete"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {selectedProduct.productImage ? (
                    <img
                      src={selectedProduct.productImage}
                      alt={selectedProduct.productName}
                      className="w-full h-48 object-contain rounded-lg bg-gray-700"
                    />
                  ) : (
                    <div className="w-full h-48 bg-gray-700 rounded-lg flex items-center justify-center">
                      <FaImage className="text-4xl text-gray-500" />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm text-gray-400">SKU</h3>
                      <p className="font-medium">{selectedProduct.sku}</p>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-400">Category</h3>
                      <p className="font-medium">{selectedProduct.category}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm text-gray-400">Description</h3>
                    <p className="text-gray-300">
                      {selectedProduct.description ||
                        "No description available"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm text-gray-400">Unit Price</h3>
                      <p className="font-medium">
                        {formatCurrency(
                          selectedProduct.stockins?.[0]?.unitPrice
                        )}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm text-gray-400">Sale Price</h3>
                      <p className="font-medium text-green-400">
                        {formatCurrency(
                          selectedProduct.stockins?.[0]?.salePrice
                        )}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm text-gray-400">Current Stock</h3>
                    <p
                      className={`text-xl font-bold ${
                        selectedProduct.stock <= 0
                          ? "text-red-500"
                          : selectedProduct.stock < 5
                          ? "text-yellow-500"
                          : "text-green-500"
                      }`}
                    >
                      {selectedProduct.stock} units
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm text-gray-400">Date Added</h3>
                    <p className="text-gray-300">
                      {formatDate(selectedProduct.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Sales Form */}
                <div>
                  <h2 className="text-lg font-semibold mb-4">Sell Product</h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Product Name
                      </label>
                      <input
                        type="text"
                        className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={selectedProduct.productName}
                        readOnly
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          Available Stock
                        </label>
                        <input
                          type="text"
                          className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={selectedProduct.currentStock}
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1">
                          Sale Price (RWF)
                        </label>
                        <input
                          type="number"
                          className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={saleForm.salePrice}
                          onChange={(e) =>
                            setSaleForm({
                              ...saleForm,
                              salePrice: parseFloat(e.target.value) || 0,
                            })
                          }
                          min="0"
                          step="100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm text-gray-400 mb-1">
                        Quantity to Sell *
                      </label>
                      <input
                        type="number"
                        className="w-full bg-gray-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={saleForm.quantity}
                        onChange={(e) =>
                          setSaleForm({
                            ...saleForm,
                            quantity: Math.max(
                              1,
                              Math.min(
                                selectedProduct.stock,
                                parseInt(e.target.value) || 1
                              )
                            ),
                          })
                        }
                        min="1"
                        max={selectedProduct.stock}
                      />
                    </div>

                    <div className="pt-4 border-t border-gray-700">
                      <h3 className="text-sm text-gray-400">Total Amount</h3>
                      <p className="text-2xl font-bold text-green-400">
                        {formatCurrency(saleForm.salePrice * saleForm.quantity)}
                      </p>
                    </div>

                    <div className="pt-4">
                      <button
                        onClick={handleSellProduct}
                        disabled={selectedProduct.stock <= 0}
                        className={`w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2 ${
                          selectedProduct.stock <= 0
                            ? "bg-gray-600 cursor-not-allowed"
                            : "bg-green-600 hover:bg-green-700"
                        } text-white font-medium`}
                      >
                        <FiShoppingCart size={18} /> Complete Sale
                      </button>
                    </div>

                    {selectedProduct.stock <= 0 && (
                      <div className="text-red-400 text-sm flex items-center gap-2">
                        <FiInfo /> This product is out of stock
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
