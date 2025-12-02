import { createContext, useContext, useState } from 'react';
import axios from 'axios';
import { useAuth } from './AuthProvider';
import { useStock } from './StockContext';

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { authToken } = useAuth();

    const api = axios.create({
        baseURL: 'https://losma.onrender.com/api/products',
        withCredentials: true,
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    });
    
    const fetchProducts = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/all');
            setProducts(data);
            setError(null);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch products');
            throw err;
        } finally {
            setLoading(false);
        }
    };
    
    const getProductById = async (id) => {
        try {
            setLoading(true);
            const { data } = await api.get(`/all/${id}`);
            setError(null);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch product');
            throw err;
        } finally {
            setLoading(false);
        }
    };
    
    const createProduct = async (productData) => {
        try {
            setLoading(true);
            if (!productData.totalPrice && productData.unitPrice && productData.stock) {
                productData.totalPrice = parseFloat(productData.unitPrice) * parseInt(productData.stock);
            }
            const { data } = await api.post('/create', productData);
            setProducts(prev => [...prev, data]);
            setError(null);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create product');
            throw err;
        } finally {
            setLoading(false);
        }
    };
    
    const updateProduct = async (id, productData) => {
        try {
            setLoading(true);
            // Recalculate totalPrice if unitPrice or stock changes
            if (productData.unitPrice || productData.stock) {
                const currentProduct = products.find(p => p._id === id);
                const unitPrice = productData.unitPrice || currentProduct.unitPrice;
                const stock = productData.stock || currentProduct.stock;
                productData.totalPrice = parseFloat(unitPrice) * parseInt(stock);
            }

            const { data } = await api.put(`/update/${id}`, productData);

            setProducts(prev => prev.map(p => p._id === id ? data : p));
            setError(null);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update product');
            throw err;
        } finally {
            setLoading(false);
        }
    };
    
    const deleteProduct = async (id) => {
        try {
            setLoading(true);
            await api.delete(`/delete/${id}`);
            setProducts(prev => prev.filter(p => p._id !== id));
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete product');
            throw err;
        } finally {
            setLoading(false);
        }
    };
    
    const searchProducts = async (query) => {
        try {
            setLoading(true);
            const { data } = await api.get('/search', { params: query });
            setError(null);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to search products');
            throw err;
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <ProductContext.Provider value={{
            products,
            loading,
            error,
            fetchProducts,
            getProductById,
            createProduct,
            updateProduct,
            deleteProduct,
            searchProducts
        }}>
            {children}
        </ProductContext.Provider>
    );
};

export const useProduct = () => useContext(ProductContext);