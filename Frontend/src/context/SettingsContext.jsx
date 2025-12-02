import { createContext, useContext, useState } from "react";
import axios from "axios";
import { useAuth } from "./AuthProvider";
import { toast } from "react-toastify";

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState({
    workingHours: {
      start: "",
      end: "",
      days: [],
    },
    system: {
      currency: "RWF",
      autoBackup: false,
      backupFrequency: "daily",
      theme: "dark",
      inventoryThreshold: 10,
    },
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { authToken } = useAuth();

  const api = axios.create({
    baseURL: "https://losma.onrender.com/api/settings",
    withCredentials: true,
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/all");
      setSettings(data);
      setError(null);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch settings");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (updates) => {
    try {
      setLoading(true);
      const { data } = await api.put("/", updates); // PUT /api/settings/
      setSettings(data);
      toast.success("Settings updated successfully")
      setError(null);
      return data;
    } catch (err) {
        toast.error("Unexpected error while trying to set your updates")
      setError(err.response?.data?.message || "Failed to update settings");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetSettings = () => {
    setSettings(null);
    toast.success("Settings resetted ")
    setError(null);
    setLoading(false);
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        loading,
        error,
        fetchSettings,
        updateSettings,
        resetSettings,
        setSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
