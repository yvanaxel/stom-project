import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthProvider';
import { X } from 'react-feather';

const ProductForm = ({ onClose, editProduct }) => {
  const { addProduct, updateProduct } = useProduct();
  const { branches } = useBranch();
  const { currentUser } = useAuth();
  const isHeadBranch = currentUser?.role === 'head_branch';
  
  const initialState = {
    name: '',
    description: '',
    category: '',
    price: '',
    cost: '',
    sku: '',
    barcode: '',
    imageUrl: '',
    branch: currentUser?.branch || '',
    stockQuantity: '',
    minimumStockLevel: '',
    supplier: '',
    location: ''
  };

  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editProduct) {
      setFormData({
        ...editProduct,
        price: editProduct.price?.toString() || '',
        cost: editProduct.cost?.toString() || '',
        stockQuantity: editProduct.stockQuantity?.toString() || '',
        minimumStockLevel: editProduct.minimumStockLevel?.toString() || ''
      });
    }
  }, [editProduct]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // Convert string values to numbers where needed
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        cost: parseFloat(formData.cost),
        stockQuantity: parseInt(formData.stockQuantity),
        minimumStockLevel: parseInt(formData.minimumStockLevel)
      };
      
      if (editProduct) {
        await updateProduct(editProduct._id, productData);
      } else {
        await addProduct(productData);
      }
      
      onClose();
    } catch (error) {
      setError(error.message || 'An error occurred while saving the product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="product-form">
      <div className="form-header">
        <h2>{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
        <button className="close-btn" onClick={onClose}>
          <X size={24} />
        </button>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="name">Product Name*</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="sku">SKU*</label>
            <input
              type="text"
              id="sku"
              name="sku"
              value={formData.sku}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
          />
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">Category*</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              <option value="electronics">Electronics</option>
              <option value="clothing">Clothing</option>
              <option value="food">Food</option>
              <option value="furniture">Furniture</option>
              <option value="other">Other</option>
            </select>
          </div>
          
          {isHeadBranch && (
            <div className="form-group">
              <label htmlFor="branch">Branch*</label>
              <select
                id="branch"
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                required
              >
                <option value="">Select Branch</option>
                <option value="head">Head Office</option>
                <option value="branch1">Branch 1</option>
                <option value="branch2">Branch 2</option>
                <option value="branch3">Branch 3</option>
                <option value="branch4">Branch 4</option>
              </select>
            </div>
          )}
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="price">Selling Price*</label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleChange}
              step="0.01"
              min="0"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="cost">Cost Price*</label>
            <input
              type="number"
              id="cost"
              name="cost"
              value={formData.cost}
              onChange={handleChange}
              step="0.01"
              min="0"
              required
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="stockQuantity">Stock Quantity*</label>
            <input
              type="number"
              id="stockQuantity"
              name="stockQuantity"
              value={formData.stockQuantity}
              onChange={handleChange}
              min="0"
              required
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="minimumStockLevel">Minimum Stock Level*</label>
            <input
              type="number"
              id="minimumStockLevel"
              name="minimumStockLevel"
              value={formData.minimumStockLevel}
              onChange={handleChange}
              min="0"
              required
            />
          </div>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="supplier">Supplier</label>
            <input
              type="text"
              id="supplier"
              name="supplier"
              value={formData.supplier}
              onChange={handleChange}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="location">Storage Location</label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
            />
          </div>
        </div>
        
        <div className="form-buttons">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Saving...' : editProduct ? 'Update Product' : 'Add Product'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;