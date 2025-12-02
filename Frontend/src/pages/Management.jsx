import React, { useState, useEffect } from 'react';
import ProductForm from '../components/products/ProductForm';
import ProductList from '../components/products/ProductList';
import { useAuth } from '../context/AuthProvider';
import { PlusCircle, Filter } from 'react-feather';

const Management = () => {
  const { products, fetchProducts, loading } = useProduct();
  const { currentUser } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [filterOptions, setFilterOptions] = useState({
    category: '',
    branch: currentUser?.role === 'head_branch' ? '' : currentUser?.branch,
    stockStatus: ''
  });

  useEffect(() => {
    fetchProducts(filterOptions);
  }, [filterOptions]);

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowAddForm(true);
  };

  const handleFormClose = () => {
    setShowAddForm(false);
    setEditingProduct(null);
  };
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilterOptions({
      ...filterOptions,
      [name]: value
    });
  };

  return (
    <div className="management-page">
      <header className="page-header">
        <h1>Product Management</h1>
        <div className="header-actions">
          <button 
            className="btn btn-primary" 
            onClick={() => setShowAddForm(true)}
          >
            <PlusCircle size={18} />
            <span>Add New Product</span>
          </button>
        </div>
      </header>

      <div className="filter-section">
        <div className="filter-header">
          <Filter size={18} />
          <h3>Filter Products</h3>
        </div>
        <div className="filter-controls">
          <div className="filter-group">
            <label htmlFor="category">Category</label>
            <select 
              id="category" 
              name="category" 
              value={filterOptions.category}
              onChange={handleFilterChange}
            >
              <option value="">All Categories</option>
              <option value="electronics">Electronics</option>
              <option value="clothing">Clothing</option>
              <option value="food">Food</option>
              <option value="furniture">Furniture</option>
            </select>
          </div>
          
          {currentUser?.role === 'head_branch' && (
            <div className="filter-group">
              <label htmlFor="branch">Branch</label>
              <select 
                id="branch" 
                name="branch" 
                value={filterOptions.branch}
                onChange={handleFilterChange}
              >
                <option value="">All Branches</option>
                <option value="head">Head Office</option>
                <option value="branch1">Branch 1</option>
                <option value="branch2">Branch 2</option>
                <option value="branch3">Branch 3</option>
                <option value="branch4">Branch 4</option>
              </select>
            </div>
          )}
          
          <div className="filter-group">
            <label htmlFor="stockStatus">Stock Status</label>
            <select 
              id="stockStatus" 
              name="stockStatus" 
              value={filterOptions.stockStatus}
              onChange={handleFilterChange}
            >
              <option value="">All Status</option>
              <option value="in_stock">In Stock</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : (
        <ProductList 
          products={products} 
          onEdit={handleEdit} 
          isManagement={true}
        />
      )}

      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <ProductForm 
              onClose={handleFormClose} 
              editProduct={editingProduct} 
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Management;