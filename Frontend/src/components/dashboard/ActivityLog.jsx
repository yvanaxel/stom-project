import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthProvider';
import api from '../../services/api';
import { Package, ShoppingCart, UserPlus, AlertTriangle, RefreshCw } from 'react-feather';

const ActivityLog = () => {
//   const [activities, setActivities] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const { currentUser } = useAuth();

//   useEffect(() => {
//     const fetchActivities = async () => {
//       try {
//         const response = await api.get('/activities', {
//           params: { 
//             branch: currentUser.role === 'head_branch' ? '' : currentUser.branch,
//             limit: 10 
//           }
//         });
//         setActivities(response.data);
//         setLoading(false);
//       } catch (error) {
//         console.error('Error fetching activities:', error);
//         setLoading(false);
//       }
//     };

//     fetchActivities();
//   }, [currentUser]);

//   const getActivityIcon = (type) => {
//     switch (type) {
//       case 'product_added':
//         return <Package size={18} className="activity-icon product" />;
//       case 'product_updated':
//         return <RefreshCw size={18} className="activity-icon update" />;
//       case 'stock_out':
//         return <ShoppingCart size={18} className="activity-icon stock-out" />;
//       case 'stock_in':
//         return <Package size={18} className="activity-icon stock-in" />;
//       case 'low_stock':
//         return <AlertTriangle size={18} className="activity-icon warning" />;
//       case 'user_login':
//         return <UserPlus size={18} className="activity-icon user" />;
//       default:
//         return <RefreshCw size={18} className="activity-icon default" />;
//     }
//   };

//   const formatTime = (timestamp) => {
//     const date = new Date(timestamp);
//     const now = new Date();
//     const diffMs = now - date;
//     const diffMins = Math.round(diffMs / 60000);
//     const diffHours = Math.round(diffMs / 3600000);
    
//     if (diffMins < 60) {
//       return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
//     } else if (diffHours < 24) {
//       return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
//     } else {
//       return date.toLocaleDateString();
//     }
//   };

//   if (loading) {
//     return <div className="loading-activities">Loading activities...</div>;
//   }

  return (
    <div className="activity-log">
      {/* {activities.length === 0 ? (
        <div className="no-activities">
          <p>No recent activities found.</p>
        </div>
      ) : (
        <ul className="activity-list">
          {activities.map((activity) => (
            <li key={activity._id} className="activity-item">
              {getActivityIcon(activity.type)}
              <div className="activity-content">
                <div className="activity-header">
                  <span className="activity-user"></span>
                  <div className="activity-content">
                <div className="activity-header">
                  <span className="activity-user">{activity.user}</span>
                  <span className="activity-time">{formatTime(activity.timestamp)}</span>
                </div>
                <p className="activity-description">{activity.description}</p>
                {activity.branch && currentUser.role === 'head_branch' && (
                  <span className="activity-branch">{activity.branch}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )} */}
    </div>
  );
};

export default ActivityLog;