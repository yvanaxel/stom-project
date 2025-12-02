import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthProvider';
import { 
  Home, 
  Package, 
  Settings, 
  Info, 
  MessageSquare,
  Users,
  BarChart2
} from 'react-feather';

const Sidebar = ({ isOpen }) => {
  const { currentUser } = useAuth();
  const isHeadBranch = currentUser?.role === 'head_branch';

  return (
    <aside className={`sidebar ${isOpen ? 'open' : 'closed'}`}>
      <div className="sidebar-header">
      </div>
      <nav className="sidebar-nav">
        <ul>
          <li>
            <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>
              <Home size={20} />
              <span>Dashboard</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/products" className={({ isActive }) => isActive ? 'active' : ''}>
              <Package size={20} />
              <span>Products</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/management" className={({ isActive }) => isActive ? 'active' : ''}>
              <Settings size={20} />
              <span>Management</span>
            </NavLink>
          </li>
          {isHeadBranch && (
            <li>
              <NavLink to="/branches" className={({ isActive }) => isActive ? 'active' : ''}>
                <Users size={20} />
                <span>Branches</span>
              </NavLink>
            </li>
          )}
          <li>
            <NavLink to="/analytics" className={({ isActive }) => isActive ? 'active' : ''}>
              <BarChart2 size={20} />
              <span>Analytics</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/messages" className={({ isActive }) => isActive ? 'active' : ''}>
              <MessageSquare size={20} />
              <span>Messages</span>
            </NavLink>
          </li>
          <li>
            <NavLink to="/about" className={({ isActive }) => isActive ? 'active' : ''}>
              <Info size={20} />
              <span>About</span>
            </NavLink>
          </li>
        </ul>
      </nav>
      <div className="sidebar-footer">
        <p>Current Branch: {currentUser?.branch}</p>
        <p>Role: {currentUser?.role}</p>
      </div>
    </aside>
  );
};

export default Sidebar;