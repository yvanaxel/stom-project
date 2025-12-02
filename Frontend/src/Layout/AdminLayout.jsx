import React, { useState, useEffect, useRef } from "react";
import { Outlet, NavLink, Link } from "react-router-dom";
import {
  FiSearch,
  FiMoon,
  FiSun,
  FiBell,
  FiMessageSquare,
  FiHome,
  FiUsers,
  FiPackage,
  FiDatabase,
  FiPieChart,
  FiSettings,
  FiX,
  FiMoreVertical,
  FiLogOut,
} from "react-icons/fi";
import { FaHistory, FaStore } from "react-icons/fa";
import { useAuth } from "../context/AuthProvider";
import { useSettings } from "../context/SettingsContext";
import { useDailyWork } from "../context/DailyWorkContext";

const AdminLayout = () => {
  const [darkMode, setDarkMode] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [storageUsed, setStorageUsed] = useState(65);
  const { hasBusinesses, currentUser, logout } = useAuth();
  const basePath = currentUser?.usernameSlug
    ? `/${currentUser.usernameSlug}`
    : "";
  const [dailyWorkModal, setDailyWorkModal] = useState(false);
  const { fetchSettings } = useSettings();
  const {
    fetchActiveWorkDay,
    workDay,
    startWorkDay,
    endWorkDay,
    canEndWorkDay,
    isWorkingDay,
  } = useDailyWork();

  const profileMenuRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const today = new Date().toLocaleDateString();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchActiveWorkDay();
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    }

    if (profileOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [profileOpen]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    };

    const handleScroll = () => {
      setMobileMenuOpen(false);
    };

    if (mobileMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("scroll", handleScroll);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [mobileMenuOpen]);

  const handleConfirm = () => {
    if (workDay) {
      if (!canEndWorkDay()) {
        alert(
          "You cannot end the workday yet. Please wait until the scheduled end time is near."
        );
        return;
      }
      endWorkDay({ notes: "", closingCash: 0 });
    } else {
      startWorkDay({ notes: "", openingCash: 0 });
    }
    setDailyWorkModal(false);
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  };

  const getInitials = (fullName) => {
    if (!fullName) return "";
    const names = fullName.trim().split(" ").filter(Boolean);
    if (names.length === 1) return names[0][0].toUpperCase();
    return (names[0][0] + names[names.length - 1][0]).toUpperCase();
  };

  const navLinks = [
    {
      name: "Dashboard",
      icon: <FiHome className="mr-3" />,
      path: `${basePath}/home`,
    },
    {
      name: "Clients",
      icon: <FiUsers className="mr-3" />,
      path: `${basePath}/clients`,
    },
    {
      name: "Products",
      icon: <FiPackage className="mr-3" />,
      path: `${basePath}/products`,
    },
    {
      name: "Stock",
      icon: <FiDatabase className="mr-3" />,
      path: `${basePath}/stock`,
    },
    {
      name: "History",
      icon: <FaHistory className="mr-3" />,
      path: `${basePath}/history`,
    },
    {
      name: "Analytics",
      icon: <FiPieChart className="mr-3" />,
      path: `${basePath}/analytics`,
    },
    {
      name: "Settings",
      icon: <FiSettings className="mr-3" />,
      path: `${basePath}/settings`,
    },
    {
      name: "Report",
      icon: <FiSettings className="mr-3" />,
      path: `${basePath}/report`,
    },
  ];

  const handleLogout = async (e) => {
    e.preventDefault();
    try {
      await logout();
    } catch (error) {
      console.log("Error while trying to logout. ", error);
    }
  };

  return (
    <div
      className={`flex h-screen bg-gray-900 text-gray-200 ${
        darkMode ? "dark" : ""
      }`}
    >
      <div
        className={`fixed inset-0 bg-black/50 bg-opacity-50 z-40 md:hidden transition-opacity ${
          sidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setSidebarOpen(false)}
      ></div>

      {/* Sidebar */}
      <div
        className={`
          fixed top-0 left-0 h-full w-64 bg-gray-800 z-50 transform transition-transform duration-300
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} 
          md:relative md:translate-x-0 md:flex md:w-64 md:flex-col
        `}
      >
        <div className="p-4 flex items-center justify-center text-white">
          <FaStore className="text-blue-500 text-2xl mr-2" />
          <span className="text-2xl font-bold">{currentUser.username}</span>
        </div>
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-2">
            {navLinks.map((link) => (
              <li key={link.name}>
                <NavLink
                  to={link.path}
                  className={({ isActive }) =>
                    `flex font-semibold items-center p-3 rounded-lg transition-colors ${
                      isActive
                        ? "bg-gray-700 border-l-4 border-l-blue-500 text-white rounded-sm"
                        : "hover:bg-gray-700"
                    }`
                  }
                  onClick={() => setSidebarOpen(false)}
                >
                  {link.icon}
                  {link.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="p-4 border-t border-gray-700">
          <div className="flex justify-between text-sm mb-1">
            <span>Storage</span>
            <span>{storageUsed}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full"
              style={{ width: `${storageUsed}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-gray-800 border-b border-gray-700 p-4 flex items-center justify-between">
          {/* Sidebar toggle button */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 rounded-md text-white hover:bg-gray-700 transition-colors"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          {/* Search input */}
          <div className="flex-1 max-w-md mx-4">
            {/* Desktop search always visible */}
            <div className="hidden md:block relative">
              <FiSearch className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                className="w-full bg-gray-700 rounded-lg py-2 pl-4 pr-4 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-none"
              />
            </div>

            {/* Mobile icon-only or input based on state */}
            <div className="md:hidden">
              {mobileSearchOpen ? (
                <div className="relative flex items-center">
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search..."
                    className="w-full bg-gray-700 rounded-lg py-2 pl-4 pr-10 text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-none"
                  />
                  <button
                    onClick={() => setMobileSearchOpen(false)}
                    className="absolute right-2 text-gray-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setMobileSearchOpen(true)}
                  className="p-2 rounded-full hover:bg-gray-700 transition-colors text-white"
                >
                  <FiSearch className="text-xl" />
                </button>
              )}
            </div>
          </div>

          {/* Start Work Day button */}
          <button
            onClick={() => setDailyWorkModal(true)}
            className={`px-3 py-2 text-sm sm:px-4 sm:py-3 font-semibold rounded-sm transition-colors active:scale-97 ${
              workDay
                ? canEndWorkDay()
                  ? "bg-red-500/25 hover:bg-red-700/80 text-red-500 hover:text-white cursor-pointer"
                  : "bg-gray-600 text-gray-400 cursor-not-allowed"
                : isWorkingDay()
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-gray-600 text-gray-400 cursor-not-allowed"
            }`}
            disabled={
              (workDay && !canEndWorkDay()) || (!workDay && !isWorkingDay())
            }
          >
            {workDay ? "End work day" : "Start work day"}
          </button>

          {/* Mobile menu button (three dots) */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-md text-white hover:bg-gray-700 transition-colors ml-2"
          >
            <FiMoreVertical className="text-xl" />
          </button>

          {/* Mobile menu dropdown */}
          {mobileMenuOpen && (
            <div
              ref={mobileMenuRef}
              className="md:hidden absolute right-4 top-16 mt-2 w-48 bg-gray-800 rounded-md shadow-lg py-1 z-50 border border-gray-700"
            >
              <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-700 flex items-center">
                <FiBell className="mr-2" />
                Notifications
              </button>
              <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-700 flex items-center">
                <FiMessageSquare className="mr-2" />
                Messages
              </button>
              <Link
                to={`${basePath}/settings`}
                className="block px-4 py-2 text-sm hover:bg-gray-700 flex items-center"
                onClick={() => setMobileMenuOpen(false)}
              >
                <FiSettings className="mr-2" />
                Settings
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setProfileOpen(true);
                }}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-700 flex items-center"
              >
                <div className="h-5 w-5 rounded-full bg-blue-500/30 flex items-center justify-center mr-2">
                  <span className="text-xs">
                    {getInitials(currentUser.username)}
                  </span>
                </div>
                Profile
              </button>
              <button
                to="/"
                onClick={handleLogout}
                className="w-full text-left text-red-500 px-4 py-2 text-sm hover:bg-gray-700 flex items-center"
              >
                <FiLogOut className="mr-2" />
                Sign out
              </button>
            </div>
          )}

          {/* Desktop menu items */}
          <div className="hidden md:flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-gray-700 transition-colors relative">
              <FiBell className="text-xl" />
              <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500"></span>
            </button>
            <button className="p-2 rounded-full hover:bg-gray-700 transition-colors relative">
              <FiMessageSquare className="text-xl" />
              <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500"></span>
            </button>
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center space-x-2 focus:outline-none"
              >
                <div className="h-12 w-12 rounded-full bg-blue-500/30 flex items-center justify-center">
                  <span className="text-sm font-medium">
                    {getInitials(currentUser.username)}
                  </span>
                </div>
                <span className="hidden md:inline font-semibold">
                  {currentUser.username}
                </span>
              </button>
              {profileOpen && (
                <div
                  ref={profileMenuRef}
                  className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-md shadow-lg py-1 z-10 border border-gray-700"
                >
                  <a
                    href="#"
                    className="block px-4 py-2 text-sm hover:bg-gray-700"
                  >
                    Your Profile
                  </a>
                  <Link
                    to={`${basePath}/settings`}
                    className="block px-4 py-2 text-sm hover:bg-gray-700"
                  >
                    Settings
                  </Link>
                  <Link
                    onClick={handleLogout}
                    className="block px-4 py-2 text-sm hover:bg-gray-700"
                  >
                    Sign out
                  </Link>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 bg-gray-900">
          <Outlet />
        </main>
      </div>

      {/* Work Day Modal */}
      {dailyWorkModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="relative bg-gray-800 rounded-lg max-w-5xl w-full max-h-[90vh] min-h-[75vh] flex items-center overflow-y-auto px-20 grid grid-cols-1 md:grid-cols-2 gap-6">
            <button
              onClick={() => setDailyWorkModal(false)}
              className="absolute top-4 right-4 text-white hover:cursor-pointer text-2xl hover:text-red-500"
              aria-label="Close"
            >
              <FiX />
            </button>

            {/* Previous Day Summary */}
            <div className="space-y-4 text-sm text-gray-100">
              <h2 className="text-xl font-bold">Previous Day Summary</h2>
              <ul className="space-y-2">
                <li>
                  <strong>Date:</strong> {new Date().toLocaleDateString()}
                </li>
                {workDay ? (
                  <>
                    <li>
                      <strong>Start Time:</strong>{" "}
                      {new Date(workDay.startTime).toLocaleTimeString()}
                    </li>
                    <li>
                      <strong>Opening Cash on Hand:</strong>{" "}
                      {workDay.openingCash} RWF
                    </li>
                  </>
                ) : (
                  <li>No previous work day data available</li>
                )}
              </ul>
            </div>

            {/* Work Day Form */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white">
                {workDay ? "End Today's Work" : "Start Today's Work"}
              </h2>

              {!workDay ? (
                <>
                  <input
                    type="date"
                    defaultValue={new Date().toISOString().split("T")[0]}
                    className="w-full bg-gray-700 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                    required
                    id="start-date"
                  />
                  <textarea
                    placeholder="Notes or Remarks"
                    rows="4"
                    className="w-full bg-gray-700 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                    id="start-notes"
                  />
                  <input
                    type="number"
                    placeholder="Opening Cash on Hand (RWF)"
                    className="w-full bg-gray-700 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                    required
                    id="opening-cash"
                  />
                </>
              ) : (
                <>
                  <div className="text-sm text-gray-400 space-y-2">
                    <div>
                      Start Time:{" "}
                      {new Date(workDay.startTime).toLocaleTimeString()}
                    </div>
                    <div>Opening Cash: {workDay.openingCash} RWF</div>
                  </div>
                  <textarea
                    placeholder="Closing notes (optional)"
                    rows="4"
                    className="w-full bg-gray-700 rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-white"
                    id="end-notes"
                  />
                </>
              )}

              <button
                onClick={() => {
                  if (workDay) {
                    const notes = document.getElementById("end-notes").value;
                    endWorkDay({ notes, closingCash: 0 });
                  } else {
                    const date = document.getElementById("start-date").value;
                    const notes = document.getElementById("start-notes").value;
                    const openingCash = parseFloat(
                      document.getElementById("opening-cash").value
                    );
                    startWorkDay({ date, notes, openingCash });
                  }
                  setDailyWorkModal(false);
                }}
                className={`w-full py-2 rounded transition ${
                  workDay
                    ? canEndWorkDay()
                      ? "bg-red-600 hover:bg-red-700 text-white"
                      : "bg-gray-600 text-gray-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 text-white"
                }`}
                disabled={workDay && !canEndWorkDay()}
              >
                {workDay ? "End Work Day" : "Confirm Start"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLayout;
