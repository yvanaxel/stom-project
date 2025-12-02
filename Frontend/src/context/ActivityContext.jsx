import { createContext, useContext, useState } from 'react';
import axios from 'axios';
import { useAuth } from './AuthProvider';

const ActivityContext = createContext();

export const ActivityProvider = ({ children }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { authToken } = useAuth();

  const api = axios.create({
    baseURL: 'https://losma.onrender.com/api/activities',
    withCredentials: true,
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });

  // Fetch all activities
  const fetchActivities = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/all');
      setActivities(data);
      setError(null);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch activities');
      throw err;
    } finally {
      setLoading(false);
    }
  };
  const deleteActivity = async (id) => {
  return api.delete(`/delete/${id}`);
};


  return (
    <ActivityContext.Provider
      value={{
        activities,
        loading,
        error,
        fetchActivities,
        deleteActivity
      }}
    >
      {children}
    </ActivityContext.Provider>
  );
};

export const useActivity = () => useContext(ActivityContext);
