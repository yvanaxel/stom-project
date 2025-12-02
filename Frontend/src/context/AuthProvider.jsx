import { useContext, createContext, useState, useEffect } from "react";
import axios from "axios";
import { Navigate, useNavigate } from "react-router-dom";

const AuthContext = createContext({
  currentUser: null,
  loading: true,
  isAuthenticated: false,
  hasBusinesses: false,
  logout: () => Promise.resolve(),
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState({
    currentUser: null,
    loading: true,
    isAuthenticated: false,
    hasBusinesses: false,
  });

  const navigate = useNavigate();

  // Slugify function for username slug
  function createSlug(name) {
    return name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^\w-]/g, "")
      .replace(/--+/g, "-");
  }

  // Fetch current user and add slug
  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get(
        "https://losma.onrender.com/api/auth/verify/token",
        { withCredentials: true }
      );

      const user = response.data.user;
      if (user?.username) {
        user.usernameSlug = createSlug(user.username);
      } else {
        user.usernameSlug = "";
      }

      const hasBusinesses = user.businesses?.length > 0;

      setUser({
        currentUser: user,
        isAuthenticated: true,
        loading: false,
        hasBusinesses,
      });

      return { user, hasBusinesses };
    } catch (error) {
      console.error("Failed to fetch user:", error);
      setUser({
        currentUser: null,
        isAuthenticated: false,
        loading: false,
        hasBusinesses: false,
      });
      return { user: null, hasBusinesses: false };
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  const login = async (credentials) => {
    try {
      await axios.post("https://losma.onrender.com/api/auth/login", credentials, {
        withCredentials: true,
      });

      const { user, hasBusinesses } = await fetchCurrentUser();
      
      return { user, hasBusinesses };
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

const logout = async () => {
  try {
    const res = await axios.post("https://losma.onrender.com/api/auth/logout", {}, {
      withCredentials: true
    });
    
    if (res.status === 200) {
      // Clear any client-side storage
      localStorage.clear();
      sessionStorage.clear();
      
      // Reset user state
      setUser({
        currentUser: null,
        isAuthenticated: false,
        loading: false,
        hasBusinesses: false,
      });
      
      // Force a hard redirect to ensure cookie is cleared
      window.location.href = "/login";
    }
  } catch (error) {
    console.error("Logout failed:", error);
    // Fallback: still clear client-side state
    setUser({
      currentUser: null,
      isAuthenticated: false,
      loading: false,
      hasBusinesses: false,
    });
    window.location.href = "/login";
  }
};

  return (
    <AuthContext.Provider value={{ ...user, login, logout, fetchCurrentUser }}>
      {!user.loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
