import { createContext, useContext, useState } from 'react';
import axios from 'axios';
import { useAuth } from './AuthProvider';

const ClientContext = createContext();

export const ClientProvider = ({ children }) => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const { authToken } = useAuth();

  // Axios instance with auth header
  const api = axios.create({
    baseURL: 'https://losma.onrender.com/api/clients',
    withCredentials: true,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  });

  // Get all clients
  const fetchClients = async (params = {}) => {
    try {
      setLoading(true);
      const { data } = await api.get('/all', { params });
      setClients(data);
      setError(null);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch clients');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Get client stats
  const fetchClientStats = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/stats');
      setStats(data);
      setError(null);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch client stats');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Get single client
  const getClientById = async (id) => {
    try {
      setLoading(true);
      const { data } = await api.get(`/${id}`);
      setError(null);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch client');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Create client
  const createClient = async (clientData) => {
    try {
      setLoading(true);
      const { data } = await api.post('/create', clientData);
      setClients(prev => [...prev, data]);
      setError(null);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create client');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Update client
  const updateClient = async (id, clientData) => {
    try {
      setLoading(true);
      const { data } = await api.put(`/update/${id}`, clientData);
      setClients(prev => prev.map(c => c._id === id ? data : c));
      setError(null);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update client');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Delete client
  const deleteClient = async (id) => {
    try {
      setLoading(true);
      await api.delete(`/delete/${id}`);
      setClients(prev => prev.filter(c => c._id !== id));
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete client');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <ClientContext.Provider
      value={{
        clients,
        stats,
        loading,
        error,
        fetchClients,
        fetchClientStats,
        getClientById,
        createClient,
        updateClient,
        deleteClient
      }}
    >
      {children}
    </ClientContext.Provider>
  );
};

export const useClient = () => useContext(ClientContext);