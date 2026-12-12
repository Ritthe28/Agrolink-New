import { useContext } from "react";
import { Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import Layout from "../Components/Layout.jsx";
import Home_Page from "../pages/Home_Page.jsx";
import About from "../pages/AboutUs.jsx";
import Market from "../pages/Market.jsx";
import Login from "../pages/auth/Login.jsx";
import Signup from "../pages/auth/Signup.jsx";
import Profile from "../pages/Profile.jsx";
import FarmerDashboard from "../pages/dashboards/FarmerDashboard.jsx";
import SellerDashboard from "../pages/dashboards/SellerDashboard.jsx";
import ConsumerDashboard from "../pages/dashboards/ConsumerDashboard.jsx";
import DeliveryDashboard from "../pages/dashboards/DeliveryDashboard.jsx";
import ProductList from "../pages/products/ProductList.jsx";
import AddProduct from "../pages/products/AddProduct.jsx";
import Cart from "../pages/cart/Cart.jsx";
import OrderHistory from "../pages/orders/OrderHistory.jsx";
import FarmerOrders from "../pages/farmer/FarmerOrders.jsx";
import FarmerProducts from "../pages/farmer/FarmerProduct.jsx";

// Require a signed-in user and check the role for protected pages.
const ProtectedRoute = ({ roles }) => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
};

// Register the public, buyer, farmer, and delivery pages.
const AppRoutes = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home_Page />} />
        <Route path="/about" element={<About />} />
        <Route path="/market" element={<Market />} />
        <Route path="/products" element={<ProductList />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route element={<ProtectedRoute roles={["farmer"]} />}>
          <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
          <Route path="/farmer/add-product" element={<AddProduct />} />
          <Route path="/farmer/products/:productId/edit" element={<AddProduct />} />
          <Route path="/farmer/products" element={<FarmerProducts />} />
          <Route path="/farmer/orders" element={<FarmerOrders />} />
        </Route>

        <Route element={<ProtectedRoute roles={["consumer", "seller"]} />}>
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<OrderHistory />} />
        </Route>

        <Route element={<ProtectedRoute roles={["consumer"]} />}>
          <Route path="/consumer/dashboard" element={<ConsumerDashboard />} />
        </Route>
        <Route element={<ProtectedRoute roles={["seller"]} />}>
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
        </Route>
        <Route element={<ProtectedRoute roles={["delivery"]} />}>
          <Route path="/delivery/dashboard" element={<DeliveryDashboard />} />
        </Route>

        <Route path="*" element={
          <div className="site-container page-shell">
            <h1 className="page-title">Page not found</h1>
            <Link to="/" className="action action-primary mt-5">Return home</Link>
          </div>
        } />
      </Routes>
    </Layout>
  );
};

export default AppRoutes;
