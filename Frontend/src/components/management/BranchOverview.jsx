import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ArrowUpCircle, ArrowDownCircle } from 'react-feather';

const BranchOverview = ({ branches }) => {
  return (
    <div className="branch-overview">
      <div className="branch-cards">
        {branches.map((branch) => (
          <div key={branch._id} className="branch-card">
            <div className="branch-header">
              <h3>{branch.name}</h3>
              <span className={`status-dot ${branch.isActive ? 'active' : 'inactive'}`}></span>
            </div>
            
            <div className="branch-stats">
              <div className="stat-item">
                <span className="stat-label">Products</span>
                <span className="stat-value">{branch.productCount}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Low Stock</span>
                <span className="stat-value">{branch.lowStockCount}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Value</span>
                <span className="stat-value">${branch.inventoryValue.toLocaleString()}</span>
              </div>
            </div>
            
            <div className="branch-activity">
              <h4>Today's Activity</h4>
              <div className="activity-stats">
                <div className="activity-item inflow">
                  <ArrowUpCircle size={16} />
                  <span>In: {branch.todayInflow}</span>
                </div>
                <div className="activity-item outflow">
                  <ArrowDownCircle size={16} />
                  <span>Out: {branch.todayOutflow}</span>
                </div>
              </div>
            </div>
            
            <div className="branch-actions">
              <button className="btn btn-sm">View Details</button>
              <button className="btn btn-sm btn-outline">Message</button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="branch-comparison-chart">
        <h3>Branch Performance Comparison</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={branches}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="productCount" name="Total Products" fill="#3498db" />
              <Bar dataKey="salesThisMonth" name="Monthly Sales" fill="#2ecc71" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default BranchOverview;