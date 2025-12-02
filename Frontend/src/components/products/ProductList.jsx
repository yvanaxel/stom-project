import React, { useState } from 'react';
import { useAuth } from '../../context/AuthProvider';
import { Edit2, Trash2, Eye, AlertTriangle } from 'react-feather';

const ProductList = ({ products, onEdit, isManagement = false }) => {
  const { deleteProduct } = useProduct();
  const { currentUser } = useAuth();
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  
  const handleDelete = async (id) => {
    try {
      await deleteProduct(id);
      setDeleteConfirmId(null);
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const showDeleteConfirm = (id) => {
    setDeleteConfirmId(id);
  };

  const cancelDelete = () => {
    setDeleteConfirmId(null);
  };

  const getStockStatusClass = (product) => {
    if (product.stockQuantity <= 0) return 'out-of-stock';
    if (product.stockQuantity <= product.minimumStockLevel) return 'low-stock';
    return 'in-stock';
  };

  return (
    <div className="product-list-container">
      {products.length === 0 ? (
        <div className="no-products">
          <p>No products found. Try adjusting your filters or add new products.</p>
        </div>
      ) : (
        <table className="product-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              {currentUser?.role === 'head_branch' && <th>Branch</th>}
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id}>
                <td>{product.sku}</td>
                <td>{product.name}</td>
                <td>
                  <span className={`category-badge ${product.category}`}>
                    {product.category}
                  </span>
                </td>
                <td>${product.price.toFixed(2)}</td>
                {currentUser?.role === 'head_branch' && <td>{product.branch}</td>}
                <td>{product.stockQuantity}</td>
                <td>
                  <span className={`status-badge ${getStockStatusClass(product)}`}>
                    {product.stockQuantity <= 0 
                      ? 'Out of Stock' 
                      : product.stockQuantity <= product.minimumStockLevel 
                        ? <><AlertTriangle size={14} /> Low Stock</>
                        : 'In Stock'
                    }
                  </span>
                </td>
                <td className="action-buttons">
                  {deleteConfirmId === product._id ? (
                    <div className="delete-confirm">
                      <span>Confirm?</span>
                      <button 
                        className="btn-yes" 
                        onClick={() => handleDelete(product._id)}
                      >
                        Yes
                      </button>
                      <button 
                        className="btn-no" 
                        onClick={cancelDelete}
                      >
                        No
                      </button>
                    </div>
                  ) : (
                    <>
                      <button 
                        className="action-btn view" 
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      {isManagement && (
                        <>
                          <button 
                            className="action-btn edit" 
                            onClick={() => onEdit(product)}
                            title="Edit Product"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            className="action-btn delete" 
                            onClick={() => showDeleteConfirm(product._id)}
                            title="Delete Product"
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ProductList;