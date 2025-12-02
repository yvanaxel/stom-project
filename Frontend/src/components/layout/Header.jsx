import React, { useState } from 'react';
import { Bell, ChevronDown, Menu, Search, User } from 'lucide-react';

const Header = () => {
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Mobile Menu Button */}
          <div className="flex items-center">
            <button 
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-500 md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center">
              <span className="text-xl font-bold text-blue-700">StockPro</span>
              <div className="hidden md:block ml-10">
                <div className="flex space-x-4">
                  <a href="#" className="px-3 py-2 text-sm font-medium text-blue-700 border-b-2 border-blue-700">Dashboard</a>
                  <a href="#" className="px-3 py-2 text-sm font-medium text-gray-500 hover:text-blue-700">Inventory</a>
                  <a href="#" className="px-3 py-2 text-sm font-medium text-gray-500 hover:text-blue-700">Orders</a>
                  <a href="#" className="px-3 py-2 text-sm font-medium text-gray-500 hover:text-blue-700">Reports</a>
                  <a href="#" className="px-3 py-2 text-sm font-medium text-gray-500 hover:text-blue-700">Suppliers</a>
                </div>
              </div>
            </div>
          </div>
          
          {/* Search, Notifications and Profile */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:block">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                  <Search size={16} />
                </div>
                <input
                  type="text"
                  placeholder="Search inventory..."
                  className="w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            
            <button className="p-2 rounded-full text-gray-500 hover:bg-gray-100 relative">
              <Bell size={20} />
              <span className="absolute top-1 right-1 inline-block w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            
            <div className="relative">
              <div>
                <button 
                  className="flex items-center text-sm rounded-full focus:outline-none"
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                >
                  <div className="bg-gray-200 rounded-full p-2">
                    <User size={20} className="text-gray-600" />
                  </div>
                  <span className="hidden md:block ml-2 text-gray-700 font-medium">Admin User</span>
                  <ChevronDown size={16} className="ml-1 text-gray-500" />
                </button>
              </div>
              
              {isProfileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5">
                  <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Your Profile</a>
                  <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Settings</a>
                  <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Sign out</a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <a href="#" className="block px-3 py-2 rounded-md text-base font-medium text-white bg-blue-700">Dashboard</a>
            <a href="#" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100">Inventory</a>
            <a href="#" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100">Orders</a>
            <a href="#" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100">Reports</a>
            <a href="#" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-100">Suppliers</a>
          </div>
          <div className="px-4 py-3 border-t border-gray-200">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                <Search size={16} />
              </div>
              <input
                type="text"
                placeholder="Search inventory..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;