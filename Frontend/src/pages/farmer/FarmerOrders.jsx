import { useEffect, useState } from "react";
import { getFarmerOrders } from "../../services/orderService.js";

// List incoming orders for the signed-in farmer's products.
const FarmerOrders = () => {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  // Load orders that include this farmer's products.
  useEffect(() => {
    // Read the farmer's order list from the API response.
    const loadOrders = async () => {
      try {
        const { data } = await getFarmerOrders();
        setOrders(data.orders);
      } catch (error) {
        setError(error.response?.data?.message || "Could not load orders for your products.");
      }
    };
    loadOrders();
  }, []);

  return (
    <div className="site-container page-shell">
      <h1 className="page-title mb-7">Orders for My Products</h1>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!error && orders === null && <p>Loading orders...</p>}
      {orders?.length === 0 && <p className="panel empty-state">No orders for your products yet.</p>}

      {orders?.map((order) => (
        <div key={order._id} className="panel mb-4 space-y-2 p-5 wrap-anywhere">
          <p className="font-semibold">Order {order._id}</p>
          <p>Customer {order.user?.name || "Unavailable"}</p>
          {order.user?.phone && <p>Phone <a className="text-green-700 underline" href={"tel:" + order.user.phone}>{order.user.phone}</a></p>}
          <p>Status <span className="status-chip" data-status={order.orderStatus}>{order.orderStatus}</span></p>
          <ul className="mt-2 text-sm">
            {order.items.map((item) => (
              <li key={item._id}>{item.product?.name || "Unavailable product"} × {item.quantity}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default FarmerOrders;
