import { useEffect } from "react";
import { useAuth } from "../../context/AuthProvider";
import { Navigate, useLocation } from "react-router-dom";
import Loading from "../common/Loading";

const PrivateRoute = ({ children }) => {
  const { currentUser, loading, hasBusinesses, isAuthenticated } = useAuth();
  const location = useLocation();

    useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.reload(); // Force a refresh to check cookie
    }
  }, [loading, isAuthenticated]);
  if (loading) {
    return <div><Loading /></div>;
  }

  if (!isAuthenticated || !currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (!hasBusinesses && location.pathname !== "/stockregister") {
    return <Navigate to="/stockregister" replace />;
  }

  if (hasBusinesses && location.pathname === "/stockregister") {
    return <Navigate to="/home" replace />;
  }

  return children;
};

export default PrivateRoute;
