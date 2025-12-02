import React, { Suspense } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthProvider";
import PrivateRoute from "./components/auth/PrivateRoute";

import Home from "./pages/Home";
import Management from "./pages/Management";
import Products from "./pages/Products";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./components/auth/Register";
import StockRegister from "./components/auth/StockRegister";
import AdminLayout from "./Layout/AdminLayout";
import Clients from "./pages/Clients";

import "./styles/global.css";
import Stock from "./pages/Stock";
import { ProductProvider } from "./context/ProductContext";
import { ClientProvider } from "./context/ClientContext";
import History from "./pages/History";
import { StockProvider } from "./context/StockContext";
import { ActivityProvider } from "./context/ActivityContext";
import { SellProvider } from "./context/SellContext";
import SettingsPage from "./pages/Settings";
import AnalyticsDashboard from "./pages/Analytics";
import { SettingsProvider } from "./context/SettingsContext";
import { DailyWorkProvider } from "./context/DailyWorkContext";
import ResetPassword from "./components/auth/ResetPassword";
import ResetPasswordToken from "./components/auth/ResetPasswordToken";
import { BatchProvider } from "./context/BatchContext";
import { Loader } from "react-feather";
import Loading from "./components/common/Loading";
import Report from "./pages/Report";
import HomePage from "./home/HomePage";

function AppRoutes() {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div>
        <Loading />
      </div>
    );
  }

  const basePath = currentUser?.usernameSlug || "";
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/reset" element={<ResetPassword />} />
      <Route path="/reset-password/:token" element={<ResetPasswordToken />} />

      {/* Stock register */}
      <Route
        path="/stockregister"
        element={
          <PrivateRoute>
            <StockRegister />
          </PrivateRoute>
        }
      />

      {/* Protected routes */}
      {currentUser && basePath && (
        <Route
          path={`/${basePath}/*`}
          element={
            <PrivateRoute>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<Home />} />
          <Route path="products" element={<Products />} />
          <Route path="clients" element={<Clients />} />
          <Route path="stock" element={<Stock />} />
          <Route path="management" element={<Management />} />
          <Route path="history" element={<History />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="analytics" element={<AnalyticsDashboard />} />
          <Route path="report" element={ <Report /> } />
        </Route>
      )}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ProductProvider>
          <StockProvider>
            <ClientProvider>
              <ActivityProvider>
                <SettingsProvider>
                  <DailyWorkProvider>
                    <BatchProvider>
                      <SellProvider>
                        <AppRoutes />
                      </SellProvider>
                    </BatchProvider>
                  </DailyWorkProvider>
                </SettingsProvider>
              </ActivityProvider>
            </ClientProvider>
          </StockProvider>
        </ProductProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
