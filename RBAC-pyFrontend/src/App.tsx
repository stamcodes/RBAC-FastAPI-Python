import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/authContext";
import ProtectedRoute from "./components/layout/protectedRoute";
import PermissionRoute from "./components/layout/PermissionRoutes";

// Import Global Notification Syst.em Elements
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Roles from "./pages/Roles";
import Branches from "./pages/Branches";
import Products from "./pages/Products";
import CategoryFilteredProducts from "./pages/CategoryFilteredProducts";
import Variations from "./pages/Variations";
import Orders from "./pages/Orders";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />

          {/* Protected Main Management Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <PermissionRoute path="/users">
                  <Users />
                </PermissionRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/roles"
            element={
              <ProtectedRoute>
                <PermissionRoute path="/roles">
                  <Roles />
                </PermissionRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/branches"
            element={
              <ProtectedRoute>
                <PermissionRoute path="/branches">
                  <Branches />
                </PermissionRoute>
              </ProtectedRoute>
            }
          />

          {/* Protected Products Catalog & Subscreen Links */}
          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <PermissionRoute path="/products">
                  <Products />
                </PermissionRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/products/categories"
            element={
              <ProtectedRoute>
                <PermissionRoute path="/products/categories">
                  <CategoryFilteredProducts />
                </PermissionRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/products/variations"
            element={
              <ProtectedRoute>
                <PermissionRoute path="/products/variations">
                  <Variations />
                </PermissionRoute>
              </ProtectedRoute>
            }
          />

          {/* Protected Live POS Orders Ledger Terminal Screen */}
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <PermissionRoute path="/orders">
                  <Orders />
                </PermissionRoute>
              </ProtectedRoute>
            }
          />

          {/* Fallback Catch-All Route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>

        {/* Global Toast Notification Engine Container Mount */}
        <ToastContainer
          position="top-right"
          autoClose={4000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          pauseOnHover
          theme="colored"
        />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
