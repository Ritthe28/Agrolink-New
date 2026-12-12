import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { cancelOrder, getMyOrders } from "../../services/orderService.js";

// List the buyer's orders and let them cancel orders that are still placed.
const OrderHistory = () => {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState("");

  // Load the signed-in buyer's order history.
  useEffect(() => {
    // Read the order list returned by the API.
    const loadOrders = async () => {
      try {
        const { data } = await getMyOrders();
        setOrders(data.orders);
      } catch (error) {
        setError(error.response?.data?.message || "Could not load your orders.");
      }
    };
    loadOrders();
  }, []);

  // Cancel the selected order and display its confirmed status.
  const handleCancel = async (orderId) => {
    setCancelling(orderId);
    try {
      const { data } = await cancelOrder(orderId);
      setOrders(orders.map((order) => {
        if (order._id === orderId) return { ...order, orderStatus: data.order.orderStatus };
        return order;
      }));
      toast.success(data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not cancel the order");
    } finally {
      setCancelling("");
    }
  };

  return (
    <div className="site-container page-shell">
      <h1 className="page-title mb-7">My Orders</h1>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {!error && orders === null && <p>Loading orders...</p>}
      {orders?.length === 0 && <p className="panel empty-state">No orders yet.</p>}

      {orders?.map((order) => (
        <div key={order._id} className="panel mb-4 space-y-2 p-5 wrap-anywhere">
          <p className="font-semibold">Order {order._id}</p>
          <p>Status <span className="status-chip" data-status={order.orderStatus}>{order.orderStatus}</span></p>
          <p>Payment <span className="status-chip" data-status={order.paymentStatus}>{order.paymentStatus}</span></p>
          <p>Total ₹{order.totalAmount.toFixed(2)}</p>

          <ul className="mt-2 text-sm">
            {order.items.map((item) => (
              <li key={item._id}>{item.product?.name || "Unavailable product"} × {item.quantity}</li>
            ))}
          </ul>

          {order.orderStatus === "placed" && (
            <button
              type="button"
              onClick={() => handleCancel(order._id)}
              disabled={Boolean(cancelling)}
              className="action action-secondary mt-3 text-sm text-red-800"
            >
              {cancelling === order._id ? "Cancelling..." : "Cancel Order"}
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default OrderHistory;
