import { createContext, useContext, useState } from 'react';
import axios from 'axios';
import { useAuth } from './AuthProvider';

const SellContext = createContext();

export const SellProvider = ({ children }) => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { authToken } = useAuth();

  // Axios instance with auth header
  const api = axios.create({
    baseURL: 'https://losma.onrender.com/api/sell',
    withCredentials: true,
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });

  // Fetch all sales
  const fetchSales = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/all');
      setSales(data);
      setError(null);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch sales');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Create a new sale
  const createSale = async (saleData) => {
    try {
      setLoading(true);
      const { data } = await api.post('/create', saleData);
      setSales(prev => [...prev, data]);
      setError(null);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create sale');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <SellContext.Provider
      value={{
        sales,
        loading,
        error,
        fetchSales,
        createSale,
      }}
    >
      {children}
    </SellContext.Provider>
  );
};

export const useSell = () => useContext(SellContext);
