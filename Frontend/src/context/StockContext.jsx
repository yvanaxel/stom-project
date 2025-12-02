import { createContext, useContext, useState } from 'react';
import axios from 'axios';
import { useAuth } from './AuthProvider';
import { useProduct } from './ProductContext'; 

const StockContext = createContext();

export const StockProvider = ({ children }) => {
    const [stocks, setStocks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { authToken } = useAuth();
    const { products } = useProduct();
    
    const api = axios.create({
        baseURL: 'https://losma.onrender.com/api/stock',
        withCredentials: true,
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    });
    
    const fetchStocks = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/all');
            setStocks(data);
            setError(null);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch stocks');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const getStockById = async (id) => {
        try {
            setLoading(true);
            const { data } = await api.get(`/all/${id}`);
            setError(null);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch stock');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const createStock = async (stockData) => {
        try {
            setLoading(true);
            // Check if product exists
            if (!stockData.product) {
                throw new Error('Product reference is required');
            }

            const { data } = await api.post('/create', stockData);
            setStocks(prev => [...prev, data]);
            setError(null);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create stock');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateStock = async (id, stockData) => {
        try {
            setLoading(true);
            const { data } = await api.put(`/update/${id}`, stockData);
            setStocks(prev => prev.map(s => s._id === id ? data : s));
            setError(null);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update stock');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const deleteStock = async (id) => {
        try {
            setLoading(true);
            await api.delete(`/delete/${id}`);
            setStocks(prev => prev.filter(s => s._id !== id));
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete stock');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const searchStocks = async (query) => {
        try {
            setLoading(true);
            const { data } = await api.get('/search', { params: query });
            setError(null);
            return data;
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to search stocks');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    // Get products that don't have stock entries yet
    const getProductsWithoutStock = () => {
        return products.filter(product => 
            !stocks.some(stock => stock.product === product._id)
        );
    };

    return (
        <StockContext.Provider value={{
            stocks,
            loading,
            error,
            fetchStocks,
            getStockById,
            createStock,
            updateStock,
            deleteStock,
            searchStocks,
            getProductsWithoutStock
        }}>
            {children}
        </StockContext.Provider>
    );
};

export const useStock = () => useContext(StockContext);