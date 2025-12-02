import { createContext, useContext, useState, useEffect, useRef } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useAuth } from "./AuthProvider";
import { useSettings } from "./SettingsContext";

const DailyWorkContext = createContext();

export const DailyWorkProvider = ({ children }) => {
  const [workDay, setWorkDay] = useState(null);
  const [loading, setLoading] = useState(false);
  const { authToken } = useAuth();
  const { settings } = useSettings();

  const api = axios.create({
    baseURL: "https://losma.onrender.com/api/workdays",
    withCredentials: true,
    headers: {
      Authorization: `Bearer ${authToken}`,
    },
  });

  const fetchActiveWorkDay = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/active");
      setWorkDay(data);
    } catch (err) {
      console.error("Failed to fetch active workday", err);
    } finally {
      setLoading(false);
    }
  };

  const startWorkDay = async ({ notes, openingCash }) => {
    try {
      const { data } = await api.post("/start", {
        openingCash,
        notes,
      });
      setWorkDay(data);
      toast.success("Workday started");
    } catch (err) {
      toast.error("Failed to start workday");
      console.error(err);
    }
  };

  const endWorkDay = async ({ notes = "", closingCash = 0 } = {}) => {
    if (!workDay?._id) return;
    try {
      await api.post(`/${workDay._id}/end`, {
        closingCash,
        notes,
      });
      setWorkDay(null);
      toast.success("Workday ended");
    } catch (err) {
      toast.error("Failed to end workday");
      console.error(err);
    }
  };

  const canStartWorkDay = () => {
    return !workDay && isWorkingDay();
  };

  const canEndWorkDay = () => {
    if (!workDay || !settings?.workingHours?.end) return false;

    const now = new Date();
    const [hour, minute] = settings.workingHours.end.split(":").map(Number);
    const thresholdTime = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hour,
      minute - 10
    );
    return now >= thresholdTime;
  };

  const isWorkingDay = () => {
    const today = new Date();
    const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return settings?.workingHours?.days?.includes(weekday[today.getDay()]);
  };

  // Auto end workday logic
  useEffect(() => {
    if (!workDay || !settings?.workingHours?.end) return;

    const now = new Date();
    const [hour, minute] = settings.workingHours.end.split(":").map(Number);

    // Exact end time today
    const endTime = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hour,
      minute,
      0,
      0
    );

    // If end time already passed, end immediately
    if (now >= endTime) {
      endWorkDay();
      return;
    }

    // Otherwise set timeout until end time
    const msUntilEnd = endTime.getTime() - now.getTime();

    const timerId = setTimeout(() => {
      endWorkDay();
    }, msUntilEnd);

    // Cleanup timeout on unmount or if workDay/settings change
    return () => clearTimeout(timerId);
  }, [workDay, settings?.workingHours?.end]);

  useEffect(() => {
    fetchActiveWorkDay();
  }, []);

  return (
    <DailyWorkContext.Provider
      value={{
        workDay,
        loading,
        startWorkDay,
        endWorkDay,
        canStartWorkDay,
        canEndWorkDay,
        isWorkingDay,
        fetchActiveWorkDay,
      }}
    >
      {children}
    </DailyWorkContext.Provider>
  );
};

export const useDailyWork = () => useContext(DailyWorkContext);
