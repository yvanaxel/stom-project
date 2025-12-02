// import { Routes, Route } from "react-router-dom";
// import { useAuth } from "../context/AuthProvider";
// import PrivateRoute from "../components/auth/PrivateRoute";
// import AdminLayout from "../Layout/AdminLayout";
// import Home from "../pages/Home";
// import Products from "../pages/Products";
// import Clients from "../pages/Clients";
// import Login from "../pages/Login";
// import Register from "../components/auth/Register";
// import StockRegister from "../components/auth/StockRegister";

// const AuthRoutes = () => {
//   const { currentUser } = useAuth();

//   // Don't render until user is loaded
//   if (!currentUser) return null;

//   const basePath = `/${currentUser.username}`;

//   return (
//     <Routes>
//       <Route path="/" element={<Login />} />
//       <Route path="/login" element={<Login />} />
//       <Route path="/register" element={<Register />} />
//       <Route
//         path="/stockregister"
//         element={
//           <PrivateRoute>
//             <StockRegister />
//           </PrivateRoute>
//         }
//       />

//       {/* Dynamic User-Based Route Prefix */}
//       <Route path={`${basePath}/*`} element={
//         <PrivateRoute>
//           <AdminLayout />
//         </PrivateRoute>
//       }>
//         <Route index element={<Home />} />
//         <Route path="products" element={<Products />} />
//         <Route path="clients" element={<Clients />} />
//       </Route>
//     </Routes>
//   );
// };

// export default AuthRoutes;
