import React, { useState, useEffect } from "react";
import {
  FiEdit,
  FiSave,
  FiX,
  FiBell,
  FiClock,
  FiUser,
  FiHardDrive,
} from "react-icons/fi";
import { useSettings } from "../context/SettingsContext";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthProvider";

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [editMode, setEditMode] = useState({
    account: false,
    general: false,
  });
  const [accountInfo, setAccountInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    businessName: "",
  });
  const [profileImage, setProfileImage] = useState(null);

  const [notifications, setNotifications] = useState({
    lowStock: true,
    newOrder: true,
    deliveryUpdates: true,
    weeklyReport: false,
    emailNotifications: true,
    pushNotifications: false,
  });
  const {
    settings,
    loading,
    error,
    fetchSettings,
    updateSettings,
    resetSettings,
    setSettings,
  } = useSettings();
  const [errors, setErrors] = useState({});
  const { currentUser } = useAuth();
  const [saving, setSaving] = useState(false);

  // Load settings from API on component mount
  useEffect(() => {
    fetchSettings();
  }, []);

  const handleAccountChange = (e) => {
    const { name, value } = e.target;
    setAccountInfo((prev) => ({ ...prev, [name]: value }));
  };
  const handleWorkingHoursChange = (e) => {
    const { name, value } = e.target;
    setSettings((prev) => ({
      ...prev,
      workingHours: {
        ...prev.workingHours,
        [name]: value,
      },
    }));
  };

  const toggleDay = (day) => {
    const days = settings.workingHours?.days || [];
    const updatedDays = days.includes(day)
      ? days.filter((d) => d !== day)
      : [...days, day];

    setSettings((prev) => ({
      ...prev,
      workingHours: {
        ...prev.workingHours,
        days: updatedDays,
      },
    }));
  };

  const handleNotificationChange = (e) => {
    const { name, checked } = e.target;
    setNotifications((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSystemSettingChange = (e) => {
    const { name, value } = e.target;
    setSettings((prev) => ({
      ...prev,
      system: {
        ...prev.system,
        [name]: value,
      },
    }));
  };

  const validateWorkingHours = () => {
    const newErrors = {};
    const { start, end, days } = settings.workingHours;

    const [startH, startM] = start.split(":").map(Number);
    const [endH, endM] = end.split(":").map(Number);

    const startTotal = startH * 60 + startM;
    const endTotal = endH * 60 + endM;

    if (endTotal <= startTotal) {
      newErrors.workingHours = "End time must be after start time";
    }

    if (!days || days.length === 0) {
      newErrors.days = "At least one working day must be selected";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveSettings = async () => {
    if (!validateWorkingHours()) return;

    try {
      setSaving(true); // start loading
      await updateSettings(settings);
      toast.success("Settings saved successfully!");
      setEditMode({ ...editMode, general: false });
    } catch (err) {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false); // stop loading
    }
  };

  const handleResetSettings = async () => {
    try {
      await resetSettings();
      toast.success("Settings reset successfully");
    } catch (error) {
      toast.error("Unexpected error while trying to reset settings");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 p-0 sm:p-6">
      {/* Header Section */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          <p className="text-gray-400">
            Manage your stock management system preferences
          </p>
        </div>
        <button
          onClick={handleResetSettings}
          className="px-3 py-1.5 text-sm sm:px-4 sm:py-2 sm:text-base bg-gray-700 hover:bg-gray-600 rounded-md text-white transition-colors"
        >
          Reset Settings
        </button>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-gray-700 mb-6 overflow-x-auto whitespace-nowrap scrollbar-hide w-full">
        <div className="flex w-max">
          <button
            onClick={() => setActiveTab("general")}
            className={`px-4 py-2 font-medium ${
              activeTab === "general"
                ? "text-blue-400 border-b-2 border-blue-400"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <div className="flex items-center">
              <FiClock className="mr-2" /> General
            </div>
          </button>

          <button
            onClick={() => setActiveTab("account")}
            className={`px-4 py-2 font-medium ${
              activeTab === "account"
                ? "text-blue-400 border-b-2 border-blue-400"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <div className="flex items-center">
              <FiUser className="mr-2" /> Account
            </div>
          </button>

          <button
            onClick={() => setActiveTab("notification")}
            className={`px-4 py-2 font-medium ${
              activeTab === "notification"
                ? "text-blue-400 border-b-2 border-blue-400"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <div className="flex items-center">
              <FiBell className="mr-2" /> Notification
            </div>
          </button>

          <button
            onClick={() => setActiveTab("system")}
            className={`px-4 py-2 font-medium ${
              activeTab === "system"
                ? "text-blue-400 border-b-2 border-blue-400"
                : "text-gray-400 hover:text-white"
            }`}
          >
            <div className="flex items-center">
              <FiHardDrive className="mr-2" /> System
            </div>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-gray-800 rounded-lg p-6">
        {/* General Tab */}
        {activeTab === "general" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">General Settings</h2>
              {!editMode.general ? (
                <button
                  onClick={() => setEditMode({ ...editMode, general: true })}
                  className="flex items-center text-blue-400 hover:text-blue-300"
                >
                  <FiEdit className="mr-1" /> Edit
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      fetchSettings(); // Reset from DB
                      setEditMode({ ...editMode, general: false });
                    }}
                    className="flex items-center px-3 py-1 bg-gray-700 rounded hover:bg-gray-600"
                  >
                    <FiX className="mr-1" /> Cancel
                  </button>
                  <button
                    onClick={saveSettings}
                    disabled={saving}
                    className={`flex items-center px-3 py-1 bg-blue-600 rounded hover:bg-blue-500 ${
                      saving ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    {saving ? (
                      <span className="flex items-center">
                        <svg
                          className="animate-spin h-5 w-5 mr-2 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 010 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"
                          ></path>
                        </svg>
                        Saving...
                      </span>
                    ) : (
                      <>
                        <FiSave className="mr-1" /> Save
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            <form className="space-y-6">
              <div>
                <h3 className="text-lg font-medium mb-4">Working Hours</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Start Time
                    </label>
                    <input
                      type="time"
                      name="start"
                      value={settings?.workingHours?.start || ""}
                      onChange={handleWorkingHoursChange}
                      disabled={!editMode.general}
                      className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      End Time
                    </label>
                    <input
                      type="time"
                      name="end"
                      value={settings?.workingHours?.end || ""}
                      onChange={handleWorkingHoursChange}
                      disabled={!editMode.general}
                      className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 disabled:opacity-50"
                    />
                  </div>
                </div>
                {errors.workingHours && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.workingHours}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Working Days
                </label>
                <div className="flex flex-wrap gap-2">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => editMode.general && toggleDay(day)}
                        disabled={!editMode.general}
                        className={`px-4 py-2 rounded-md ${
                          settings?.workingHours?.days.includes(day)
                            ? "bg-blue-600 text-white"
                            : "bg-gray-700 text-gray-300"
                        } ${
                          editMode.general ? "hover:opacity-80" : ""
                        } disabled:opacity-50`}
                      >
                        {day}
                      </button>
                    )
                  )}
                </div>
                {errors.days && (
                  <p className="text-red-500 text-sm mt-1">{errors.days}</p>
                )}
              </div>

              <div>
                <h3 className="text-lg font-medium mb-4">Inventory Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Default Currency
                    </label>
                    <select
                      name="currency"
                      value={settings?.systemSettings?.currency}
                      onChange={handleSystemSettingChange}
                      disabled={!editMode.general}
                      className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 disabled:opacity-50"
                    >
                      <option value="RWF">RWF (F)</option>
                      <option value="USD">USD ($)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="JPY">JPY (¥)</option>
                    </select>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Account Tab */}
        {activeTab === "account" && (
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex-1">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Account Information</h2>
                {!editMode.account ? (
                  <button
                    onClick={() => setEditMode({ ...editMode, account: true })}
                    className="flex items-center text-blue-400 hover:text-blue-300"
                  >
                    <FiEdit className="mr-1" /> Edit
                  </button>
                ) : (
                  <div className="flex space-x-2">
                    <button
                      onClick={() =>
                        setEditMode({ ...editMode, account: false })
                      }
                      className="flex items-center px-3 py-1 bg-gray-700 rounded hover:bg-gray-600"
                    >
                      <FiX className="mr-1" /> Cancel
                    </button>
                    <button
                      onClick={() =>
                        setEditMode({ ...editMode, account: false })
                      }
                      className="flex items-center px-3 py-1 bg-blue-600 rounded hover:bg-blue-500"
                    >
                      <FiSave className="mr-1" /> Save
                    </button>
                  </div>
                )}
              </div>

              <form className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      First Name
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={
                        editMode.account
                          ? accountInfo.firstName
                          : currentUser.firstName
                      }
                      onChange={handleAccountChange}
                      disabled={!editMode.account}
                      className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Last Name
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={
                        editMode.account
                          ? accountInfo.lastName
                          : currentUser.lastName
                      }
                      onChange={handleAccountChange}
                      disabled={!editMode.account}
                      className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={
                      editMode.account ? accountInfo.email : currentUser.email
                    }
                    onChange={handleAccountChange}
                    disabled={!editMode.account}
                    className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={
                      editMode.account
                        ? accountInfo.phone
                        : currentUser.phone || "Not Set"
                    }
                    onChange={handleAccountChange}
                    disabled={!editMode.account}
                    className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={
                      editMode.account ? accountInfo.password : "***********"
                    }
                    onChange={handleAccountChange}
                    disabled={!editMode.account}
                    className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Business Name
                  </label>
                  <input
                    type="text"
                    name="businessName"
                    value={
                      editMode.account
                        ? accountInfo.businessName
                        : currentUser.username
                    }
                    onChange={handleAccountChange}
                    disabled={!editMode.account}
                    className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 disabled:opacity-50"
                  />
                </div>
              </form>
            </div>

            <div className="md:w-64 flex flex-col items-center">
              <div className="relative mb-4">
                <div className="w-40 h-40 rounded-full bg-gray-700 overflow-hidden">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl text-gray-400">
                      {currentUser.username.slice(0, 1)}
                      {currentUser.username.slice(7, 8)}
                    </div>
                  )}
                </div>
                {editMode.account && (
                  <div className="absolute bottom-2 right-2">
                    <label className="flex items-center justify-center w-10 h-10 bg-blue-600 rounded-full cursor-pointer hover:bg-blue-500">
                      <FiEdit className="text-white" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>
              <h3 className="text-lg font-medium">
                {currentUser.firstName} {currentUser.lastName}
              </h3>
              <p className="text-gray-400 text-sm">
                {accountInfo.businessName}
              </p>
            </div>
          </div>
        )}

        {/* Notification Tab */}
        {activeTab === "notification" && (
          <div>
            <h2 className="text-xl font-semibold mb-6">
              Notification Preferences
            </h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium mb-4">Stock Alerts</h3>
                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="lowStock"
                      checked={notifications.lowStock}
                      onChange={handleNotificationChange}
                      className="form-checkbox h-5 w-5 text-blue-600 rounded bg-gray-700 border-gray-600 focus:ring-blue-500"
                    />
                    <span>Low stock alerts</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="inventoryThreshold"
                      checked={notifications.inventoryThreshold}
                      onChange={handleNotificationChange}
                      className="form-checkbox h-5 w-5 text-blue-600 rounded bg-gray-700 border-gray-600 focus:ring-blue-500"
                    />
                    <span>Inventory threshold reached</span>
                  </label>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-4">
                  Order Notifications
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="newOrder"
                      checked={notifications.newOrder}
                      onChange={handleNotificationChange}
                      className="form-checkbox h-5 w-5 text-blue-600 rounded bg-gray-700 border-gray-600 focus:ring-blue-500"
                    />
                    <span>New orders received</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="deliveryUpdates"
                      checked={notifications.deliveryUpdates}
                      onChange={handleNotificationChange}
                      className="form-checkbox h-5 w-5 text-blue-600 rounded bg-gray-700 border-gray-600 focus:ring-blue-500"
                    />
                    <span>Delivery status updates</span>
                  </label>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-4">Reports</h3>
                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="weeklyReport"
                      checked={notifications.weeklyReport}
                      onChange={handleNotificationChange}
                      className="form-checkbox h-5 w-5 text-blue-600 rounded bg-gray-700 border-gray-600 focus:ring-blue-500"
                    />
                    <span>Weekly inventory reports</span>
                  </label>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-4">
                  Notification Methods
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="emailNotifications"
                      checked={notifications.emailNotifications}
                      onChange={handleNotificationChange}
                      className="form-checkbox h-5 w-5 text-blue-600 rounded bg-gray-700 border-gray-600 focus:ring-blue-500"
                    />
                    <span>Email notifications</span>
                  </label>
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="pushNotifications"
                      checked={notifications.pushNotifications}
                      onChange={handleNotificationChange}
                      className="form-checkbox h-5 w-5 text-blue-600 rounded bg-gray-700 border-gray-600 focus:ring-blue-500"
                    />
                    <span>Push notifications</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* System Tab */}
        {activeTab === "system" && (
          <div>
            <h2 className="text-xl font-semibold mb-6">System Settings</h2>

            <form className="space-y-6">
              <div>
                <h3 className="text-lg font-medium mb-4">Backup & Security</h3>
                <div className="space-y-4">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      name="autoBackup"
                      checked={"systemSettings.autoBackup"}
                      onChange={handleSystemSettingChange}
                      className="form-checkbox h-5 w-5 text-blue-600 rounded bg-gray-700 border-gray-600 focus:ring-blue-500"
                    />
                    <span>Enable automatic backups</span>
                  </label>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Backup Frequency
                    </label>
                    <select
                      name="backupFrequency"
                      value={"systemSettings.backupFrequency"}
                      onChange={handleSystemSettingChange}
                      disabled={"!systemSettings.autoBackup"}
                      className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 disabled:opacity-50"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-4">Appearance</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Theme
                    </label>
                    <select
                      name="theme"
                      value={"systemSettings.theme"}
                      onChange={handleSystemSettingChange}
                      className="w-full bg-gray-700 border border-gray-600 rounded-md p-2"
                    >
                      <option value="dark">Dark</option>
                      <option value="light">Light</option>
                      <option value="system">System Default</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-4">Inventory Settings</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Low Stock Threshold
                    </label>
                    <input
                      type="number"
                      name="inventoryThreshold"
                      value={"systemSettings.inventoryThreshold"}
                      onChange={handleSystemSettingChange}
                      min="1"
                      className="w-full bg-gray-700 border border-gray-600 rounded-md p-2"
                    />
                    <p className="text-sm text-gray-400 mt-1">
                      Set the minimum quantity before low stock alerts are
                      triggered
                    </p>
                  </div>
                </div>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
